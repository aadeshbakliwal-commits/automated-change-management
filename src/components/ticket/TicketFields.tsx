import { Label as FormLabel, Hint as FormHint } from '@zendeskgarden/react-forms';
import {
  Combobox,
  ComboboxField as ComboField,
  Option,
} from '@zendesk-ui/react-components';
import { Avatar } from '@zendeskgarden/react-avatars';
import styled from 'styled-components';
import { FitTagContainer } from '../FitTagContainer';

const FOLLOWERS = ['Kim Schmitt', 'Ike Rose'];
const TICKET_TAGS = ['vip', 'order', 'delivery'];
const ComboLabel = ComboField.Label;

const Container = styled.div`
  background: white;
  border-right: 1px solid #d8dcde;
  padding: 16px 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 309px;
  overflow-y: auto;

  /* Ensure combobox dropdowns render above other content */
  [data-garden-id="dropdowns.combobox"] > div[style*="position: absolute"] {
    z-index: 2000 !important;
  }
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 0 20px;
`;

const Divider = styled.div`
  height: 1px;
  background: #d8dcde;
`;

const FieldLabel = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
`;

const Link = styled.a`
  font-size: 12px;
  color: #1f73b7;
  text-decoration: none;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
`;

const SideBySideFields = styled.div`
  display: flex;
  gap: 16px;
`;

export default function TicketFields() {
  return (
    <Container>
      <Section>
        {/* Brand */}
        <ComboField>
          <ComboLabel >Brand</ComboLabel>
          <Combobox isCompact>
            <Option value="Brand 1" />
            <Option value="Brand 2" />
            <Option value="Brand 3" />
          </Combobox>
        </ComboField>

        {/* Requester */}
        <ComboField>
          <ComboLabel >Requester</ComboLabel>
          <Combobox
            inputValue="Riley Green"
            isEditable={false}
            isCompact
            startIcon={
              <Avatar size="extraextrasmall" backgroundColor="blue">
                <Avatar.Text>R</Avatar.Text>
              </Avatar>
            }
          >
            <Option value="riley">Riley Green</Option>
            <Option value="john">John Smith</Option>
            <Option value="sarah">Sarah Johnson</Option>
            <Option value="mike">Mike Wilson</Option>
          </Combobox>
        </ComboField>

        {/* Assignee */}
        <ComboField>
          <FieldLabel>
            <ComboLabel >Assignee</ComboLabel>
            <Link>take it</Link>
          </FieldLabel>
          <Combobox
            inputValue="Support/Alex Smith"
            isEditable={false}
            isCompact
            startIcon={
              <Avatar size="extraextrasmall" backgroundColor="grey">
                <Avatar.Text>A</Avatar.Text>
              </Avatar>
            }
          >
            <Option value="alex">Support/Alex Smith</Option>
            <Option value="don">Support/Don Ton</Option>
            <Option value="emma">Support/Emma Davis</Option>
            <Option value="chris">Support/Chris Brown</Option>
          </Combobox>
        </ComboField>

        {/* Followers */}
        <ComboField>
          <FieldLabel>
            <ComboLabel >Followers</ComboLabel>
            <Link>follow</Link>
          </FieldLabel>
          <FitTagContainer labels={FOLLOWERS}>
            {(maxTags) => (
              <Combobox
                isMultiselectable
                selectionValue={FOLLOWERS}
                maxTags={maxTags}
                isCompact
              >
                <Option value="Kim Schmitt">Kim Schmitt</Option>
                <Option value="Ike Rose">Ike Rose</Option>
                <Option value="Alex Smith">Alex Smith</Option>
                <Option value="Don Ton">Don Ton</Option>
                <Option value="Emma Davis">Emma Davis</Option>
              </Combobox>
            )}
          </FitTagContainer>
        </ComboField>
      </Section>

      <Divider />

      <Section>
        {/* Form */}
        <ComboField>
          <ComboLabel >Form</ComboLabel>
          <Combobox inputValue="Form 1" isEditable={false} isCompact>
            <Option value="form1">Form 1</Option>
            <Option value="form2">Default Ticket Form</Option>
            <Option value="form3">Bug Report Form</Option>
            <Option value="form4">Feature Request Form</Option>
          </Combobox>
        </ComboField>

        {/* Tags */}
        <ComboField>
          <ComboLabel >Tags</ComboLabel>
          <FitTagContainer labels={TICKET_TAGS}>
            {(maxTags) => (
              <Combobox
                isMultiselectable
                selectionValue={TICKET_TAGS}
                maxTags={maxTags}
                isCompact
              >
                <Option value="vip">vip</Option>
                <Option value="order">order</Option>
                <Option value="delivery">delivery</Option>
                <Option value="urgent">urgent</Option>
                <Option value="premium">premium</Option>
                <Option value="bug">bug</Option>
                <Option value="feature">feature</Option>
              </Combobox>
            )}
          </FitTagContainer>
        </ComboField>

        {/* Type and Priority side by side */}
        <SideBySideFields>
          <ComboField style={{ flex: 1 }}>
            <ComboLabel >Type</ComboLabel>
            <Combobox inputValue="-" isEditable={false} isCompact>
              <Option value="-">-</Option>
              <Option value="question">Question</Option>
              <Option value="incident">Incident</Option>
              <Option value="problem">Problem</Option>
              <Option value="task">Task</Option>
            </Combobox>
          </ComboField>
          <ComboField style={{ flex: 1 }}>
            <ComboLabel >Priority</ComboLabel>
            <Combobox inputValue="High" isEditable={false} isCompact>
              <Option value="high">High</Option>
              <Option value="urgent">Urgent</Option>
              <Option value="normal">Normal</Option>
              <Option value="low">Low</Option>
            </Combobox>
          </ComboField>
        </SideBySideFields>

        {/* Product name - PLACEHOLDER: Custom lookup field */}
        <ComboField>
          <ComboLabel >Product name</ComboLabel>
          <div style={{
            padding: '8px 12px',
            border: '1px solid #d8dcde',
            borderRadius: '4px',
            background: '#f8f9f9',
            color: '#5c6970',
            fontSize: '14px'
          }}>
            [PLACEHOLDER: Custom lookup field with icon - "Claw proof mittens"]
          </div>
          <FormHint>This needs a custom lookup component</FormHint>
        </ComboField>
      </Section>

      <Divider />

      <Section>
        {/* Business impact section */}
        <FormLabel>Business impact</FormLabel>
        {/* Additional fields would go here */}
      </Section>
    </Container>
  );
}
