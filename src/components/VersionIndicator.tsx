import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { Button } from '@zendeskgarden/react-buttons';
import { Modal, Header, Body, Footer, Close } from '@zendeskgarden/react-modals';
import { MD, SM } from '@zendeskgarden/react-typography';
import { PALETTE } from '@zendeskgarden/react-theming';
import { getVersionLabel, type Version } from '../versions';


const WideModal = styled(Modal)`
  max-width: 800px;
`;

const ChangesList = styled.ul`
  margin: 16px 0;
  padding-left: 24px;
  list-style-type: disc;
`;

const ChangeItem = styled.li`
  margin-bottom: 8px;
  color: ${PALETTE.grey[700]};
`;

const ModalFooter = styled(Footer)`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
`;

/** The other channel of the release being read: where to go, and what to call it. */
export interface ChannelSwitch {
  label: string;
  path: string;
}

interface VersionIndicatorProps {
  version: Version;
  onOpenModal: () => void;
  onClose: () => void;
  isVision?: boolean;
  isEap?: boolean;
  channelSwitch?: ChannelSwitch;
}

interface VersionButtonProps {
  version: Version;
  onOpenModal: () => void;
  isVision?: boolean;
  isEap?: boolean;
}

export function VersionButton({ version, onOpenModal, isVision = false, isEap = false }: VersionButtonProps) {
  return (
    <Button isBasic size="small" onClick={onOpenModal}>
      {isVision ? 'Vision' : getVersionLabel(version, isEap)}
    </Button>
  );
}

export default function VersionIndicator({
  version,
  onClose,
  isVision = false,
  isEap = false,
  channelSwitch,
}: Omit<VersionIndicatorProps, 'onOpenModal'>) {
  const navigate = useNavigate();

  const handleChannelSwitch = (path: string) => {
    onClose();
    navigate(path);
  };

  return (
    <>

      <WideModal onClose={onClose}>
        <Header>
          {isVision
            ? 'Vision'
            : version.isLatest
              ? getVersionLabel(version, isEap)
              : `Version ${version.version}`}
        </Header>
        <Close aria-label="Close modal" />
        <Body>
          <SM style={{ color: PALETTE.grey[600], marginBottom: 16 }}>
            {new Date(version.date).toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric'
            })}
          </SM>

          <MD isBold style={{ marginBottom: 8 }}>{version.title}</MD>
          <SM style={{ color: PALETTE.grey[600], marginBottom: 16 }}>
            {version.description}
          </SM>

          {version.interactions && version.interactions.length > 0 && (
            <>
              <MD isBold style={{ marginBottom: 8 }}>Try these interactions:</MD>
              <ChangesList>
                {version.interactions.map((interaction, index) => (
                  <ChangeItem key={index}>
                    <SM>{interaction}</SM>
                  </ChangeItem>
                ))}
              </ChangesList>
            </>
          )}

          <MD isBold style={{ marginBottom: 8, marginTop: 16 }}>Changes in this version:</MD>
          <ChangesList>
            {version.changes.map((change, index) => (
              <ChangeItem key={index}>
                <SM>{change}</SM>
              </ChangeItem>
            ))}
          </ChangesList>
        </Body>
        <ModalFooter>
          <Button onClick={() => navigate('/')}>
            View all versions
          </Button>
          {channelSwitch && (
            <Button
              isPrimary
              onClick={() => handleChannelSwitch(channelSwitch.path)}
            >
              Show {channelSwitch.label}
            </Button>
          )}
        </ModalFooter>
      </WideModal>
    </>
  );
}
