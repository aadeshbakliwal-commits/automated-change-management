import { execFileSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { dirname, join, normalize, relative, resolve } from "node:path";

// Every release ships side by side, so a change is only safe once you know which
// versions it reaches. Snapshots are frozen releases; the live folders are V8 and
// Vision at the same time.

const repoRoot = resolve(import.meta.dirname, "..");
const SNAPSHOT_PATTERN = /(?:^|\/)(v\d+)-snapshot(?:\/|$)/;
const SOURCE_EXTENSIONS = [".tsx", ".ts", ".jsx", ".js"];

function parseArgs(argv) {
  const only = [];
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--only") {
      only.push(
        ...(argv[i + 1] ?? "")
          .split(",")
          .map((value) => value.trim().toLowerCase())
          .filter(Boolean),
      );
      i += 1;
    }
  }
  return { only };
}

function changedFiles() {
  const output = execFileSync(
    "git",
    ["status", "--porcelain=v1", "--untracked-files=all"],
    { cwd: repoRoot, encoding: "utf8" },
  );
  return output
    .split("\n")
    .filter(Boolean)
    .map((line) => line.slice(3).trim())
    // Renames report "old -> new"; the destination is what matters.
    .map((path) => (path.includes(" -> ") ? path.split(" -> ")[1] : path))
    .map((path) => path.replace(/^"|"$/g, ""));
}

function versionsForFile(path) {
  const snapshot = path.match(SNAPSHOT_PATTERN);
  if (snapshot) return [snapshot[1]];
  if (!path.startsWith("src/")) return [];
  if (path === "src/App.tsx" || path === "src/versions.ts") return ["routing"];
  // V8 and Vision render the same files, so a live edit always lands on both
  // unless it is branched on useVisionMode().
  return ["live"];
}

async function sourceFiles(directory) {
  const found = [];
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const full = join(directory, entry.name);
    if (entry.isDirectory()) {
      found.push(...(await sourceFiles(full)));
    } else if (SOURCE_EXTENSIONS.includes(entry.name.slice(entry.name.lastIndexOf(".")))) {
      found.push(full);
    }
  }
  return found;
}

// A snapshot that imports live code is not frozen: later edits to that live file
// retroactively change how the old release renders.
function resolveImport(fromFile, specifier) {
  const base = normalize(resolve(dirname(fromFile), specifier.split("?")[0]));
  if (existsSync(base) && statSync(base).isFile()) return base;
  for (const extension of SOURCE_EXTENSIONS) {
    if (existsSync(base + extension)) return base + extension;
  }
  for (const extension of SOURCE_EXTENSIONS) {
    const indexFile = join(base, `index${extension}`);
    if (existsSync(indexFile)) return indexFile;
  }
  return null;
}

async function findSnapshotLeaks() {
  const leaks = [];
  const unresolved = [];
  // A frozen version must not navigate to an unprefixed route (that lands on the
  // latest release) or share browser storage with the other versions.
  const routeJumps = [];
  const sharedStorage = [];
  for (const root of ["src/components", "src/pages"]) {
    for (const file of await sourceFiles(join(repoRoot, root))) {
      const relativePath = relative(repoRoot, file);
      const snapshot = relativePath.match(SNAPSHOT_PATTERN);
      if (!snapshot) continue;
      const version = snapshot[1];
      const source = await readFile(file, "utf8");
      for (const match of source.matchAll(/from\s+['"](\.[^'"]+)['"]/g)) {
        const target = resolveImport(file, match[1]);
        if (!target) {
          unresolved.push(`${relativePath} -> ${match[1]}`);
          continue;
        }
        const targetPath = relative(repoRoot, target);
        if (!targetPath.includes(`${version}-snapshot`)) {
          leaks.push(`${relativePath} -> ${targetPath}`);
        }
      }
      source.split("\n").forEach((line, index) => {
        if (/navigate\(\s*[`'"]\/(admin|latest|v\d+|vision)\b/.test(line)) {
          routeJumps.push(`${relativePath}:${index + 1}  ${line.trim()}`);
        }
        // localStorage keys must carry the version prefix, e.g. `${STORAGE_PREFIX}foo`.
        const storage = line.match(
          /localStorage\.(?:get|set|remove)Item\(\s*([`'"])([^`'"$]+)/,
        );
        if (storage) {
          sharedStorage.push(`${relativePath}:${index + 1}  key "${storage[2]}"`);
        }
      });
    }
  }
  return { leaks, unresolved, routeJumps, sharedStorage };
}

const { only } = parseArgs(process.argv.slice(2));
const files = changedFiles();
const affected = new Map();

for (const file of files) {
  for (const version of versionsForFile(file)) {
    if (!affected.has(version)) affected.set(version, []);
    affected.get(version).push(file);
  }
}

console.log(`Changed files: ${files.length}\n`);

if (affected.size === 0) {
  console.log("No version-affecting changes.\n");
} else {
  console.log("Versions affected by your changes:");
  for (const [version, list] of [...affected].sort()) {
    const label =
      version === "routing"
        ? "routing/version list (affects every version)"
        : version === "live"
          ? "v8 + vision (shared live components)"
          : version;
    console.log(`\n  ${label}`);
    for (const file of list) console.log(`    ${file}`);
  }
  console.log();
}

let failed = false;

if (only.length > 0) {
  const allowed = new Set(only);
  if (allowed.has("v8") || allowed.has("vision")) allowed.add("live");
  const unexpected = [...affected.keys()].filter(
    (version) => !allowed.has(version),
  );
  if (unexpected.length > 0) {
    console.error(
      `Out of scope: asked for ${only.join(", ")} but also changed ${unexpected.join(", ")}`,
    );
    failed = true;
  } else {
    console.log(`Scope OK: changes stay within ${only.join(", ")}`);
  }
}

const { leaks, unresolved, routeJumps, sharedStorage } =
  await findSnapshotLeaks();

if (leaks.length > 0) {
  console.error(`\nFrozen snapshots importing live code (${leaks.length}):`);
  for (const leak of leaks) console.error(`  ${leak}`);
  console.error(
    "\nCopy the file into the snapshot folder so later edits cannot change the old release.",
  );
  failed = true;
} else {
  console.log("Snapshot isolation OK: no snapshot imports live code.");
}

if (routeJumps.length > 0) {
  console.error(`\nSnapshots navigating out of their version (${routeJumps.length}):`);
  for (const jump of routeJumps) console.error(`  ${jump}`);
  console.error(
    "\nPrefix the path with the version, e.g. `/${versionMatch[1]}/admin/...`.",
  );
  failed = true;
} else {
  console.log("Route isolation OK: no snapshot navigates to another version.");
}

if (sharedStorage.length > 0) {
  console.error(`\nSnapshots sharing browser storage (${sharedStorage.length}):`);
  for (const entry of sharedStorage) console.error(`  ${entry}`);
  console.error(
    "\nPrefix the key with the version, e.g. `${STORAGE_PREFIX}myKey`.",
  );
  failed = true;
} else {
  console.log("Storage isolation OK: every snapshot key is version-scoped.");
}

if (unresolved.length > 0) {
  console.warn(`\nUnresolved imports in snapshots (${unresolved.length}, dead code):`);
  for (const item of unresolved) console.warn(`  ${item}`);
}

process.exit(failed ? 1 : 0);
