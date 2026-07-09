import styled from "styled-components";
import {
  Button,
  LG,
  MD,
  PALETTE,
  Progress,
  SM,
  Tag,
} from "@zendesk-ui/react-components";
// No Flora equivalents yet — Garden fallbacks.
import UserIcon from "@zendeskgarden/svg-icons/src/16/user-solo-stroke.svg?react";
import UserGroupIcon from "@zendeskgarden/svg-icons/src/16/user-group-stroke.svg?react";
import CommentIcon from "@zendeskgarden/svg-icons/src/16/speech-bubble-conversation-stroke.svg?react";
import ChevronRightIcon from "@zendeskgarden/svg-icons/src/16/chevron-right-stroke.svg?react";

import { MOCK_APPROVALS, type ApprovalRequest } from "./approvalsData";

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
`;

// Title + inline progress bar (same treatment as the Tasks card header).
const HeaderTitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
`;

const HeaderProgress = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const Subject = styled(MD)`
  font-weight: 600;
  color: ${PALETTE.grey[900]};
  margin: 0 0 4px 0;
`;

const Description = styled(MD)`
  color: ${PALETTE.grey[700]};
  margin: 0 0 16px 0;
`;

const MetaRow = styled.div`
  display: flex;
  gap: 16px;
  align-items: center;
  padding: 6px 0;
  font-size: 14px;
`;

const MetaLabel = styled.div`
  color: ${PALETTE.grey[700]};
  width: 92px;
  flex-shrink: 0;
`;

const MetaValue = styled.div`
  color: ${PALETTE.grey[900]};
`;

const Body = styled.div<{ $stacked?: boolean }>`
  display: flex;
  gap: 24px;
  flex-direction: ${(p) => (p.$stacked ? "column" : "row")};
  /* When not forced to stack, allow the columns to wrap once the container is
     too narrow to fit them side by side. */
  flex-wrap: ${(p) => (p.$stacked ? "nowrap" : "wrap")};
  align-items: stretch;

  & > * {
    min-width: 0;
  }

  /* First column (meta + progress) 1/3, approver tiles 2/3. */
  ${(p) =>
    p.$stacked
      ? ""
      : `
    flex-wrap: nowrap;
    & > *:first-child { flex: 1 1 0; }
    & > *:last-child { flex: 2 1 0; }
  `}
`;

const InfoColumn = styled.div``;

const ApprovalsColumn = styled.div``;

const ProgressBlock = styled.div`
  margin-top: 16px;
`;

const ProgressLabel = styled(MD)`
  color: ${PALETTE.grey[900]};
  margin: 0 0 8px 0;
`;

// Approver list (used in the narrow side panel) — full rows with role, name,
// status, comment count, and a chevron.
const ApproverList = styled.div`
  margin-top: 4px;
`;

const ApproverRow = styled.button`
  display: flex;
  gap: 12px;
  align-items: center;
  width: 100%;
  padding: 12px 0;
  border: none;
  background: none;
  text-align: left;
  font-family: inherit;
  cursor: pointer;

  &:not(:last-child) {
    border-bottom: 1px solid ${PALETTE.grey[200]};
  }

  &:hover {
    background: ${PALETTE.grey[100]};
  }

  &:focus-visible {
    outline: none;
    box-shadow: inset 0 0 0 2px ${PALETTE.blue[400]};
  }
`;

const RowContent = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: flex-start;
`;

const RowRole = styled.div`
  font-size: 12px;
  font-weight: 600;
  color: ${PALETTE.grey[900]};
`;

const RowName = styled.div<{ $strong?: boolean }>`
  font-size: 12px;
  color: ${(p) => (p.$strong ? PALETTE.grey[900] : PALETTE.grey[700])};
  font-weight: ${(p) => (p.$strong ? 600 : 400)};
`;

const RowChevron = styled.div`
  display: flex;
  align-items: center;
  color: ${PALETTE.grey[500]};
  flex-shrink: 0;

  svg {
    width: 12px;
    height: 12px;
  }
`;

// Approvers rendered as a responsive grid of tiles.
const ApproverTiles = styled.div<{ $stacked?: boolean }>`
  display: grid;
  gap: 8px;
  grid-template-columns: ${(p) =>
    p.$stacked ? "1fr" : "repeat(3, minmax(0, 1fr))"};
`;

const ApproverTile = styled.button`
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: flex-start;
  text-align: left;
  width: 100%;
  padding: 12px;
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 8px;
  background: ${PALETTE.white};
  font-family: inherit;
  cursor: pointer;
  transition:
    border-color 0.1s ease-in-out,
    background 0.1s ease-in-out;

  &:hover {
    border-color: ${PALETTE.grey[400]};
    background: ${PALETTE.grey[100]};
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px ${PALETTE.blue[400]};
  }
`;

const TileTop = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  width: 100%;
  min-width: 0;
`;

const TileIcon = styled.div`
  display: flex;
  align-items: center;
  color: ${PALETTE.grey[600]};
  flex-shrink: 0;

  svg {
    width: 16px;
    height: 16px;
  }
`;

const TileText = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
`;

// Match the side-panel row text styling (RowRole / RowName).
const TileRole = styled.div`
  font-size: 12px;
  font-weight: 600;
  color: ${PALETTE.grey[900]};
`;

const TileName = styled.div`
  font-size: 12px;
  color: ${PALETTE.grey[700]};
  min-width: 0;
`;

const TileFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
`;

const RowComments = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  color: ${PALETTE.grey[600]};
  font-size: 12px;
  white-space: nowrap;
  flex-shrink: 0;

  svg {
    width: 16px;
    height: 16px;
  }
`;

// Per-status pill matching the Figma parallel-approvals tokens.
const StatusPill = styled.span<{ $status: ApprovalRequest["status"] }>`
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
  white-space: nowrap;

  ${(p) => {
    switch (p.$status) {
      case "approved":
        return "background: #ddf0c9; color: #25390f;";
      case "pending":
        return "background: #e4eaf6; color: #1f335a;";
      case "rejected":
        return "background: #fbe5e5; color: #8b1a1a;";
      default:
        return "background: #e9ebed; color: #49545c;";
    }
  }}
`;

const statusLabel = (status: ApprovalRequest["status"]) =>
  status === "approved"
    ? "Approved"
    : status === "pending"
      ? "Pending"
      : status === "rejected"
        ? "Rejected"
        : "Withdrawn";

interface ApprovalSummaryProps {
  subject?: string;
  description?: string;
  sentBy?: string;
  sentOn?: string;
  approvals?: ApprovalRequest[];
  onViewAll?: () => void;
  onSelectApproval?: (id: string) => void;
  // Single-column layout for narrow contexts (e.g. the side panel).
  stacked?: boolean;
  // Hide the built-in header when the surrounding container already has one.
  hideHeader?: boolean;
}

export default function ApprovalSummary({
  subject,
  description,
  sentBy = "Riley Green",
  sentOn = "May 10, 2026 11:30",
  approvals = MOCK_APPROVALS,
  onViewAll,
  onSelectApproval,
  stacked = false,
  hideHeader = false,
}: ApprovalSummaryProps) {
  const total = approvals.length;
  const approvedCount = approvals.filter((a) => a.status === "approved").length;
  const percent = total === 0 ? 0 : Math.round((approvedCount / total) * 100);

  return (
    <>
      {!hideHeader && (
        <Header>
          <HeaderTitleRow>
            <LG style={{ margin: 0 }}>Approval requests</LG>
            <HeaderProgress>
              <div style={{ width: "40px" }}>
                <Progress
                  value={percent}
                  size="medium"
                  aria-label={`${approvedCount} of ${total} approvals complete`}
                />
              </div>
              <SM style={{ margin: 0, color: PALETTE.grey[700] }}>
                {approvedCount} of {total} approved
              </SM>
            </HeaderProgress>
          </HeaderTitleRow>
          {onViewAll && (
            <Button isBasic onClick={onViewAll}>
              View all
            </Button>
          )}
        </Header>
      )}

      {stacked && subject && <Subject>{subject}</Subject>}
      {stacked && description && <Description>{description}</Description>}

      {stacked ? (
        <Body $stacked={stacked}>
          <InfoColumn>
            <MetaRow>
              <MetaLabel>Sent by</MetaLabel>
              <MetaValue>{sentBy}</MetaValue>
            </MetaRow>
            <MetaRow>
              <MetaLabel>Sent on</MetaLabel>
              <MetaValue>{sentOn}</MetaValue>
            </MetaRow>
            <MetaRow>
              <MetaLabel>Status</MetaLabel>
              <MetaValue>
                <Tag hue={approvedCount === total ? "green" : "blue"}>
                  <span>
                    {approvedCount === total ? "Approved" : "Decision pending"}
                  </span>
                </Tag>
              </MetaValue>
            </MetaRow>

            <ProgressBlock>
              <ProgressLabel>
                {approvedCount} of {total} approved
              </ProgressLabel>
              <Progress
                value={percent}
                size="medium"
                aria-label={`${approvedCount} of ${total} approvals complete`}
              />
            </ProgressBlock>
          </InfoColumn>

          <ApprovalsColumn>
            <ApproverList>
              {approvals.map((approval) => (
                <ApproverRow
                  key={approval.id}
                  type="button"
                  onClick={() => onSelectApproval?.(approval.id)}
                >
                  <TileIcon>
                    {approval.isGroup ? <UserGroupIcon /> : <UserIcon />}
                  </TileIcon>
                  <RowContent>
                    <RowRole>{approval.isGroup ? "Group" : "User"}</RowRole>
                    <RowName>{approval.title}</RowName>
                    <StatusPill $status={approval.status}>
                      {statusLabel(approval.status)}
                    </StatusPill>
                  </RowContent>
                  {approval.comments ? (
                    <RowComments>
                      <CommentIcon />
                      {approval.comments}{" "}
                      {approval.comments === 1 ? "comment" : "comments"}
                    </RowComments>
                  ) : null}
                  <RowChevron>
                    <ChevronRightIcon />
                  </RowChevron>
                </ApproverRow>
              ))}
            </ApproverList>
          </ApprovalsColumn>
        </Body>
      ) : (
        <ApproverTiles>
          {approvals.map((approval) => (
            <ApproverTile
              key={approval.id}
              type="button"
              onClick={() => onSelectApproval?.(approval.id)}
            >
              <TileTop>
                <TileIcon>
                  {approval.isGroup ? <UserGroupIcon /> : <UserIcon />}
                </TileIcon>
                <TileText>
                  <TileRole>{approval.isGroup ? "Group" : "User"}</TileRole>
                  <TileName>{approval.title}</TileName>
                </TileText>
              </TileTop>
              <TileFooter>
                <StatusPill $status={approval.status}>
                  {statusLabel(approval.status)}
                </StatusPill>
                {approval.comments ? (
                  <RowComments>
                    <CommentIcon />
                    {approval.comments}{" "}
                    {approval.comments === 1 ? "comment" : "comments"}
                  </RowComments>
                ) : null}
              </TileFooter>
            </ApproverTile>
          ))}
        </ApproverTiles>
      )}
    </>
  );
}
