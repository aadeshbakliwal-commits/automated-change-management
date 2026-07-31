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
          <>
            <Button onClick={() => onTransition?.("save")}>Save draft</Button>
            <SplitButton isPill={false}>
              <Button isPrimary onClick={() => onTransition?.("submit")}>
                Submit for approval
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
                  value="cancel-request"
                  type="danger"
                  onClick={() => onTransition?.("cancel-request")}
                >
                  Cancel request
                </Item>
              </Menu>
            </SplitButton>
          </>
        );
      case "Approvals":
        return (
          <SplitButton isPill={false}>
            <Button isPrimary onClick={() => onTransition?.("approve")}>
              Submit to scheduled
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
                value="cancel-request"
                type="danger"
                onClick={() => onTransition?.("cancel-request")}
              >
                Cancel request
              </Item>
            </Menu>
          </SplitButton>
        );
      case "Scheduled":
        return (
          <SplitButton isPill={false}>
            <Button isPrimary onClick={() => onTransition?.("begin")}>
              Submit to implementation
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
                value="cancel-request"
                type="danger"
                onClick={() => onTransition?.("cancel-request")}
              >
                Cancel request
              </Item>
            </Menu>
          </SplitButton>
        );
      case "Implementation":
        return (
          <SplitButton isPill={false}>
            <Button isPrimary onClick={() => onTransition?.("review")}>
              Submit to review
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
                value="rollback"
                type="danger"
                onClick={() => onTransition?.("rollback")}
              >
                Start rollback
              </Item>
            </Menu>
          </SplitButton>
        );
      case "Review":
        return (
          <SplitButton isPill={false}>
            <Button isPrimary onClick={() => onTransition?.("complete")}>
              Submit to closed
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
                value="rollback"
                type="danger"
                onClick={() => onTransition?.("rollback")}
              >
                Start rollback
              </Item>
            </Menu>
          </SplitButton>
        );
      case "Rollback":
        return (
          <Button isPrimary onClick={() => onTransition?.("close")}>
            Cancel change request
          </Button>
        );
      case "Closed":
        return null;
      case "Cancelled":
        return null;
      default:
        return <Button>View details</Button>;
    }
  };

  const actions = renderActionsForStatus();
  if (!actions) return null;

  return (
    <Container>
      <Actions>{actions}</Actions>
    </Container>
  );
}
