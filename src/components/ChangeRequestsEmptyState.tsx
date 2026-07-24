import styled from "styled-components";
import { Button, LG, MD, PALETTE } from "@zendesk-ui/react-components";
import ChangeManagementIcon from "../icons/change-management-fill.svg?react";

const EmptyState = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: ${(props) => props.theme.space.xl};
  color: ${PALETTE.grey[900]};
  text-align: center;
`;

const EmptyStateIconContainer = styled.div`
  --change-management-icon-cutout: ${PALETTE.grey[100]};
  display: flex;
  width: ${(props) => props.theme.space.xxl};
  height: ${(props) => props.theme.space.xxl};
  align-items: center;
  justify-content: center;
  margin-bottom: ${(props) => props.theme.space.sm};
  border-radius: 50%;
  background: ${PALETTE.grey[100]};
  color: ${PALETTE.grey[700]};
`;

const EmptyStateIcon = styled(ChangeManagementIcon)`
  width: 20px;
  height: 20px;
`;

const EmptyStateTitle = styled(LG).attrs({ tag: "h2" })`
  margin: 0 0 ${(props) => props.theme.space.xxs};
  color: ${PALETTE.grey[900]};
`;

const EmptyStateDescription = styled(MD)`
  max-width: 400px;
  margin: 0 0 ${(props) => props.theme.space.md};
  color: ${PALETTE.grey[700]};
`;

export default function ChangeRequestsEmptyState({
  onCreateRequest,
}: {
  onCreateRequest?: () => void;
}) {
  return (
    <EmptyState>
      <EmptyStateIconContainer aria-hidden="true">
        <EmptyStateIcon />
      </EmptyStateIconContainer>
      <EmptyStateTitle>No change requests yet</EmptyStateTitle>
      <EmptyStateDescription>
        Create a request to plan and track a change.
      </EmptyStateDescription>
      <Button isPrimary onClick={onCreateRequest}>
        Create request
      </Button>
    </EmptyState>
  );
}
