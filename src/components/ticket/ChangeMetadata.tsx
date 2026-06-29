import { useMemo, useRef, useState } from "react";
import styled from "styled-components";

import {
  Accordion,
  Anchor,
  Avatar,
  Button,
  Combobox,
  ComboboxField as ComboField,
  Field,
  File,
  FileList,
  FileUpload,
  IconButton,
  Input,
  Option,
  PALETTE,
  Select,
  Tag,
  Textarea,
} from "@zendesk-ui/react-components";
import { AFFECTED_SYSTEMS } from "../affectedSystems";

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

// Change type shown as a colored dot + name (matches the admin change-policy matrix).
const TypeValue = styled.div`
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

// The set of file icons Flora's <File> knows how to render.
type AttachmentType =
  | "image"
  | "pdf"
  | "document"
  | "zip"
  | "spreadsheet"
  | "presentation"
  | "generic";

// Map a filename extension to a Flora file icon type.
const fileTypeFromName = (name: string): AttachmentType => {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (["png", "jpg", "jpeg", "gif", "webp", "svg", "bmp"].includes(ext))
    return "image";
  if (ext === "pdf") return "pdf";
  if (["doc", "docx", "txt", "rtf", "md"].includes(ext)) return "document";
  if (["zip", "rar", "7z", "gz", "tar"].includes(ext)) return "zip";
  if (["xls", "xlsx", "csv"].includes(ext)) return "spreadsheet";
  if (["ppt", "pptx", "key"].includes(ext)) return "presentation";
  return "generic";
};

export default function ChangeMetadata() {
  const [isEditing, setIsEditing] = useState(false);
  const [isAttachmentsExpanded, setIsAttachmentsExpanded] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    title: "Auth Service Upgrade - Q2 2026",
    category: "Standard Change",
    created: "May 10, 2026",
    environment: "Production",
    requester: "Riley Green",
    assignee: "Alex Smith",
    impactedAssets: "API Gateway, Auth Service, Load Balancer",
  });

  const [attachments, setAttachments] = useState<
    { name: string; type: AttachmentType }[]
  >([
    { name: "deployment-runbook.pdf", type: "pdf" },
    { name: "architecture-diagram.png", type: "image" },
    { name: "rollback-procedures.docx", type: "document" },
  ]);

  // "Impacted assets" multiselect combobox — same catalog + behavior as the
  // wizard's "Affected systems" field. Selection is stored back into formData as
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

  const handleAddFiles = (files: { name: string }[]) => {
    if (files.length === 0) return;
    setAttachments((prev) => [
      ...prev,
      ...files.map((f) => ({ name: f.name, type: fileTypeFromName(f.name) })),
    ]);
  };

  const handleRemoveFile = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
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
                  <Field.Label>Change type *</Field.Label>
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

                <ComboField style={{ marginBottom: "16px" }}>
                  <ComboField.Label>Affected systems</ComboField.Label>
                  <Combobox
                    isAutocomplete
                    isEditable
                    isMultiselectable
                    maxTags={3}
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
                </ComboField>

                <Field style={{ marginBottom: "16px" }}>
                  <Field.Label>Attachments</Field.Label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    style={{ display: "none" }}
                    onChange={(e) => {
                      handleAddFiles(Array.from(e.target.files ?? []));
                      e.target.value = "";
                    }}
                  />
                  <FileUpload
                    isCompact
                    isDragging={isDragging}
                    style={{ cursor: "pointer" }}
                    onClick={() => fileInputRef.current?.click()}
                    onDragEnter={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      handleAddFiles(Array.from(e.dataTransfer.files));
                    }}
                  >
                    {isDragging
                      ? "Drop files to attach"
                      : "Choose files or drag and drop"}
                  </FileUpload>

                  {attachments.length > 0 && (
                    <FileList style={{ marginTop: "8px" }}>
                      {attachments.map((file, index) => (
                        <FileList.Item key={index}>
                          <File type={file.type}>
                            {file.name}
                            <File.Delete
                              aria-label={`Remove ${file.name}`}
                              onClick={() => handleRemoveFile(index)}
                            />
                          </File>
                        </FileList.Item>
                      ))}
                    </FileList>
                  )}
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
                  <InfoLabel>Change type</InfoLabel>
                  <InfoValue>
                    <TypeValue>
                      <TypeDot $color={changeTypeColor("Standard Change")} />
                      Standard Change
                    </TypeValue>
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
                  <InfoLabel>Affected systems</InfoLabel>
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
                        <FileList.Item key={index}>
                          <File type={file.type}>{file.name}</File>
                        </FileList.Item>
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
