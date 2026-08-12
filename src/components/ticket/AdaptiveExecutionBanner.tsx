import { useState } from "react";
import styled from "styled-components";
import { PALETTE, MD, SM, Button, Tag } from "@zendesk-ui/react-components";
import type { AdaptiveBranch } from "../../automation/types";

const Banner = styled.div`
  padding: 12px 20px;
  background: ${PALETTE.yellow[100]};
  border-bottom: 1px solid ${PALETTE.yellow[300]};
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
`;

const MOCK_BRANCHES: AdaptiveBranch[] = [
  {
    id: "branch-staging-fail",
    condition: "Staging smoke test failed (2 of 5 checks)",
    action: "Branch to rollback checklist · Skip deploy-to-prod task",
    status: "active",
  },
  {
    id: "branch-dba",
    condition: "Database migration detected without DBA approval",
    action: "Insert DBA approval gate before continuing",
    status: "pending",
  },
];

interface AdaptiveExecutionBannerProps {
  stage?: string;
  onApplyBranch?: (branchId: string) => void;
}

export default function AdaptiveExecutionBanner({
  stage,
  onApplyBranch,
}: AdaptiveExecutionBannerProps) {
  const [dismissed, setDismissed] = useState<string[]>([]);

  if (stage !== "Implementation") return null;

  const activeBranches = MOCK_BRANCHES.filter((b) => !dismissed.includes(b.id));

  if (activeBranches.length === 0) return null;

  return (
    <>
      {activeBranches.map((branch) => (
        <Banner key={branch.id}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <Tag hue="yellow" size="small"><span>Adaptive execution</span></Tag>
              <SM style={{ margin: 0, fontWeight: 600, color: PALETTE.yellow[800] }}>
                Runtime condition detected
              </SM>
            </div>
            <MD style={{ margin: 0, color: PALETTE.grey[800] }}>{branch.condition}</MD>
            <SM style={{ margin: "4px 0 0 0", color: PALETTE.grey[700] }}>
              Suggested: {branch.action}
            </SM>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Button
              size="small"
              isPrimary
              onClick={() => {
                onApplyBranch?.(branch.id);
                setDismissed([...dismissed, branch.id]);
              }}
            >
              Apply branch
            </Button>
            <Button size="small" isBasic onClick={() => setDismissed([...dismissed, branch.id])}>
              Dismiss
            </Button>
          </div>
        </Banner>
      ))}
    </>
  );
}
