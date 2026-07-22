import { useMemo, useState } from "react";
import styled from "styled-components";

import {
  Accordion,
  Avatar,
  Button,
  Combobox,
  ComboboxField as ComboField,
  Field,
  IconButton,
  Input,
  Option,
  PALETTE,
  Tag,
} from "@zendesk-ui/react-components";
import { AFFECTED_SYSTEMS } from "../affectedSystems";
import { FitTagContainer } from "../FitTagContainer";
import RiskPill from "../RiskPill";

import EditIcon from "@zendeskgarden/svg-icons/src/16/pencil-stroke.svg?react";
export const CHANGE_DESCRIPTION =
  "This change upgrades the authentication system from OAuth 1.0 to OAuth 2.0 to improve security and align with modern authentication standards.";

// People who can be set as the requester or assignee.
const USERS = [
  "Riley Green",
  "Alex Smith",
  "Alice Chen",
  "Sarah Chen",
  "Kim Schmitt",
  "Ike Rose",
];

// Derive a stable pravatar seed from a person's first name.
const avatarSeed = (name: string) => name.split(" ")[0].toLowerCase();

const PanelContent = styled.div``;

const InfoRow = styled.div`
  display: flex;
  gap: 16px;
  padding: 6px 0;
  font-size: 14px;
`;

const InfoLabel = styled.div`
  color: #5c6970;
  width: 92px;
  flex-shrink: 0;
`;

const InfoValue = styled.div`
  color: #293239;
`;

const TagList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
`;

const ActionButtons = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e8eaec;
`;

const PersonValue = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

// Change type shown as a colored dot + plain text (matches the change-requests
// table's Type column).
const TypeValue = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 8px;
`;

const TypeDot = styled.span<{ $color: string }>`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${(p) => p.$color};
  flex-shrink: 0;
`;

const changeTypeColor = (type: string) => {
  if (type.includes("Emergency")) return PALETTE.red[600];
  if (type.includes("Normal")) return PALETTE.blue[600];
  return PALETTE.green[600];
};

interface ChangeMetadataProps {
  title?: string;
  description?: string;
  priority?: string;
  readOnly?: boolean;
}

export default function ChangeMetadata({
  title = "Auth Service Upgrade - Q2 2026",
  priority = "Medium",
  readOnly = false,
}: ChangeMetadataProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    title,
    category: "Standard",
    priority,
    riskLevel: "Medium",
    created: "May 10, 2026",
    requester: "Riley Green",
    assignee: "Alex Smith",
    impactedAssets: "API Gateway, Auth Service, Load Balancer",
  });

  // "Impacted assets" multiselect combobox — same catalog + behavior as the
  // wizard's "Impacted assets" field. Selection is stored back into formData as
  // a comma-separated string; selection is uncontrolled (Garden double-fires when
  // controlled), synced one-way via onChange.
  const [assetInput, setAssetInput] = useState("");
  const selectedAssets = useMemo(
    () =>
      formData.impactedAssets
        ? formData.impactedAssets
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
    [formData.impactedAssets],
  );
  const assetOptions = useMemo(
    () => Array.from(new Set([...AFFECTED_SYSTEMS, ...selectedAssets])),
    [selectedAssets],
  );
  const trimmedAssetInput = assetInput.trim();
  const showAddAsset =
    trimmedAssetInput.length > 0 &&
    !assetOptions.some(
      (o) => o.toLowerCase() === trimmedAssetInput.toLowerCase(),
    );

  const handleAssetsChange = (changes: {
    type: string;
    selectionValue?: string | string[] | null;
    inputValue?: string;
  }) => {
    if (changes.selectionValue !== undefined) {
      const next = Array.isArray(changes.selectionValue)
        ? changes.selectionValue
        : changes.selectionValue
          ? [changes.selectionValue]
          : [];
      setFormData((prev) => ({ ...prev, impactedAssets: next.join(", ") }));
      setAssetInput("");
    } else if (changes.inputValue !== undefined) {
      setAssetInput(changes.inputValue);
    }
  };

  const handleSave = () => {
    // Save logic here
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset form data if needed
  };

  return (
    <Accordion level={4} isExpandable={!isEditing}>
      <Accordion.Section>
        <Accordion.Header>
          <Accordion.Label>
            Change information
          </Accordion.Label>
          {!isEditing && !readOnly && (
            <IconButton
              aria-label="Edit change information"
              size="small"
              isBasic
              onClick={(e) => {
                e.stopPropagation();
                setIsEditing(true);
              }}
            >
              <EditIcon />
            </IconButton>
          )}
        </Accordion.Header>
        <Accordion.Panel>
          <PanelContent>
            {isEditing ? (
              <>
                <Field style={{ marginBottom: "16px" }}>
                  <Field.Label>Title</Field.Label>
                  <Input
                    isCompact
                    required
                    aria-required="true"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                  />
                </Field>

                <ComboField style={{ marginBottom: "16px" }}>
                  <ComboField.Label>Change type</ComboField.Label>
                  <Combobox
                    isCompact
                    isEditable={false}
                    aria-required="true"
                    selectionValue={formData.category}
                    inputValue={formData.category}
                    onChange={(changes) => {
                      if (
                        changes.selectionValue != null &&
                        typeof changes.selectionValue === "string"
                      ) {
                        setFormData({
                          ...formData,
                          category: changes.selectionValue,
                        });
                      }
                    }}
                  >
                    <Option value="Standard" label="Standard" />
                    <Option value="Emergency" label="Emergency" />
                    <Option value="Normal" label="Normal" />
                  </Combobox>
                </ComboField>

                <ComboField style={{ marginBottom: "16px" }}>
                  <ComboField.Label>Priority</ComboField.Label>
                  <Combobox
                    isCompact
                    isEditable={false}
                    selectionValue={formData.priority}
                    inputValue={formData.priority}
                    onChange={(changes) => {
                      if (
                        changes.selectionValue != null &&
                        typeof changes.selectionValue === "string"
                      ) {
                        setFormData({
                          ...formData,
                          priority: changes.selectionValue,
                        });
                      }
                    }}
                  >
                    <Option value="Low" label="Low" />
                    <Option value="Medium" label="Medium" />
                    <Option value="High" label="High" />
                  </Combobox>
                </ComboField>

                <ComboField style={{ marginBottom: "16px" }}>
                  <ComboField.Label>Risk level</ComboField.Label>
                  <Combobox
                    isCompact
                    isEditable={false}
                    selectionValue={formData.riskLevel}
                    inputValue={formData.riskLevel}
                    onChange={(changes) => {
                      if (
                        changes.selectionValue != null &&
                        typeof changes.selectionValue === "string"
                      ) {
                        setFormData({
                          ...formData,
                          riskLevel: changes.selectionValue,
                        });
                      }
                    }}
                  >
                    <Option value="Low" label="Low" />
                    <Option value="Medium" label="Medium" />
                    <Option value="High" label="High" />
                  </Combobox>
                </ComboField>

                <ComboField style={{ marginBottom: "16px" }}>
                  <ComboField.Label>Impacted assets</ComboField.Label>
                  <FitTagContainer labels={selectedAssets}>
                    {(maxTags) => (
                      <Combobox
                        isCompact
                        isAutocomplete
                        isEditable
                        isMultiselectable
                        maxTags={maxTags}
                        inputValue={assetInput}
                        onChange={handleAssetsChange}
                      >
                        {showAddAsset && (
                          <Option
                            type="add"
                            value={trimmedAssetInput}
                            label={`Add "${trimmedAssetInput}"`}
                          />
                        )}
                        {assetOptions.map((asset) => (
                          <Option
                            key={asset}
                            value={asset}
                            isSelected={selectedAssets.includes(asset)}
                            isHidden={
                              trimmedAssetInput.length > 0 &&
                              !asset
                                .toLowerCase()
                                .includes(trimmedAssetInput.toLowerCase())
                            }
                          />
                        ))}
                      </Combobox>
                    )}
                  </FitTagContainer>
                </ComboField>

                <ComboField style={{ marginBottom: "16px" }}>
                  <ComboField.Label>Requester</ComboField.Label>
                  <Combobox
                    isCompact
                    isEditable={false}
                    selectionValue={formData.requester}
                    inputValue={formData.requester}
                    onChange={(changes) => {
                      if (
                        changes.selectionValue != null &&
                        typeof changes.selectionValue === "string"
                      ) {
                        setFormData({
                          ...formData,
                          requester: changes.selectionValue,
                        });
                      }
                    }}
                  >
                    {USERS.map((user) => (
                      <Option key={user} value={user} label={user} />
                    ))}
                  </Combobox>
                </ComboField>

                <ComboField style={{ marginBottom: "16px" }}>
                  <ComboField.Label>Assignee</ComboField.Label>
                  <Combobox
                    isCompact
                    isEditable={false}
                    selectionValue={formData.assignee}
                    inputValue={formData.assignee}
                    onChange={(changes) => {
                      if (
                        changes.selectionValue != null &&
                        typeof changes.selectionValue === "string"
                      ) {
                        setFormData({
                          ...formData,
                          assignee: changes.selectionValue,
                        });
                      }
                    }}
                  >
                    {USERS.map((user) => (
                      <Option key={user} value={user} label={user} />
                    ))}
                  </Combobox>
                </ComboField>

                <ActionButtons>
                  <Button isBasic onClick={handleCancel}>Cancel</Button>
                  <Button onClick={handleSave}>
                    Save
                  </Button>
                </ActionButtons>
              </>
            ) : (
              <>
                <InfoRow>
                  <InfoLabel>Title</InfoLabel>
                  <InfoValue>{title}</InfoValue>
                </InfoRow>

                <InfoRow>
                  <InfoLabel>Change type</InfoLabel>
                  <InfoValue>
                    <TypeValue>
                      <TypeDot $color={changeTypeColor("Standard")} />
                      Standard
                    </TypeValue>
                  </InfoValue>
                </InfoRow>

                <InfoRow>
                  <InfoLabel>Priority</InfoLabel>
                  <InfoValue>{formData.priority || "—"}</InfoValue>
                </InfoRow>

                <InfoRow>
                  <InfoLabel>Risk level</InfoLabel>
                  <InfoValue>
                    <RiskPill level={formData.riskLevel} size="small" />
                  </InfoValue>
                </InfoRow>

                <InfoRow>
                  <InfoLabel>Policy</InfoLabel>
                  <InfoValue>default · v1.4</InfoValue>
                </InfoRow>

                <InfoRow>
                  <InfoLabel>Playbook</InfoLabel>
                  <InfoValue>standard · v2.1</InfoValue>
                </InfoRow>

                <InfoRow>
                  <InfoLabel>Created</InfoLabel>
                  <InfoValue>May 10, 2026</InfoValue>
                </InfoRow>

                <InfoRow>
                  <InfoLabel>Requester</InfoLabel>
                  <PersonValue>
                    <Avatar size="extrasmall">
                      <img
                        alt={formData.requester}
                        src={`https://i.pravatar.cc/48?u=${avatarSeed(formData.requester)}`}
                      />
                    </Avatar>
                    <span>{formData.requester}</span>
                  </PersonValue>
                </InfoRow>

                <InfoRow>
                  <InfoLabel>Assignee</InfoLabel>
                  <PersonValue>
                    <Avatar size="extrasmall">
                      <img
                        alt={formData.assignee}
                        src={`https://i.pravatar.cc/48?u=${avatarSeed(formData.assignee)}`}
                      />
                    </Avatar>
                    <span>{formData.assignee}</span>
                  </PersonValue>
                </InfoRow>

                <InfoRow>
                  <InfoLabel>Impacted assets</InfoLabel>
                  <InfoValue>
                    <TagList>
                      {["API Gateway", "Auth Service", "Load Balancer"].map(
                        (asset) => (
                          <Tag key={asset} size="small">
                            <span>{asset}</span>
                          </Tag>
                        ),
                      )}
                    </TagList>
                  </InfoValue>
                </InfoRow>

              </>
            )}
          </PanelContent>
        </Accordion.Panel>
      </Accordion.Section>
    </Accordion>
  );
}
