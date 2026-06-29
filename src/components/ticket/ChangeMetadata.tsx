import { useState } from "react";
import styled from "styled-components";

import {
  Accordion,
  Anchor,
  Avatar,
  Button,
  Field,
  File,
  FileList,
  IconButton,
  Input,
  PALETTE,
  Select,
  Tag,
  Textarea,
} from "@zendesk-ui/react-components";

import EditIcon from "@zendeskgarden/svg-icons/src/16/pencil-stroke.svg?react";
import ChevronIcon from "@zendeskgarden/svg-icons/src/16/chevron-down-stroke.svg?react";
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

const AttachmentsRow = styled.div`
  cursor: pointer;

  &:hover {
    opacity: 0.8;
  }
`;

const AttachmentsExpanded = styled.div`
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #e8eaec;
`;

const PersonValue = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

export default function ChangeMetadata() {
  const [isEditing, setIsEditing] = useState(false);
  const [isAttachmentsExpanded, setIsAttachmentsExpanded] = useState(false);
  const [formData, setFormData] = useState({
    title: "Auth Service Upgrade - Q2 2026",
    category: "Standard Change",
    created: "May 10, 2026",
    environment: "Production",
    requester: "Riley Green",
    assignee: "Alex Smith",
    impactedAssets: "API Gateway, Auth Service, Load Balancer",
    downtime: "None (rolling)",
  });

  // Mock attachments
  const attachments = [
    { name: "deployment-runbook.pdf", type: "pdf" },
    { name: "architecture-diagram.png", type: "image" },
    { name: "rollback-procedures.docx", type: "document" },
  ];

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
          {!isEditing && (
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
                  <Field.Label>Title *</Field.Label>
                  <Input
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                  />
                </Field>

                <Field style={{ marginBottom: "16px" }}>
                  <Field.Label>Category *</Field.Label>
                  <Select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                  >
                    <option>Standard Change</option>
                    <option>Emergency Change</option>
                    <option>Normal Change</option>
                  </Select>
                </Field>

                <Field style={{ marginBottom: "16px" }}>
                  <Field.Label>Environment *</Field.Label>
                  <Select
                    value={formData.environment}
                    onChange={(e) =>
                      setFormData({ ...formData, environment: e.target.value })
                    }
                  >
                    <option>Production</option>
                    <option>Staging</option>
                    <option>Development</option>
                  </Select>
                </Field>

                <Field style={{ marginBottom: "16px" }}>
                  <Field.Label>Impacted assets</Field.Label>
                  <Input
                    value={formData.impactedAssets}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        impactedAssets: e.target.value,
                      })
                    }
                  />
                </Field>

                <Field style={{ marginBottom: "16px" }}>
                  <Field.Label>Downtime</Field.Label>
                  <Input
                    value={formData.downtime}
                    onChange={(e) =>
                      setFormData({ ...formData, downtime: e.target.value })
                    }
                  />
                </Field>

                <ActionButtons>
                  <Button onClick={handleCancel}>Cancel</Button>
                  <Button isPrimary onClick={handleSave}>
                    Save
                  </Button>
                </ActionButtons>
              </>
            ) : (
              <>
                <InfoRow>
                  <InfoLabel>Title</InfoLabel>
                  <InfoValue>Auth Service Upgrade - Q2 2026</InfoValue>
                </InfoRow>

                <InfoRow>
                  <InfoLabel>Category</InfoLabel>
                  <InfoValue>
                    <Tag size="small">
                      <span>Standard Change</span>
                    </Tag>
                  </InfoValue>
                </InfoRow>

                <InfoRow>
                  <InfoLabel>Policy</InfoLabel>
                  <InfoValue>v1.4 · default</InfoValue>
                </InfoRow>

                <InfoRow>
                  <InfoLabel>Playbook</InfoLabel>
                  <InfoValue>v2.1 · standard</InfoValue>
                </InfoRow>

                <InfoRow>
                  <InfoLabel>Created</InfoLabel>
                  <InfoValue>May 10, 2026</InfoValue>
                </InfoRow>

                <InfoRow>
                  <InfoLabel>Environment</InfoLabel>
                  <InfoValue>Production</InfoValue>
                </InfoRow>

                <InfoRow>
                  <InfoLabel>Requester</InfoLabel>
                  <PersonValue>
                    <Avatar size="extrasmall">
                      <img
                        alt="Riley Green"
                        src="https://i.pravatar.cc/48?u=riley"
                      />
                    </Avatar>
                    <span>Riley Green</span>
                  </PersonValue>
                </InfoRow>

                <InfoRow>
                  <InfoLabel>Assignee</InfoLabel>
                  <PersonValue>
                    <Avatar size="extrasmall">
                      <img
                        alt="Alex Smith"
                        src="https://i.pravatar.cc/48?u=alex"
                      />
                    </Avatar>
                    <span>Alex Smith</span>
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

                <InfoRow>
                  <InfoLabel>Downtime</InfoLabel>
                  <InfoValue>None (rolling)</InfoValue>
                </InfoRow>

                <AttachmentsRow
                  onClick={() =>
                    setIsAttachmentsExpanded(!isAttachmentsExpanded)
                  }
                >
                  <InfoRow>
                    <InfoLabel>Attachments</InfoLabel>
                    <InfoValue
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <span>{attachments.length} files</span>
                      <ChevronIcon
                        style={{
                          transform: isAttachmentsExpanded
                            ? "rotate(180deg)"
                            : "rotate(0deg)",
                          transition: "transform 0.2s",
                        }}
                      />
                    </InfoValue>
                  </InfoRow>
                </AttachmentsRow>

                {isAttachmentsExpanded && (
                  <AttachmentsExpanded>
                    <FileList>
                      {attachments.map((file, index) => (
                        <div
                          key={index}
                          style={{
                            marginBottom:
                              index < attachments.length - 1 ? "8px" : 0,
                          }}
                        >
                          <File type={file.type}>{file.name}</File>
                        </div>
                      ))}
                    </FileList>
                  </AttachmentsExpanded>
                )}
              </>
            )}
          </PanelContent>
        </Accordion.Panel>
      </Accordion.Section>
    </Accordion>
  );
}
