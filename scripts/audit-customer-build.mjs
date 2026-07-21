import { readdir, readFile } from "node:fs/promises";
import { extname, join, relative, resolve } from "node:path";

const outputDirectory = resolve(process.argv[2] || "dist-customer-build");
const textExtensions = new Set([".css", ".html", ".js", ".json", ".svg"]);
const forbiddenPatterns = [
  { label: "Zendesk email address", pattern: /@zendesk\.com/i },
  { label: "External avatar service", pattern: /pravatar\.cc/i },
  { label: "Comment backend or widget", pattern: /supabase|comment-app/i },
  { label: "Internal collaboration URL", pattern: /zendesk\.slack\.com/i },
  { label: "Internal package registry", pattern: /zdrepo\.jfrog\.io/i },
  { label: "Named feature-flag service", pattern: /LaunchDarkly/i },
  { label: "Internal-looking feature flag", pattern: /auth\.oauth2\.enabled/i },
  { label: "Internal-looking rollback path", pattern: /db\/rollback/i },
  {
    label: "External fixture link",
    pattern: /jira\.example\.com|github\.com\/example/i,
  },
  {
    label: "Operations-specific fixture",
    pattern:
      /Prod Vault|Database Migration - Prod|Jenkins pipeline|enterprise-apps|billing-service|PagerDuty|Argo CD|v2 mailer|status\.acme\.com/i,
  },
  {
    label: "Excluded route",
    pattern: /\/(?:v[1-7]|lab|explore|people\/roles)(?:\/|["'`])/i,
  },
  {
    label: "Excluded product shell",
    pattern: /Admin copilot|Version showcase/i,
  },
  {
    label: "Employee identifiers",
    pattern:
      /aravi-sulekha|Anish Maharjan|Anna Lee Anda|Don Ton|Vyankatesh|Kim Schmitt|Ike Rose|Riley Green|Alex Smith|Alice Chen|Sarah Chen|Carol Davis|Jordan Lee|Sam Taylor|Sam Rodriguez|Morgan Diaz|Morgan Chen|Taylor Kim|Casey Brown|Chloe Jones|Bob Smith|David Lee|Priya Patel|Alex Chen|Emily Tran/i,
  },
  { label: "Internal screenshot", pattern: /change-policy-full/i },
  { label: "Source map reference", pattern: /sourceMappingURL=/i },
];

const files = [];

async function collectFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  await Promise.all(
    entries.map(async (entry) => {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) {
        await collectFiles(path);
      } else {
        files.push(path);
      }
    }),
  );
}

await collectFiles(outputDirectory);

const failures = [];

for (const file of files) {
  const path = relative(outputDirectory, file);

  if (file.endsWith(".map")) {
    failures.push(`${path}: source map file`);
    continue;
  }

  if (!textExtensions.has(extname(file))) continue;

  const content = await readFile(file, "utf8");
  for (const check of forbiddenPatterns) {
    if (check.pattern.test(content)) {
      failures.push(`${path}: ${check.label}`);
    }
  }
}

const index = await readFile(join(outputDirectory, "index.html"), "utf8");
for (const directive of [
  "connect-src 'none'",
  "img-src 'self' data:",
  "object-src 'none'",
]) {
  if (!index.includes(directive)) {
    failures.push(`index.html: missing CSP directive ${directive}`);
  }
}

if (failures.length > 0) {
  console.error("Customer build audit failed:");
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log(
  `Customer build audit passed: ${files.length} files checked, no blocked content found.`,
);
