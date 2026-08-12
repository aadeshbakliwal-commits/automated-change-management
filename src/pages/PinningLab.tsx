import styled from "styled-components";
import { PALETTE, ThemeProvider } from "@zendesk-ui/react-components";

import SimplifiedChrome from "../components/lab/SimplifiedChrome";
import TicketPinningMock from "../components/lab/TicketPinningMock";

// Standalone design-exploration lab for how sections move between the Details
// tab and their side panels. Route: /lab/pinning. The live ticket page is
// untouched — this is where approaches to the behaviour get tried first.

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

const TryList = styled.ul`
  max-width: 760px;
  margin: 0 0 12px;
  padding-left: 20px;
  color: ${PALETTE.grey[600]};
  font-size: 13px;
  line-height: 20px;
  list-style: disc;
`;

export default function PinningLab() {
  return (
    <ThemeProvider>
      <Page>
        <Inner>
          <PageHeading>Pinning sections into Details</PageHeading>
          <PageSub>
            A section lives in one of two places, never both: pinned into the
            Details tab, or in its side panel. Each stage places the sections
            nobody has moved, and a pin or unpin holds from then on. This is the
            behaviour on its own, away from the ticket, so alternatives can be
            tried against it.
          </PageSub>

          <VariantHeading>1. What ships today</VariantHeading>
          <VariantNote>
            The cards, the dock, the pin controls, and the Scheduled dates
            accordion are the real components. The side panels are stand-ins,
            since this is about where a section sits rather than what it says.
          </VariantNote>
          <TryList>
            <li>
              Select a stage in the stepper to see which sections it places on
              its own, and the message reporting what moved
            </li>
            <li>
              Open a section from the dock, then pin it — it moves into Details
              and its panel closes
            </li>
            <li>
              Unpin a card and it goes back to its panel, which opens in its
              place. The schedule goes back to the Scheduled dates accordion
              instead
            </li>
              <li>
                Move between stages afterwards: each one lays the tab out for
                itself, so your pin doesn't follow you
              </li>
          </TryList>
          <Screen>
            <SimplifiedChrome tabLabel="User Access Provisioning">
              <TicketPinningMock variant="unpin-only" />
            </SimplifiedChrome>
          </Screen>

          <VariantHeading>2. Hold for all stages, and unpin</VariantHeading>
          <VariantNote>
            The two decisions split into two buttons. Every pinned card offers
            the pin, which fills to say the section is held for every stage and
            empties to hand it back to the stage. Releasing is a different
            question, and only a card the reader put there can be released — so
            a stage's own card can't be unpinned, only stopped from following
            you around. The cards here are stand-ins, since the control is
            what's being compared.
          </VariantNote>
          <TryList>
            <li>
              At Pending approval, Approval requests is the stage's own card:
              one pin, no unpin
            </li>
            <li>
              Fill that pin and move to Scheduled — it comes with you, and now
              it can be unpinned, because at Scheduled it's yours rather than
              the stage's
            </li>
            <li>
              Pin Comments from the dock at one stage: it has both buttons
              straight away, and is gone again at the next stage unless you fill
              its pin
            </li>
          </TryList>
          <Screen>
            <SimplifiedChrome tabLabel="User Access Provisioning">
              <TicketPinningMock variant="hold-and-unpin" />
            </SimplifiedChrome>
          </Screen>

          <VariantHeading>3. One pin, three places</VariantHeading>
          <VariantNote>
            The same three places behind a single button. The icon says where
            the card stands — an outline pin for this stage, a filled one once
            it's held for every stage — and each click takes it one step
            further: here, then everywhere, then gone. Every card carries it, so
            unlike the approach above, a stage's own card can be sent away too.
          </VariantNote>
          <TryList>
            <li>
              Click a stage's card once to hold it for every stage, and again to
              send it away
            </li>
            <li>
              Send a stage's own card away, then move stages and back — the
              stage still offers it, because the answer was for that stage only
            </li>
            <li>
              Two clicks to remove anything is the cost here; the reward is one
              button on every card, whatever put it there
            </li>
          </TryList>
          <Screen>
            <SimplifiedChrome tabLabel="User Access Provisioning">
              <TicketPinningMock variant="cycle" />
            </SimplifiedChrome>
          </Screen>
        </Inner>
      </Page>
    </ThemeProvider>
  );
}
