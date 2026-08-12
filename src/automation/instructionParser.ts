const AUTOMATABLE_PATTERNS: Array<{ pattern: RegExp; label: string; flowHint?: string }> = [
  { pattern: /\b(create|provision|sync)\b.*\b(okta|identity|ad|active directory)\b/i, label: "Identity provisioning", flowHint: "flow-okta-provision" },
  { pattern: /\b(github|branch|pull request|pr|merge)\b/i, label: "GitHub sync", flowHint: "flow-github-sync" },
  { pattern: /\b(jira|issue|ticket)\b.*\b(update|transition|deploy)\b/i, label: "Jira tracker", flowHint: "flow-jira-update" },
  { pattern: /\b(notify|send|email|notification)\b/i, label: "Notification", flowHint: "flow-notify-closure" },
  { pattern: /\b(deploy|staging|production|smoke test)\b/i, label: "Deployment", flowHint: "flow-ai-deploy" },
  { pattern: /\b(rollback|revert|undo)\b/i, label: "Rollback automation" },
  { pattern: /\b(assign|group|membership|access)\b/i, label: "Access automation", flowHint: "flow-okta-provision" },
];

export interface ParsedSegment {
  text: string;
  isAutomatable: boolean;
  label?: string;
  flowHint?: string;
}

export function parseInstructionText(text: string): ParsedSegment[] {
  const segments: ParsedSegment[] = [];
  let remaining = text;

  while (remaining.length > 0) {
    let earliestMatch: { index: number; length: number; label: string; flowHint?: string } | null = null;

    for (const { pattern, label, flowHint } of AUTOMATABLE_PATTERNS) {
      const match = remaining.match(pattern);
      if (match && match.index !== undefined) {
        if (!earliestMatch || match.index < earliestMatch.index) {
          earliestMatch = {
            index: match.index,
            length: match[0].length,
            label,
            flowHint,
          };
        }
      }
    }

    if (!earliestMatch) {
      segments.push({ text: remaining, isAutomatable: false });
      break;
    }

    if (earliestMatch.index > 0) {
      segments.push({
        text: remaining.slice(0, earliestMatch.index),
        isAutomatable: false,
      });
    }

    segments.push({
      text: remaining.slice(earliestMatch.index, earliestMatch.index + earliestMatch.length),
      isAutomatable: true,
      label: earliestMatch.label,
      flowHint: earliestMatch.flowHint,
    });

    remaining = remaining.slice(earliestMatch.index + earliestMatch.length);
  }

  return segments;
}

export function isInstructionAutomatable(text: string): boolean {
  return AUTOMATABLE_PATTERNS.some(({ pattern }) => pattern.test(text));
}
