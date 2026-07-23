import { execFileSync } from "node:child_process";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";

const CUSTOMER_AVATAR =
  "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=#";

const CUSTOMER_COPY_REPLACEMENTS: Array<[string, string]> = [
  ["/people/roles", "/customer-disabled-route"],
  ["https://jira.example.com/browse/AUTH-2456", "#"],
  ["https://github.com/example/repo/pull/1234", "#"],
  ["Auth Service Upgrade - Q2 2026", "Sample service upgrade"],
  ["OAuth 2.0 migration tracking", "Sample migration tracking"],
  ["OAuth token refresh vulnerability", "Sample authentication issue"],
  ["Auth timeout issues", "Sample service timeout"],
  ["OAuth callback returning 500 errors", "Sample callback errors"],
  [
    "Production service(s), PagerDuty, Status page, Argo CD / deploy pipeline",
    "Sample service, monitoring, status page, sample deployment pipeline",
  ],
  [
    "Affects ~3% of active tenants on the EU-west cluster using the v2 mailer pipeline. Read paths and dashboards remain unaffected. No data loss expected; queued messages will retry automatically. Internal tools (admin console, billing) are not impacted.",
    "Affects a small group of sample users in a sample region. No data loss is expected, and queued work retries automatically.",
  ],
  [
    "We're investigating an issue impacting outbound email delivery for a subset of Gmail and Outlook recipients. A fix is being rolled out and we expect full recovery within the next 15 minutes. No customer action is required. We'll post the next update on status.acme.com within 10 minutes.",
    "We're investigating an issue affecting a sample service. A fix is in progress, and no customer action is required.",
  ],
  [
    "Freeze windows and the release schedule are synced to Outlook.",
    "Freeze windows and the release schedule are synced to a sample calendar.",
  ],
  ["Sync calendar from Outlook", "Sync sample calendar"],
  ["Database Migration - Prod", "Sample database migration"],
  ["Secrets Rotation - Prod Vault", "Sample credential rotation"],
  ["High-risk production deployment approval", "Sample deployment approval"],
  [
    "Revert deployment via Jenkins pipeline (api-gateway-rollback).",
    "Follow the approved sample rollback procedure.",
  ],
  [
    "enterprise-apps / billing-service (feature/oauth-2)",
    "sample-app / sample-service",
  ],
  ["enterprise-apps / billing-service (main)", "sample-app / sample-service"],
  [
    "Flip auth.oauth2.enabled to false in LaunchDarkly to revert to OAuth 1.0.",
    "Turn off the sample rollout flag to restore the previous authentication flow.",
  ],
  [
    "Execute db/rollback/oauth_v1_revert.sql to restore the previous auth schema.",
    "Run the approved sample rollback procedure to restore the previous data model.",
  ],
  ["EU-west", "a sample region"],
  ["API Gateway", "Sample API gateway"],
  ["Auth Service", "Sample authentication service"],
  ["Load Balancer", "Sample load balancer"],
  ["Riley Green", "Riley Sample"],
  ["Alex Smith", "Alex Sample"],
  ["Alice Chen", "Alice Sample"],
  ["Sarah Chen", "Sarah Sample"],
  ["Kim Schmitt", "Kim Sample"],
  ["Ike Rose", "Ike Sample"],
  ["Carol Davis", "Carol Sample"],
  ["Jordan Lee", "Jordan Sample"],
  ["Sam Taylor", "Sam Sample"],
  ["Sam Rodriguez", "Sam Sample"],
  ["Morgan Diaz", "Morgan Sample"],
  ["Morgan Chen", "Morgan Sample"],
  ["Taylor Kim", "Taylor Sample"],
  ["Casey Brown", "Casey Sample"],
  ["Chloe Jones", "Chloe Sample"],
  ["Bob Smith", "Bob Sample"],
  ["David Lee", "David Sample"],
  ["Priya Patel", "Priya Sample"],
  ["Alex Chen", "Alex Sample"],
  ["Emily Tran", "Emily Sample"],
  ["Vyankatesh P", "Owner Sample"],
  ["@sam_dev", "@sample_dev"],
  ["@chloe_jones", "@sample_reviewer"],
];

function toIsoDate(value?: string): string | undefined {
  if (!value) return undefined;

  const date = /^\d+$/.test(value)
    ? new Date(Number(value) * 1000)
    : new Date(value);

  return Number.isNaN(date.getTime())
    ? undefined
    : date.toISOString().slice(0, 10);
}

function getCommitDate(ref: string): string | undefined {
  try {
    return execFileSync("git", ["log", "-1", "--format=%cI", ref], {
      encoding: "utf8",
    }).trim();
  } catch {
    return undefined;
  }
}

const MAIN_PUSH_DATE =
  toIsoDate(process.env.LAST_MAIN_PUSH_AT) ??
  toIsoDate(getCommitDate("origin/main")) ??
  toIsoDate(getCommitDate("main")) ??
  new Date().toISOString().slice(0, 10);

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const isCustomerBuild = mode === "customer";
  const customerSanitizer = {
    name: "customer-demo-sanitizer",
    enforce: "pre" as const,
    transform(code: string, id: string) {
      if (!isCustomerBuild || !id.includes("/src/")) return null;

      let sanitized = code.replaceAll(
        "https://i.pravatar.cc/",
        CUSTOMER_AVATAR,
      );
      CUSTOMER_COPY_REPLACEMENTS.forEach(([source, replacement]) => {
        sanitized = sanitized.replaceAll(source, replacement);
      });

      return sanitized === code ? null : { code: sanitized, map: null };
    },
  };

  return {
    root: isCustomerBuild ? "customer" : ".",
    publicDir: isCustomerBuild ? false : "public",
    plugins: [customerSanitizer, react(), svgr()],
    base: "/",
    define: {
      __MAIN_PUSH_DATE__: JSON.stringify(MAIN_PUSH_DATE),
    },
    build: isCustomerBuild
      ? {
          outDir: "../dist-customer-build",
          emptyOutDir: true,
        }
      : undefined,
    server: {
      // Native filesystem events are unreliable in this environment, so poll for
      // changes to keep hot-reload working consistently.
      watch: {
        usePolling: true,
        interval: 300,
      },
    },
  };
});
