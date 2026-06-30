import { useState } from 'react';
import styled from 'styled-components';
import { MD, SM } from '@zendeskgarden/react-typography';
import { PALETTE } from '@zendeskgarden/react-theming';
import { Tag } from '@zendeskgarden/react-tags';
import { Anchor, Button } from '@zendeskgarden/react-buttons';
import { Drawer, Body, Header, Close, Footer, FooterItem } from '@zendeskgarden/react-modals';
import { Alert, Title as AlertTitle } from '@zendeskgarden/react-notifications';
import PlusCircleIcon from '@zendeskgarden/svg-icons/src/12/plus-circle-stroke.svg?react';

const KanbanContainer = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  overflow-x: auto;
  padding-bottom: 16px;
`;

const Column = styled.div`
  display: flex;
  flex-direction: column;
  width: 200px;
  flex-shrink: 0;
  background: #f8f9f9;
  border-radius: 4px;
  padding: 4px;
  gap: 4px;
  align-self: flex-start;
`;

const ColumnHeader = styled.div`
  display: flex;
  height: 32px;
  align-items: center;
  justify-content: space-between;
  background: #f8f9f9;
  border-radius: 4px;
  padding: 0;
`;

const ColumnHeaderLeft = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const ColumnCount = styled.div`
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, sans-serif;
  font-weight: 400;
  font-size: 12px;
  line-height: 16px;
  letter-spacing: -0.0004px;
  color: #68737d;
  white-space: nowrap;
`;

const CardList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 100px;
`;

const ChangeCard = styled.div`
  background: ${PALETTE.white};
  border: 1px solid #e9ebed;
  border-radius: 4px;
  padding: 12px 12px 8px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  cursor: pointer;
  transition: box-shadow 0.2s;
  width: 100%;

  &:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  }
`;

const CardTop = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
`;

const CardHeader = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  width: 100%;
`;

const CardTitle = styled.div`
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, sans-serif;
  font-weight: 600;
  font-size: 14px;
  line-height: 20px;
  letter-spacing: -0.154px;
  color: #2f3941;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 126px;
`;

const CardSubject = styled.div`
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, sans-serif;
  font-weight: 400;
  font-size: 12px;
  line-height: 16px;
  letter-spacing: -0.0004px;
  color: #2f3941;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  width: 100%;
`;

const CardFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  width: 100%;
`;

const CardMeta = styled.div`
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  min-width: 0;
`;

const CardMetaText = styled.div`
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, sans-serif;
  font-weight: 400;
  font-size: 12px;
  line-height: 16px;
  letter-spacing: -0.0004px;
  color: #68737d;
  margin: 0;
  white-space: nowrap;
`;

const MetaDot = styled.div`
  width: 2px;
  height: 2px;
  background: #68737d;
  border-radius: 50%;
`;

const CardOwner = styled.div`
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, sans-serif;
  font-weight: 400;
  font-size: 12px;
  line-height: 16px;
  letter-spacing: -0.0004px;
  color: #68737d;
  margin: 0;
  white-space: nowrap;
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 8px 4px;
`;

const EmptyText = styled.div`
  font-family: 'SF Pro Text', -apple-system, BlinkMacSystemFont, sans-serif;
  font-weight: 400;
  font-size: 12px;
  line-height: 16px;
  letter-spacing: -0.0004px;
  color: #68737d;
  text-align: center;
`;

const AddNewButton = styled.div`
  padding: 4px;
`;

interface ChangeRequest {
  id: string;
  subject: string;
  type: string;
  status: string;
  risk: number;
  scheduled: string;
  scheduledEnd?: string;
  owner: string;
}

interface ChangeRequestKanbanViewProps {
  data: ChangeRequest[];
  onSelectRequest: (id: string, subject: string) => void;
}

const StyledHeader = styled(Header)`
  padding-left: 20px !important;
  padding-right: 20px !important;
`;

const StyledBody = styled(Body)`
  padding: 20px !important;
`;

const StyledFooter = styled(Footer)`
  border-top: 1px solid ${PALETTE.grey[300]};
  padding: 20px !important;
`;

const FieldGrid = styled.div`
  display: grid;
  grid-template-columns: auto 1fr;
  gap: ${p => p.theme.space.xs} ${p => p.theme.space.md};
  padding: ${p => p.theme.space.xs} 0;
`;

const FieldLabel = styled(MD)`
  color: ${PALETTE.grey[700]};
  padding: ${p => p.theme.space.xs} 0;
`;

const FieldValue = styled(MD)`
  color: ${PALETTE.grey[800]};
  padding: ${p => p.theme.space.xs} 0;
  display: flex;
  align-items: center;
  gap: ${p => p.theme.space.xs};
`;

const Separator = styled.div`
  height: 1px;
  background: ${PALETTE.grey[300]};
  margin: ${p => p.theme.space.sm} 0;
`;

const getRiskLevel = (risk: number) => {
  if (risk >= 70) return { level: 'High', hue: 'red' as const };
  if (risk >= 40) return { level: 'Medium', hue: 'yellow' as const };
  return { level: 'Low', hue: 'green' as const };
};

const getStatusHue = (status: string) => {
  switch (status) {
    case 'Draft': return 'grey';
    case 'Review': return 'blue';
    case 'Scheduled': return 'purple';
    case 'Implementation': return 'orange';
    case 'Complete': return 'green';
    default: return 'grey';
  }
};

export default function ChangeRequestKanbanView({ data, onSelectRequest }: ChangeRequestKanbanViewProps) {
  const [selectedChange, setSelectedChange] = useState<ChangeRequest | null>(null);
  const columns = [
    { id: 'Draft', title: 'Draft', items: data.filter(item => item.status === 'Draft') },
    { id: 'Review', title: 'Review', items: data.filter(item => item.status === 'Review') },
    { id: 'Scheduled', title: 'Scheduled', items: data.filter(item => item.status === 'Scheduled') },
    { id: 'Implementation', title: 'Implementation', items: data.filter(item => item.status === 'Implementation') },
    { id: 'Complete', title: 'Complete', items: data.filter(item => item.status === 'Complete') },
  ];

  const handleCardClick = (item: ChangeRequest) => {
    setSelectedChange(item);
  };

  return (
    <>
    <KanbanContainer>
      {columns.map(column => (
        <Column key={column.id}>
          <ColumnHeader>
            <ColumnHeaderLeft>
              <Tag hue={getStatusHue(column.id)} size="small">
                <span>{column.title}</span>
              </Tag>
              <ColumnCount>{column.items.length}</ColumnCount>
            </ColumnHeaderLeft>
          </ColumnHeader>
          {column.items.length === 0 ? (
            <EmptyState>
              <EmptyText>Empty</EmptyText>
            </EmptyState>
          ) : (
            column.items.map(item => {
              const riskInfo = getRiskLevel(item.risk);
              const date = new Date(item.scheduled);
              const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

              return (
                <ChangeCard key={item.id} onClick={() => handleCardClick(item)}>
                  <CardTop>
                    <CardHeader>
                      <CardTitle>{item.owner}</CardTitle>
                      <Tag hue={riskInfo.hue} size="small">
                        <span>{riskInfo.level}</span>
                      </Tag>
                    </CardHeader>
                    <CardSubject>{item.subject}</CardSubject>
                  </CardTop>
                  <CardFooter>
                    <CardMeta>
                      <CardMetaText>{item.id}</CardMetaText>
                      <MetaDot />
                      <CardMetaText>{formattedDate}</CardMetaText>
                    </CardMeta>
                  </CardFooter>
                </ChangeCard>
              );
            })
          )}
          {column.id === 'Draft' && (
            <AddNewButton>
              <Button size="small" isBasic>
                <Button.StartIcon>
                  <PlusCircleIcon />
                </Button.StartIcon>
                Add new
              </Button>
            </AddNewButton>
          )}
        </Column>
      ))}
    </KanbanContainer>

    {selectedChange && (
      <Drawer isOpen onClose={() => setSelectedChange(null)}>
        <StyledHeader>
          <MD isBold>Preview change request</MD>
          <Close aria-label="Close drawer" />
        </StyledHeader>
        <StyledBody>
          <FieldGrid>
            <FieldLabel>Subject</FieldLabel>
            <FieldValue>{selectedChange.subject}</FieldValue>

            <FieldLabel>Description</FieldLabel>
            <FieldValue>
              This change request includes updates and modifications to improve system performance and reliability.
            </FieldValue>

            <FieldLabel>Change ID</FieldLabel>
            <FieldValue>
              <Anchor href="#">{selectedChange.id}</Anchor>
            </FieldValue>

            <FieldLabel>Status</FieldLabel>
            <FieldValue>
              <Tag hue={getStatusHue(selectedChange.status)}>
                {selectedChange.status}
              </Tag>
            </FieldValue>

            <FieldLabel>Owner</FieldLabel>
            <FieldValue>
              <Anchor href="#">{selectedChange.owner}</Anchor>
            </FieldValue>

            <FieldLabel>Type</FieldLabel>
            <FieldValue>
              <Tag hue={selectedChange.type === 'Emergency' ? 'red' : selectedChange.type === 'Standard' ? 'blue' : selectedChange.type === 'Major' ? 'purple' : 'grey'}>
                {selectedChange.type}
              </Tag>
            </FieldValue>

            <FieldLabel>Risk Level</FieldLabel>
            <FieldValue>
              <Tag hue={getRiskLevel(selectedChange.risk).hue}>
                {getRiskLevel(selectedChange.risk).level}
              </Tag>
            </FieldValue>

            <FieldLabel>Scheduled</FieldLabel>
            <FieldValue>{new Date(selectedChange.scheduled).toLocaleString()}</FieldValue>
          </FieldGrid>
        </StyledBody>
        <StyledFooter>
          <FooterItem>
            <Button isBasic onClick={() => setSelectedChange(null)}>
              Close
            </Button>
          </FooterItem>
          <FooterItem>
            <Button isPrimary onClick={() => onSelectRequest(selectedChange.id, selectedChange.subject)}>
              Open request
            </Button>
          </FooterItem>
        </StyledFooter>
      </Drawer>
    )}
    </>
  );
}
