import styled from "styled-components";
import {
  Button,
  IconButton,
  Item,
  Menu,
  SplitButton,
} from "@zendesk-ui/react-components";
import ChevronDownIcon from "@zendeskgarden/svg-icons/src/16/chevron-down-stroke.svg?react";

const Container = styled.div`
  background: white;
  border-top: 1px solid #d8dcde;
  padding: 14px 20px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 16px;
  flex-shrink: 0;
  position: relative;
  z-index: 1000;
`;

const Actions = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  position: relative;
  z-index: 100;
`;

type ChangeStatus =
  | "Draft"
  | "Approvals"
  | "Scheduled"
  | "Implementation"
  | "Rollback"
  | "Closed"
  | "Cancelled";

interface StateTransitionControlsProps {
  status?: ChangeStatus;
  onTransition?: (newStatus: string) => void;
}

export default function StateTransitionControls({
  status = "Approvals",
  onTransition,
}: StateTransitionControlsProps) {
  const renderActionsForStatus = () => {
    switch (status) {
      case "Draft":
        return (
          <SplitButton isPill={false}>
            <Button isPrimary onClick={() => onTransition?.("submit")}>
              Submit for approvals
            </Button>
            <Menu
              button={(props) => (
                <IconButton
                  {...props}
                  isPrimary
                  isPill={false}
                  aria-label="More actions"
                >
                  <ChevronDownIcon />
                </IconButton>
              )}
              placement="top-end"
              zIndex={10000}
            >
              <Item value="save" onClick={() => onTransition?.("save")}>
                Save draft
              </Item>
              <Item
                value="delete"
                type="danger"
                onClick={() => onTransition?.("delete")}
              >
                Delete draft
              </Item>
            </Menu>
          </SplitButton>
        );
      case "Approvals":
        return (
          <SplitButton isPill={false}>
            <Button isPrimary onClick={() => onTransition?.("approve")}>
              Promote to scheduled
            </Button>
            <Menu
              button={(props) => (
                <IconButton
                  {...props}
                  isPrimary
                  isPill={false}
                  aria-label="More actions"
                >
                  <ChevronDownIcon />
                </IconButton>
              )}
              placement="top-end"
              zIndex={10000}
            >
              <Item
                value="request-changes"
                onClick={() => onTransition?.("request-changes")}
              >
                Request changes
              </Item>
              <Item
                value="reject"
                type="danger"
                onClick={() => onTransition?.("reject")}
              >
                Reject
              </Item>
            </Menu>
          </SplitButton>
        );
      case "Scheduled":
        return (
          <>
            <Button onClick={() => onTransition?.("reschedule")}>
              Reschedule
            </Button>
            <Button isDanger onClick={() => onTransition?.("cancel")}>
              Cancel change
            </Button>
            <Button isPrimary onClick={() => onTransition?.("begin")}>
              Start implementation
            </Button>
          </>
        );
      case "Implementation":
        return (
          <>
            <Button isDanger onClick={() => onTransition?.("rollback")}>
              Initiate rollback
            </Button>
            <Button isPrimary onClick={() => onTransition?.("complete")}>
              Close change
            </Button>
          </>
        );
      case "Rollback":
        return (
          <>
            <Button onClick={() => onTransition?.("document")}>
              Document incident
            </Button>
            <Button isPrimary onClick={() => onTransition?.("close")}>
              Close change
            </Button>
          </>
        );
      case "Closed":
        return (
          <Button onClick={() => onTransition?.("reopen")}>Reopen change</Button>
        );
      case "Cancelled":
        return (
          <Button onClick={() => onTransition?.("reopen")}>
            Reopen change
          </Button>
        );
      default:
        return <Button>View details</Button>;
    }
  };

  return (
    <Container>
      <Actions>{renderActionsForStatus()}</Actions>
    </Container>
  );
}
