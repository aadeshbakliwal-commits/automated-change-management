import styled from "styled-components";
import {
  File,
  FileList,
  MD,
  PALETTE,
  Tooltip,
  Well,
} from "@zendesk-ui/react-components";
import FilePdfIcon from "@zendesk-ui/assets/icons/20px/file-pdf-fill.svg?react";
import DownloadIcon from "@zendesk-ui/assets/icons/20px/cloud-arrow-down-fill.svg?react";
// Flora's icon library has no eye/preview metaphor yet — Garden fallback.
import PreviewIcon from "@zendeskgarden/svg-icons/src/16/eye-stroke.svg?react";
import ImagePreview from "../../../screenshots/change-policy-full.png";

export type AttachmentTileType =
  | "image"
  | "pdf"
  | "document"
  | "zip"
  | "spreadsheet"
  | "presentation"
  | "generic";

export interface AttachmentTileFile {
  name: string;
  type: AttachmentTileType;
}

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${(p) => p.theme.space.sm};

  @media (max-width: 900px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
  }
`;

const Tile = styled(Well)`
  display: flex;
  flex-direction: column;
  height: 100%;
  min-width: 0;
  margin: 0;
  padding: 0;
  overflow: hidden;
  text-align: left;
  background: ${PALETTE.white};
  border-color: ${PALETTE.grey[300]};
  border-radius: ${(p) => p.theme.borderRadii.lg};
  transition: border-color 0.1s ease-in-out;

  &:hover {
    border-color: ${PALETTE.grey[400]};
  }

  &:hover [data-garden-id="forms.file"] {
    background: ${PALETTE.grey[100]};
    color: ${PALETTE.grey[900]};
  }
`;

const Preview = styled.div`
  height: 112px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: ${PALETTE.grey[100]};
  border-bottom: 1px solid ${PALETTE.grey[200]};
`;

const ImageThumbnail = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
`;

const PdfThumbnail = styled.div`
  width: 76px;
  height: 88px;
  padding: ${(p) => p.theme.space.sm};
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: ${(p) => p.theme.borderRadii.md};
  color: ${PALETTE.red[600]};
`;

const PdfLines = styled.div`
  margin-top: ${(p) => p.theme.space.sm};

  &::before,
  &::after {
    content: "";
    display: block;
    height: 4px;
    margin-bottom: ${(p) => p.theme.space.xs};
    border-radius: ${(p) => p.theme.borderRadii.sm};
    background: ${PALETTE.grey[300]};
  }

  &::after {
    width: 68%;
  }
`;

const ExtensionLabel = styled(MD)`
  margin: 0;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  color: ${PALETTE.grey[600]};
`;

const Footer = styled.div`
  border-top: 1px solid ${PALETTE.grey[200]};

  [data-garden-id="forms.file_list"] {
    margin: 0;
  }

  [data-garden-id="forms.file"] {
    border: none;
    border-radius: 0;
    background: transparent;
    transition: background 0.1s ease-in-out;
  }
`;

const FileAction = styled.button`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  margin-left: ${(p) => p.theme.space.xxs};
  padding: 0;
  border: none;
  border-radius: ${(p) => p.theme.borderRadii.md};
  background: transparent;
  cursor: pointer;
  color: ${PALETTE.grey[600]};
  transition:
    color 0.15s ease,
    background 0.15s ease;

  &:hover {
    color: ${PALETTE.grey[800]};
    background: ${PALETTE.grey[200]};
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px ${PALETTE.blue[600]};
  }

  svg {
    width: 16px;
    height: 16px;
  }
`;

const FileName = styled.span`
  min-width: 0;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const extensionFromName = (name: string) =>
  name.split(".").pop()?.toUpperCase() || "FILE";

const isPreviewable = (file: AttachmentTileFile) =>
  file.type === "image" || file.type === "pdf";

export default function AttachmentTileGrid({
  files,
  onPreview,
  onDownload,
  onRemove,
}: {
  files: AttachmentTileFile[];
  onPreview?: (file: AttachmentTileFile) => void;
  onDownload?: (file: AttachmentTileFile) => void;
  onRemove?: (index: number) => void;
}) {
  return (
    <Grid>
      {files.map((file, index) => (
        <Tile key={`${file.name}-${index}`}>
          <Preview>
            {file.type === "pdf" ? (
              <PdfThumbnail>
                <FilePdfIcon />
                <PdfLines />
              </PdfThumbnail>
            ) : file.type === "image" ? (
              <ImageThumbnail src={ImagePreview} alt="" />
            ) : (
              <ExtensionLabel>{extensionFromName(file.name)}</ExtensionLabel>
            )}
          </Preview>
          <Footer>
            <FileList>
              <FileList.Item>
                <File type={file.type}>
                  <Tooltip content={file.name} size="medium">
                    <FileName>{file.name}</FileName>
                  </Tooltip>
                  {onPreview && isPreviewable(file) && (
                    <Tooltip content="View">
                      <FileAction
                        type="button"
                        aria-label={`View ${file.name}`}
                        onClick={() => onPreview(file)}
                      >
                        <PreviewIcon />
                      </FileAction>
                    </Tooltip>
                  )}
                  {onDownload && (
                    <Tooltip content="Download">
                      <FileAction
                        type="button"
                        aria-label={`Download ${file.name}`}
                        onClick={() => onDownload(file)}
                      >
                        <DownloadIcon />
                      </FileAction>
                    </Tooltip>
                  )}
                  {onRemove && (
                    <File.Close
                      aria-label={`Remove ${file.name}`}
                      onClick={() => onRemove(index)}
                    />
                  )}
                </File>
              </FileList.Item>
            </FileList>
          </Footer>
        </Tile>
      ))}
    </Grid>
  );
}
