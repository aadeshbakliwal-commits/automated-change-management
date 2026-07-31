import styled from "styled-components";
import { PALETTE } from "@zendesk-ui/react-components";
import CheckCircleIcon from "@zendeskgarden/svg-icons/src/16/check-circle-fill.svg?react";
import WarningIcon from "@zendeskgarden/svg-icons/src/16/alert-warning-fill.svg?react";

export type ConfigurationStatus = "completed" | "action-needed";

const Label = styled.div<{ $action: boolean }>`
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: 6px;
  padding: 2px 10px 2px 8px;
  border-radius: 12px;
  background: ${(props) =>
    props.$action ? PALETTE.orange[100] : PALETTE.green[100]};
  color: ${(props) =>
    props.$action ? PALETTE.orange[700] : PALETTE.green[700]};
  font-size: 12px;
  font-weight: 600;
  line-height: 20px;

  svg {
    width: 14px;
    height: 14px;
    flex-shrink: 0;
  }
`;

export default function ConfigurationStatusLabel({
  status,
}: {
  status: ConfigurationStatus;
}) {
  const isActionNeeded = status === "action-needed";

  return (
    <Label $action={isActionNeeded}>
      {isActionNeeded ? (
        <WarningIcon aria-hidden="true" />
      ) : (
        <CheckCircleIcon aria-hidden="true" />
      )}
      {isActionNeeded ? "Action needed" : "Completed"}
    </Label>
  );
}
