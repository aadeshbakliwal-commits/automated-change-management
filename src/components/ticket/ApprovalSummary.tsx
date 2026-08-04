import { useState, type MouseEvent } from "react";
import styled from "styled-components";
import {
  Button,
  IconButton,
  LG,
  MD,
  PALETTE,
  Progress,
  SM,
  Stepper,
  Tag,
  Tooltip,
} from "@zendesk-ui/react-components";
// No Flora equivalents yet — Garden fallbacks.
import UserIcon from "@zendeskgarden/svg-icons/src/16/user-solo-stroke.svg?react";
import UserGroupIcon from "@zendeskgarden/svg-icons/src/16/user-group-stroke.svg?react";
import ChevronRightIcon from "@zendeskgarden/svg-icons/src/16/chevron-right-stroke.svg?react";
import CommentIcon from "../../icons/bubbles-stroke.svg?react";
import UnpinIcon from "../../icons/central-icon-system/pin-off-stroke.svg?react";
import WidgetTitle from "./WidgetTitle";
import WidgetIconButton from "./WidgetIconButton";

import { MOCK_APPROVALS, type ApprovalRequest } from "./approvalsData";

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  /* Matches the header-to-body gap the other Details cards use. */
  margin-bottom: ${(p) => p.theme.space.md};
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

// Sent by / Sent on / Status on the wide Details card, stacked into the same
// three labelled rows the side panel's info column uses.
const CardMeta = styled.div`
  margin-bottom: 16px;
`;

const WithdrawRow = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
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

// Step label content stays inline in the card and stacks in the side panel.
const StepLabelRow = styled.div<{ $stacked?: boolean }>`
  display: flex;
  flex-direction: ${(p) => (p.$stacked ? "column" : "row")};
  align-items: ${(p) => (p.$stacked ? "flex-start" : "center")};
  gap: ${(p) => (p.$stacked ? "0" : "8px")};
`;

const StepLabelHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

// Muted "Y of X approved" count shown after the status pill on the current step.
const StepApprovedCount = styled(SM)`
  margin: 0;
  color: ${PALETTE.grey[600]};
`;

const SidePanelStepApprovedCount = styled(SM)`
  margin: 0;
  color: ${PALETTE.grey[600]};
`;

// Tiles inside an expanded step — 3 per row.
const StepTiles = styled(ApproverTiles)`
  margin-top: 12px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
`;

// Garden's vertical stepper adds bottom padding/margin under each step's
// content to make room for the connector line. Drop it on the last step so the
// card's bottom padding matches the single-grid layout.
const SteppedApprovals = styled.div`
  [data-garden-id="accordions.step"]:last-child
    [data-garden-id="accordions.step_content"] {
    padding-bottom: 0;
    margin-bottom: 0;
  }
`;

const ApproverTile = styled.button<{ $isStatic?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: flex-start;
  text-align: left;
  width: 100%;
  box-sizing: border-box;
  padding: 12px;
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 8px;
  background: ${PALETTE.white};
  font-family: inherit;

  /* Where an approval can only be opened from the side panel, the tile is
     something to read: no pointer or hover promising a click. */
  ${(p) =>
    p.$isStatic
      ? ""
      : `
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
  `}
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

const getApprovalSteps = (
  approvals: ApprovalRequest[],
  stepApproverNames?: string[][],
) => {
  if (!stepApproverNames?.length) {
    return [approvals.slice(0, 3), approvals.slice(3)].filter(
      (group) => group.length > 0,
    );
  }

  const groups = stepApproverNames
    .map((names) =>
      names
        .map((name) => approvals.find((approval) => approval.title === name))
        .filter(
          (approval): approval is ApprovalRequest => approval !== undefined,
        ),
    )
    .filter((group) => group.length > 0);

  if (groups.length === 0) {
    return [approvals];
  }

  return groups;
};

// How far a request has got, shared by the full card and the summary row so
// the two can't report different numbers for the same approvals.
export function getApprovalProgress(
  approvals: ApprovalRequest[],
  stepApproverNames?: string[][],
  layout: "stepped" | "single" = "single",
  activeStep?: number,
) {
  const steps = getApprovalSteps(approvals, stepApproverNames);
  const visibleApprovals = stepApproverNames?.length ? steps.flat() : approvals;
  const currentStep = Math.min(
    activeStep ?? (steps.length > 1 ? 1 : 0),
    Math.max(steps.length - 1, 0),
  );
  const isStepped = layout === "stepped" && steps.length > 1;
  const allApprovalsApproved =
    visibleApprovals.length > 0 &&
    visibleApprovals.every((approval) => approval.status === "approved");

  // Multi-step requests open on the current (second) step, so prior steps count
  // as approved. Single-step and flat layouts report raw approver progress.
  const value = isStepped
    ? allApprovalsApproved
      ? steps.length
      : currentStep
    : visibleApprovals.filter((a) => a.status === "approved").length;
  const total = isStepped ? steps.length : visibleApprovals.length;
  const unit = isStepped ? "steps approved" : "approved";

  return {
    value,
    total,
    unit,
    percent: total === 0 ? 0 : Math.round((value / total) * 100),
    steps,
    visibleApprovals,
    currentStep,
    isStepped,
    allApprovalsApproved,
  };
}

interface ApprovalSummaryProps {
  subject?: string;
  description?: string;
  sentBy?: string;
  sentOn?: string;
  approvals?: ApprovalRequest[];
  // Releases the section from the Details tab back into its side panel.
  onUnpin?: () => void;
  onSelectApproval?: (id: string) => void;
  // Withdrawing is only possible while approvals are pending.
  canWithdraw?: boolean;
  // Single-column layout for narrow contexts (e.g. the side panel).
  stacked?: boolean;
  // Hide the built-in header when the surrounding container already has one.
  hideHeader?: boolean;
  // Drops the sent-by/sent-on/status block, for a card that reports how far the
  // request has got rather than everything about it.
  hideMeta?: boolean;
  // Sends the reader to the side panel for the rest of the request. Offered
  // where the card itself can't be worked in.
  onShowAll?: () => void;
  // Prototype layout: "stepped" is the sequential Stepper, "single" is the
  // original flat parallel grid of every approver. Controlled by the parent
  // (toggled by clicking the surrounding card).
  layout?: "stepped" | "single";
  // Names captured by the draft editor, grouped in their sequential steps.
  stepApproverNames?: string[][];
}

export default function ApprovalSummary({
  subject,
  description,
  sentBy = "Riley Green",
  sentOn = "May 10, 2026 11:30",
  approvals = MOCK_APPROVALS,
  onUnpin,
  onSelectApproval,
  canWithdraw = false,
  stacked = false,
  hideHeader = false,
  hideMeta = false,
  onShowAll,
  layout = "single",
  stepApproverNames,
}: ApprovalSummaryProps) {
  const steps = getApprovalSteps(approvals, stepApproverNames);
  const [activeStep, setActiveStep] = useState(() =>
    steps.length > 1 ? 1 : 0,
  );
  const {
    value: progressValue,
    total: progressTotal,
    unit: progressUnit,
    percent,
    visibleApprovals,
    currentStep,
    isStepped,
    allApprovalsApproved,
  } = getApprovalProgress(approvals, stepApproverNames, layout, activeStep);

  const canSelectApproval = Boolean(onSelectApproval);

  // Upcoming steps haven't been reached yet, so their tiles show no status or
  // comment activity — just who's on the approval.
  const renderTile = (approval: ApprovalRequest, showStatus: boolean) => (
    <ApproverTile
      key={approval.id}
      {...(canSelectApproval
        ? {
            type: "button" as const,
            onClick: (event: MouseEvent<HTMLButtonElement>) => {
              event.stopPropagation();
              onSelectApproval?.(approval.id);
            },
          }
        : { as: "div" as const, $isStatic: true })}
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
      {showStatus && (
        <TileFooter>
          <StatusPill $status={approval.status}>
            {statusLabel(approval.status)}
          </StatusPill>
          {approval.comments ? (
            <RowComments
              aria-label={`${approval.comments} ${
                approval.comments === 1 ? "comment" : "comments"
              }`}
            >
              <CommentIcon aria-hidden="true" />
            </RowComments>
          ) : null}
        </TileFooter>
      )}
    </ApproverTile>
  );

  const renderRow = (approval: ApprovalRequest) => (
    <ApproverRow
      key={approval.id}
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onSelectApproval?.(approval.id);
      }}
    >
      <TileIcon>{approval.isGroup ? <UserGroupIcon /> : <UserIcon />}</TileIcon>
      <RowContent>
        <RowRole>{approval.isGroup ? "Group" : "User"}</RowRole>
        <RowName>{approval.title}</RowName>
        <StatusPill $status={approval.status}>
          {statusLabel(approval.status)}
        </StatusPill>
      </RowContent>
      {approval.comments ? (
        <RowComments>
          <CommentIcon aria-hidden="true" />
          {approval.comments}{" "}
          {approval.comments === 1 ? "comment" : "comments"}
        </RowComments>
      ) : null}
      <RowChevron>
        <ChevronRightIcon />
      </RowChevron>
    </ApproverRow>
  );

  const renderSteppedApprovals = (useRows: boolean) => (
    <SteppedApprovals>
      <Stepper activeIndex={currentStep}>
        {steps.map((group, index) => {
          const isUpcoming = !allApprovalsApproved && index > currentStep;
          const labelStatus: ApprovalRequest["status"] =
            allApprovalsApproved || index < currentStep
              ? "approved"
              : "pending";
          const approvedInStep = group.filter(
            (approval) => approval.status === "approved",
          ).length;

          return (
            <Stepper.Step key={index}>
              <Stepper.Label
                onClick={(event) => {
                  event.stopPropagation();
                  setActiveStep(index);
                }}
                style={{ cursor: "pointer" }}
              >
                <StepLabelRow $stacked={useRows}>
                  <StepLabelHeader>
                    <span>Step {index + 1}</span>
                    {!isUpcoming && (
                      <StatusPill $status={labelStatus}>
                        {labelStatus === "approved"
                          ? "Approved"
                          : "Decision pending"}
                      </StatusPill>
                    )}
                  </StepLabelHeader>
                  {index === currentStep &&
                    (useRows ? (
                      <SidePanelStepApprovedCount>
                        {approvedInStep} of {group.length} approved
                      </SidePanelStepApprovedCount>
                    ) : (
                      <StepApprovedCount>
                        · {approvedInStep} of {group.length} approved
                      </StepApprovedCount>
                    ))}
                </StepLabelRow>
              </Stepper.Label>
              <Stepper.Content>
                {useRows ? (
                  <ApproverList>{group.map(renderRow)}</ApproverList>
                ) : (
                  <StepTiles>
                    {group.map((approval) => renderTile(approval, !isUpcoming))}
                  </StepTiles>
                )}
              </Stepper.Content>
            </Stepper.Step>
          );
        })}
      </Stepper>
    </SteppedApprovals>
  );

  return (
    <>
      {!hideHeader && (
        <Header>
          <HeaderTitleRow>
            <WidgetTitle section="approvals">Approval requests</WidgetTitle>
            <HeaderProgress>
              <div style={{ width: "40px" }}>
                <Progress
                  value={percent}
                  size="medium"
                  aria-label={`${progressValue} of ${progressTotal} ${progressUnit}`}
                />
              </div>
              <SM style={{ margin: 0, color: PALETTE.grey[700] }}>
                {progressValue} of {progressTotal} {progressUnit}
              </SM>
            </HeaderProgress>
          </HeaderTitleRow>
          {onShowAll && (
            <Button
              isBasic
              onClick={(event) => {
                event.stopPropagation();
                onShowAll();
              }}
            >
              Show all
            </Button>
          )}
          {onUnpin && (
            <Tooltip content="Unpin">
              <WidgetIconButton
                aria-label="Unpin approval requests"
                onClick={(e) => {
                  e.stopPropagation();
                  onUnpin();
                }}
              >
                <UnpinIcon />
              </WidgetIconButton>
            </Tooltip>
          )}
        </Header>
      )}

      {subject && <Subject>{subject}</Subject>}
      {description && <Description>{description}</Description>}

      {!stacked && !hideMeta && (
        <CardMeta>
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
              <Tag hue={progressValue === progressTotal ? "green" : "blue"}>
                <span>
                  {progressValue === progressTotal
                    ? "Approved"
                    : "Decision pending"}
                </span>
              </Tag>
            </MetaValue>
          </MetaRow>
        </CardMeta>
      )}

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
                <Tag hue={progressValue === progressTotal ? "green" : "blue"}>
                  <span>
                    {progressValue === progressTotal
                      ? "Approved"
                      : "Decision pending"}
                  </span>
                </Tag>
              </MetaValue>
            </MetaRow>

            <ProgressBlock>
              <ProgressLabel>
                {progressValue} of {progressTotal} {progressUnit}
              </ProgressLabel>
              <Progress
                value={percent}
                size="medium"
                aria-label={`${progressValue} of ${progressTotal} ${progressUnit}`}
              />
            </ProgressBlock>
          </InfoColumn>

          <ApprovalsColumn>
            {isStepped ? (
              renderSteppedApprovals(true)
            ) : (
              <ApproverList>{visibleApprovals.map(renderRow)}</ApproverList>
            )}
          </ApprovalsColumn>
        </Body>
      ) : isStepped ? (
        renderSteppedApprovals(false)
      ) : (
        <ApproverTiles>
          {visibleApprovals.map((approval) => renderTile(approval, true))}
        </ApproverTiles>
      )}

      {canWithdraw && (
        <WithdrawRow>
          <Button onClick={(event) => event.stopPropagation()}>
            Withdraw request
          </Button>
        </WithdrawRow>
      )}
    </>
  );
}
