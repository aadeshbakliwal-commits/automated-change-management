import { useRef } from 'react';
import styled from 'styled-components';
import { Field, FileUpload, FileList, File } from '@zendesk-ui/react-components';

const Label = Field.Label;
const Hint = Field.Hint;

export type Attachment = {
  name: string;
  type: string;
  size?: number;
};

interface AttachmentsFieldProps {
  attachments: Attachment[];
  onChange?: (next: Attachment[]) => void;
  readOnly?: boolean;
  label?: string;
  hint?: string;
}

const StyledFileUpload = styled(FileUpload)`
  cursor: pointer;
  margin-top: 8px;

  input[type='file'] {
    width: 0.1px;
    height: 0.1px;
    opacity: 0;
    overflow: hidden;
    position: absolute;
    z-index: -1;
  }
`;

const fileKindFromName = (name: string): string => {
  const ext = name.split('.').pop()?.toLowerCase();
  if (!ext) return 'generic';
  if (['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'bmp'].includes(ext)) return 'image';
  if (ext === 'pdf') return 'pdf';
  if (['doc', 'docx', 'txt', 'md', 'rtf'].includes(ext)) return 'document';
  if (['xls', 'xlsx', 'csv'].includes(ext)) return 'spreadsheet';
  if (['ppt', 'pptx'].includes(ext)) return 'presentation';
  if (['zip', 'tar', 'gz', 'rar', '7z'].includes(ext)) return 'zip';
  return 'generic';
};

export default function AttachmentsField({
  attachments,
  onChange,
  readOnly = false,
  label = 'Attachments',
  hint = 'Add relevant documentation, diagrams, or supporting files.',
}: AttachmentsFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  // Read-only mode: just show the list of attachments (no upload, no remove).
  if (readOnly) {
    if (attachments.length === 0) return null;
    return (
      <Field>
        <Label>{label}</Label>
        <FileList style={{ marginTop: '8px' }}>
          {attachments.map((file, index) => (
            <FileList.Item key={`${file.name}-${index}`}>
              <File type={file.type}>{file.name}</File>
            </FileList.Item>
          ))}
        </FileList>
      </Field>
    );
  }

  const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []).map((f) => ({
      name: f.name,
      type: fileKindFromName(f.name),
      size: f.size,
    }));
    if (selected.length > 0) {
      onChange?.([...attachments, ...selected]);
    }
    // Reset so selecting the same file again still fires onChange.
    e.target.value = '';
  };

  const handleRemove = (index: number) => {
    onChange?.(attachments.filter((_, i) => i !== index));
  };

  return (
    <Field>
      <Label>{label}</Label>
      <Hint>{hint}</Hint>
      <StyledFileUpload onClick={() => inputRef.current?.click()}>
        Choose files or drag and drop
        <input ref={inputRef} type="file" multiple onChange={handleSelect} />
      </StyledFileUpload>
      {attachments.length > 0 && (
        <FileList style={{ marginTop: '12px' }}>
          {attachments.map((file, index) => (
            <FileList.Item key={`${file.name}-${index}`}>
              <File type={file.type}>
                {file.name}
                <File.Close aria-label="Remove file" onClick={() => handleRemove(index)} />
              </File>
            </FileList.Item>
          ))}
        </FileList>
      )}
    </Field>
  );
}
