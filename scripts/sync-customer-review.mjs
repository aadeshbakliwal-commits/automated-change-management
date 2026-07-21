import { copyFile, cp, mkdir, rm } from "node:fs/promises";
import { join, resolve } from "node:path";

const source = resolve("dist-customer-build");
const target = resolve("dist-customer");

await mkdir(target, { recursive: true });
await rm(join(target, "assets"), { recursive: true, force: true });
await cp(join(source, "assets"), join(target, "assets"), { recursive: true });
await copyFile(join(source, "index.html"), join(target, "index.html"));

console.log("Synced audited customer build into the internal review repository.");

