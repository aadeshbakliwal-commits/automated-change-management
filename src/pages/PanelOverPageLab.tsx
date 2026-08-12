import styled from "styled-components";
import { PALETTE, ThemeProvider } from "@zendesk-ui/react-components";

import SimplifiedChrome from "../components/lab/SimplifiedChrome";
import TicketPanelLayoutMock, {
  CHANGE_SUBJECT,
} from "../components/lab/TicketPanelLayoutMock";

// Standalone design-exploration lab for opening a side panel above the change
// rather than beside it. Route: /lab/panel-over-page. The live ticket page is
// untouched.

const Page = styled.div`
  min-height: 100vh;
  padding: 40px 32px 64px;
  background: ${PALETTE.grey[100]};
`;

const Inner = styled.div`
  width: 1280px;
  margin: 0 auto;
`;

const PageHeading = styled.h1`
  margin: 0 0 8px;
  color: ${PALETTE.grey[900]};
  font-size: 24px;
  font-weight: 700;
`;

const PageSub = styled.p`
  max-width: 760px;
  margin: 0 0 28px;
  color: ${PALETTE.grey[700]};
  font-size: 14px;
  line-height: 20px;
`;

// A 1280x720 screen, so the halves the panel splits the page into are the ones
// they would be on the smallest window the product is designed for.
const Screen = styled.div`
  width: 1280px;
  height: 720px;
  overflow: hidden;
  border: 1px solid ${PALETTE.grey[300]};
  border-radius: 12px;
  background: ${PALETTE.white};
`;

const VariantHeading = styled.h2`
  margin: 40px 0 2px;
  color: ${PALETTE.grey[900]};
  font-size: 15px;
  font-weight: 700;
`;

const VariantNote = styled.p`
  max-width: 760px;
  margin: 0 0 12px;
  color: ${PALETTE.grey[600]};
  font-size: 13px;
  line-height: 18px;
`;

export default function PanelOverPageLab() {
  return (
    <ThemeProvider>
      <Page>
        <Inner>
          <PageHeading>Half-page task panel</PageHeading>
          <PageSub>
            The tasks panel takes half the page instead of the 360px column it
            opens into today. Nothing is covered: the change is pushed into the
            half that's left, and the change information steps aside while the
            panel is open. Both are shown at 1280x720, inside a flattened
            stand-in for the product's header and side rail. Select Tasks in the
            apps dock to open and close either one.
          </PageSub>

          <VariantHeading>1. Panel starts below the stepper</VariantHeading>
          <VariantNote>
            The stages keep the full width and the panel opens under them, so
            the stepper reads across the whole change while the panel is open.
          </VariantNote>
          <Screen>
            <SimplifiedChrome tabLabel={CHANGE_SUBJECT}>
              <TicketPanelLayoutMock panelStart="stepper" />
            </SimplifiedChrome>
          </Screen>

          <VariantHeading>2. Panel starts below the tabs</VariantHeading>
          <VariantNote>
            The panel runs the height of the tab panel, so the stepper joins the
            change in the column that's left and the two share one width.
          </VariantNote>
          <Screen>
            <SimplifiedChrome tabLabel={CHANGE_SUBJECT}>
              <TicketPanelLayoutMock panelStart="tabs" />
            </SimplifiedChrome>
          </Screen>
        </Inner>
      </Page>
    </ThemeProvider>
  );
}
