import { useState } from 'react';
import styled from 'styled-components';
import {
  ThemeProvider,
  DEFAULT_THEME,
  XXL,
  LG,
  MD,
  PALETTE,
  Button,
  Well,
  Skeleton,
  Breadcrumb,
  File,
  FileList,
} from '@zendesk-ui/react-components';
import FileErrorIcon from '@zendesk-ui/assets/icons/20px/file-error-fill.svg?react';
import TriangleExclamationIcon from '@zendesk-ui/assets/icons/20px/triangle-exclamation-fill.svg?react';

// Standalone design-exploration lab (route: /lab/policy-upload-error).
//
// Flow context: in the real Change policy screen the admin uploads a policy in
// the "Add policy document" modal and presses "Add" (or "Re-upload" + confirm).
// The modal closes and the page drops into a loading state with skeletons while
// the document is parsed. This lab designs what that same screen shows when the
// parse fails — two use cases, rendered in place of the skeletons:
//
//   1. Wrong document — the file uploaded fine but isn't a policy.
//   2. Processing failure — the document couldn't be parsed.
//
// Each error shows the failed file as an attachment chip and keeps a single
// primary "Re-upload policy" action. Nothing in the real
// ChangeManagementWorkspace is touched.

export type PolicyProcessingState = 'loading' | 'wrong-document' | 'error';

/* --------------------------------------------------------------------------
 * Lab scaffold
 * ------------------------------------------------------------------------ */

const Page = styled.div`
  min-height: 100vh;
  background: ${PALETTE.grey[100]};
  padding: 40px 32px 80px;
`;

const Inner = styled.div`
  max-width: 1040px;
  margin: 0 auto;
`;

const LabTitle = styled.h1`
  font-size: 24px;
  font-weight: 700;
  color: ${PALETTE.grey[800]};
  margin: 0 0 8px;
`;

const LabSub = styled.p`
  font-size: 14px;
  line-height: 20px;
  color: ${PALETTE.grey[700]};
  margin: 0 0 24px;
  max-width: 760px;
`;

// Segmented control to flip between the three screen states.
const Switcher = styled.div`
  display: inline-flex;
  gap: 4px;
  padding: 4px;
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 10px;
  margin-bottom: 24px;
`;

const SwitchBtn = styled.button<{ $active: boolean }>`
  border: none;
  cursor: pointer;
  padding: 8px 16px;
  border-radius: 7px;
  font-size: 13px;
  font-weight: 600;
  color: ${(p) => (p.$active ? PALETTE.white : PALETTE.grey[700])};
  background: ${(p) => (p.$active ? PALETTE.blue[600] : 'transparent')};
  transition: background 0.12s ease, color 0.12s ease;

  &:hover {
    background: ${(p) => (p.$active ? PALETTE.blue[600] : PALETTE.grey[100])};
  }
`;

// A framed browser-ish canvas so the screen reads as the real admin page.
const ScreenFrame = styled.div`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  overflow: hidden;
`;

const ScreenBody = styled.div`
  padding: 32px 40px 48px;
`;

/* --------------------------------------------------------------------------
 * Shared page chrome (mirrors ChangeManagementWorkspace)
 * ------------------------------------------------------------------------ */

const BreadcrumbSection = styled.div`
  margin-bottom: ${DEFAULT_THEME.space.base * 4}px;

  span {
    color: ${PALETTE.grey[700]};
  }
`;

const PageHeaderSection = styled.div`
  margin-bottom: ${DEFAULT_THEME.space.lg};
`;

const PageTitle = styled(XXL).attrs({ tag: 'h1' })`
  margin: 0 0 ${DEFAULT_THEME.space.xs} 0;
  color: ${PALETTE.grey[900]};
`;

const PageDescription = styled(MD).attrs({ tag: 'p' })`
  color: ${PALETTE.grey[700]};
  margin: 0;
`;

const SectionHeader = styled.div`
  margin-bottom: ${DEFAULT_THEME.space.md};
`;

const ContentCard = styled(Well)`
  background: ${PALETTE.white};
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: ${DEFAULT_THEME.borderRadii.lg};
  padding: ${DEFAULT_THEME.space.base * 6}px;
`;

const CardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: ${DEFAULT_THEME.space.base * 4}px;
`;

const PageChrome = ({
  description,
  children,
}: {
  description: string;
  children: React.ReactNode;
}) => (
  <>
    <BreadcrumbSection>
      <Breadcrumb>
        <span>IT Service Management</span>
        <span>Change management</span>
        <span>Change policy</span>
      </Breadcrumb>
    </BreadcrumbSection>
    <PageHeaderSection>
      <PageTitle>Change policy</PageTitle>
      <PageDescription>{description}</PageDescription>
    </PageHeaderSection>
    {children}
  </>
);

/* --------------------------------------------------------------------------
 * Loading state (unchanged from the real screen — shown for context)
 * ------------------------------------------------------------------------ */

function LoadingScreen() {
  return (
    <PageChrome description="Processing your policy document...">
      <SectionHeader>
        <Skeleton height="24px" width="200px" />
      </SectionHeader>
      <ContentCard>
        <Skeleton
          height="20px"
          width="150px"
          style={{ marginBottom: DEFAULT_THEME.space.base * 4 }}
        />
        <CardGrid>
          <div><Skeleton height="120px" /></div>
          <div><Skeleton height="120px" /></div>
          <div><Skeleton height="120px" /></div>
        </CardGrid>
      </ContentCard>
    </PageChrome>
  );
}

/* --------------------------------------------------------------------------
 * Error state — replaces the skeletons in place
 * ------------------------------------------------------------------------ */

const ErrorCard = styled(ContentCard)`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: ${DEFAULT_THEME.space.base * 14}px ${DEFAULT_THEME.space.lg};
  min-height: 360px;
`;

const ErrorIconWrap = styled.div<{ $tone: 'error' | 'warning' }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  margin-bottom: ${DEFAULT_THEME.space.md};
  background: ${(p) => (p.$tone === 'error' ? PALETTE.red[100] : PALETTE.yellow[100])};
  color: ${(p) => (p.$tone === 'error' ? PALETTE.red[700] : PALETTE.yellow[800])};

  svg {
    width: 28px;
    height: 28px;
  }
`;

const ErrorTitle = styled(LG).attrs({ tag: 'h3' })`
  color: ${PALETTE.grey[900]};
  font-weight: 700;
  margin: 0 0 ${DEFAULT_THEME.space.xs} 0;
`;

const ErrorMessage = styled(MD).attrs({ tag: 'p' })`
  color: ${PALETTE.grey[700]};
  margin: 0;
  max-width: 440px;
  line-height: 1.5;
`;

// The failed upload, shown as a Garden File chip (same as attachments) so the
// admin recognizes exactly what to swap.
const FailedFile = styled(FileList)`
  margin-top: ${DEFAULT_THEME.space.md};
  max-width: 320px;
`;

const ErrorActions = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${DEFAULT_THEME.space.sm};
  margin-top: ${DEFAULT_THEME.space.base * 7}px;
`;

interface ErrorConfig {
  tone: 'error' | 'warning';
  icon: React.ReactNode;
  title: string;
  message: string;
  showFailedFile: boolean;
}

const ERRORS: Record<'wrong-document' | 'error', ErrorConfig> = {
  'wrong-document': {
    tone: 'warning',
    icon: <FileErrorIcon aria-hidden="true" />,
    title: "This file isn't a policy document",
    message:
      "This document doesn't contain any change-management content to extract. Check that you uploaded the right file, then re-upload it.",
    showFailedFile: true,
  },
  error: {
    tone: 'error',
    icon: <TriangleExclamationIcon aria-hidden="true" />,
    title: "Your policy couldn't be processed",
    message: 'No changes were made. Re-upload the document to try again.',
    showFailedFile: false,
  },
};

function ErrorScreen({ kind }: { kind: 'wrong-document' | 'error' }) {
  const cfg = ERRORS[kind];
  return (
    <PageChrome description="Processing your policy document...">
      <SectionHeader>
        <LG
          tag="h2"
          isBold
          style={{ color: PALETTE.grey[900], margin: 0 }}
        >
          Change types
        </LG>
      </SectionHeader>
      <ErrorCard>
        <ErrorIconWrap $tone={cfg.tone}>{cfg.icon}</ErrorIconWrap>
        <ErrorTitle>{cfg.title}</ErrorTitle>
        <ErrorMessage>{cfg.message}</ErrorMessage>

        {cfg.showFailedFile && (
          <FailedFile>
            <FileList.Item>
              <File type="pdf">IT_Change_Management_Policy.pdf</File>
            </FileList.Item>
          </FailedFile>
        )}

        <ErrorActions>
          <Button isPrimary>Re-upload policy</Button>
        </ErrorActions>
      </ErrorCard>
    </PageChrome>
  );
}

export function PolicyProcessingPreview({
  state,
}: {
  state: PolicyProcessingState;
}) {
  return state === 'loading' ? (
    <LoadingScreen />
  ) : (
    <ErrorScreen kind={state} />
  );
}

/* --------------------------------------------------------------------------
 * Page
 * ------------------------------------------------------------------------ */

const SCREENS: { id: PolicyProcessingState; label: string }[] = [
  { id: 'loading', label: 'Loading' },
  { id: 'wrong-document', label: 'Error · wrong document' },
  { id: 'error', label: 'Error · upload failed' },
];

export default function PolicyUploadErrorLab() {
  const [screen, setScreen] = useState<PolicyProcessingState>('wrong-document');

  return (
    <ThemeProvider>
      <Page>
        <Inner>
          <LabTitle>Policy upload — error states</LabTitle>
          <LabSub>
            After the admin selects <strong>Add</strong> in the upload modal (or
            re-uploads inside an existing policy and confirms), the Change policy
            screen shows a loading state with skeletons while the document is
            parsed. This lab designs the two ways that parse can fail, shown in
            place of the skeletons: a file that isn't a policy, and a processing
            failure. Both surface the failed file as an attachment chip and keep{' '}
            <strong>Re-upload policy</strong> as the primary action. Standalone
            lab page — the real Change policy screen is unchanged.
          </LabSub>

          <Switcher>
            {SCREENS.map((s) => (
              <SwitchBtn
                key={s.id}
                $active={screen === s.id}
                onClick={() => setScreen(s.id)}
              >
                {s.label}
              </SwitchBtn>
            ))}
          </Switcher>

          <ScreenFrame>
            <ScreenBody>
              <PolicyProcessingPreview state={screen} />
            </ScreenBody>
          </ScreenFrame>
        </Inner>
      </Page>
    </ThemeProvider>
  );
}
