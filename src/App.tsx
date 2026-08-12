import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { ThemeProvider } from "@zendeskgarden/react-theming";
import GlobalNav from "./components/GlobalNav";
import GlobalNavV1 from "./components/v1-snapshot/GlobalNav";
import GlobalNavV2 from "./components/v2-snapshot/GlobalNav";
import GlobalNavV3 from "./components/v3-snapshot/GlobalNav";
import GlobalNavV4 from "./components/v4-snapshot/GlobalNav";
import GlobalNavV5 from "./components/v5-snapshot/GlobalNav";
import GlobalNavV6 from "./components/v6-snapshot/GlobalNav";
import GlobalNavV7 from "./components/v7-snapshot/GlobalNav";
import GlobalNavV8 from "./components/v8-snapshot/GlobalNav";
import MainContent from "./components/MainContent";
import MainContentV1 from "./components/v1-snapshot/MainContent";
import MainContentV2 from "./components/v2-snapshot/MainContent";
import MainContentV3 from "./components/v3-snapshot/MainContent";
import MainContentV4 from "./components/v4-snapshot/MainContent";
import MainContentV5 from "./components/v5-snapshot/MainContent";
import MainContentV6 from "./components/v6-snapshot/MainContent";
import MainContentV7 from "./components/v7-snapshot/MainContent";
import MainContentV8 from "./components/v8-snapshot/MainContent";
import VersionShowcase from "./components/VersionShowcase";
import VersionIndicator, {
  VersionButton,
  type ChannelSwitch,
} from "./components/VersionIndicator";
import AdminCenter from "./pages/AdminCenter";
import AdminCenterV2 from "./pages/v2-snapshot/AdminCenter";
import AdminCenterV3 from "./pages/v3-snapshot/AdminCenter";
import AdminCenterV4 from "./pages/v4-snapshot/AdminCenter";
import AdminCenterV5 from "./pages/v5-snapshot/AdminCenter";
import AdminCenterV6 from "./pages/v6-snapshot/AdminCenter";
import AdminCenterV7 from "./pages/v7-snapshot/AdminCenter";
import AdminCenterV8 from "./pages/v8-snapshot/AdminCenter";
import StatusStepperLab from "./pages/StatusStepperLab";
import ScheduleTileLab from "./pages/ScheduleTileLab";
import ScheduleSelectLab from "./pages/ScheduleSelectLab";
import AdminIconLab from "./pages/AdminIconLab";
import PolicyUploadErrorLab from "./pages/PolicyUploadErrorLab";
import ChangeIconLab from "./pages/ChangeIconLab";
import ChangeIconLabV2 from "./pages/ChangeIconLabV2";
import ComponentShowcaseLab from "./pages/ComponentShowcaseLab";
import PanelOverPageLab from "./pages/PanelOverPageLab";
import PinningLab from "./pages/PinningLab";
import ChangeRequestsEmptyLab from "./pages/ChangeRequestsEmptyLab";
import TaskVisionLab from "./pages/TaskVisionLab";
import PlaybookChooserLab from "./pages/PlaybookChooserLab";
import ApproverEditingLab from "./pages/ApproverEditingLab";
import ImplementationModeLab from "./pages/ImplementationModeLab";
import ImplementationTasksLab from "./pages/ImplementationTasksLab";
import {
  getLatestVersion,
  getVersion,
  getVersionLabel,
} from "./versions";
import StatusRiskExplore from "./pages/StatusRiskExplore";
import PlaybooksFinal from "./pages/PlaybooksFinal";
import { VisionModeProvider } from "./components/VisionModeContext";
import { EapModeProvider } from "./components/EapModeContext";

// The nav shell is part of each release's design, so every frozen version keeps
// its own copy. Without this, later nav work would retroactively change how the
// older versions look.
const SNAPSHOT_NAVS: Record<string, typeof GlobalNav> = {
  v1: GlobalNavV1,
  v2: GlobalNavV2,
  v3: GlobalNavV3,
  v4: GlobalNavV4,
  v5: GlobalNavV5,
  v6: GlobalNavV6,
  v7: GlobalNavV7,
  v8: GlobalNavV8,
};

const SNAPSHOT_CONTENTS: Record<string, typeof MainContent> = {
  v1: MainContentV1,
  v2: MainContentV2,
  v3: MainContentV3,
  v4: MainContentV4,
  v5: MainContentV5,
  v6: MainContentV6,
  v7: MainContentV7,
  v8: MainContentV8,
};

// V1 shipped without an admin experience, so it has no entry here.
const SNAPSHOT_ADMINS: Record<string, typeof AdminCenter> = {
  v2: AdminCenterV2,
  v3: AdminCenterV3,
  v4: AdminCenterV4,
  v5: AdminCenterV5,
  v6: AdminCenterV6,
  v7: AdminCenterV7,
  v8: AdminCenterV8,
};

function AppVersion({
  isVision = false,
  isEap = false,
  versionId,
  view = "support",
}: {
  isVision?: boolean;
  isEap?: boolean;
  versionId: string;
  view?: "support" | "admin";
}) {
  const version = getVersion(versionId);
  const [isVersionModalOpen, setIsVersionModalOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  if (!version) {
    return <Navigate to="/" replace />;
  }

  const handleProductSwitch = (product: string) => {
    const versionMatch = location.pathname.match(/\/(v\d+)/);
    const versionPrefix = isVision
      ? "vision"
      : isEap
        ? "eap"
        : versionMatch
          ? versionMatch[1]
          : "latest";

    if (product === "admin-center") {
      navigate(`/${versionPrefix}/admin`);
    } else if (product === "support") {
      navigate(`/${versionPrefix}`);
    }
  };

  // Use snapshots for older versions
  const AdminComponent = SNAPSHOT_ADMINS[versionId] ?? AdminCenter;
  const ContentComponent = SNAPSHOT_CONTENTS[versionId] ?? MainContent;
  const NavComponent = SNAPSHOT_NAVS[versionId] ?? GlobalNav;

  const versionButtonComponent = (
    <VersionButton
      version={version}
      isVision={isVision}
      isEap={isEap}
      onOpenModal={() => setIsVersionModalOpen(true)}
    />
  );

  // The modal offers the latest release's other channel. Everything else —
  // Vision and the frozen releases — is reached from the showcase.
  const latestVersion = getLatestVersion();
  const isGaChannel = !isVision && !isEap && version.id === latestVersion.id;
  // The live channels keep the admin sub-path so the switch lands on the same
  // page — the nav holds its selected item across the change and would
  // otherwise render a section the bare /admin route can't resolve. A frozen
  // release has its own admin pages, so it opens at the top of its own.
  const adminSubPath =
    view === "admin" ? (location.pathname.split("/admin")[1] ?? "") : "";
  const liveChannelPath = (prefix: string) =>
    view === "admin" ? `${prefix}/admin${adminSubPath}` : prefix;

  // Only the two live channels are each other's counterpart. A frozen release
  // has no EAP of its own, and Vision isn't a channel of the latest release.
  const channelSwitch: ChannelSwitch | undefined = isEap
    ? {
        label: getVersionLabel(latestVersion),
        path: liveChannelPath(`/${latestVersion.id}`),
      }
    : isGaChannel
      ? {
          label: getVersionLabel(latestVersion, true),
          path: liveChannelPath("/eap"),
        }
      : undefined;

  return (
    <VisionModeProvider enabled={isVision}>
      <EapModeProvider enabled={isEap}>
        {view === "admin" ? (
          <AdminComponent
            versionButton={versionButtonComponent}
            onProductSwitch={handleProductSwitch}
          />
        ) : (
          <NavComponent
            versionButton={versionButtonComponent}
            onProductSwitch={handleProductSwitch}
          >
            <ContentComponent />
          </NavComponent>
        )}
        {isVersionModalOpen && (
          <VersionIndicator
            version={version}
            isVision={isVision}
            isEap={isEap}
            channelSwitch={channelSwitch}
            onClose={() => setIsVersionModalOpen(false)}
          />
        )}
      </EapModeProvider>
    </VisionModeProvider>
  );
}

function App() {
  const latestVersion = getLatestVersion();
  const basename = import.meta.env.BASE_URL;

  return (
    <ThemeProvider>
      <BrowserRouter basename={basename}>
        <Routes>
          <Route path="/" element={<VersionShowcase />} />
          <Route
            path="/latest"
            element={<Navigate to={`/${latestVersion.id}`} replace />}
          />
          <Route
            path="/v1"
            element={<AppVersion versionId="v1" view="support" />}
          />
          <Route
            path="/v2"
            element={<AppVersion versionId="v2" view="support" />}
          />
          <Route
            path="/v2/admin"
            element={<AppVersion versionId="v2" view="admin" />}
          />
          <Route
            path="/v3"
            element={<AppVersion versionId="v3" view="support" />}
          />
          <Route
            path="/v3/admin/*"
            element={<AppVersion versionId="v3" view="admin" />}
          />
          <Route
            path="/v4"
            element={<AppVersion versionId="v4" view="support" />}
          />
          <Route
            path="/v4/admin/*"
            element={<AppVersion versionId="v4" view="admin" />}
          />
          <Route
            path="/v5"
            element={<AppVersion versionId="v5" view="support" />}
          />
          <Route
            path="/v5/admin/*"
            element={<AppVersion versionId="v5" view="admin" />}
          />
          <Route
            path="/v6"
            element={<AppVersion versionId="v6" view="support" />}
          />
          <Route
            path="/v6/admin/*"
            element={<AppVersion versionId="v6" view="admin" />}
          />
          <Route
            path="/v7"
            element={<AppVersion versionId="v7" view="support" />}
          />
          <Route
            path="/v7/admin/*"
            element={<AppVersion versionId="v7" view="admin" />}
          />
          <Route
            path="/v8"
            element={<AppVersion versionId="v8" view="support" />}
          />
          <Route
            path="/v8/admin/*"
            element={<AppVersion versionId="v8" view="admin" />}
          />
          <Route
            path="/v9"
            element={<AppVersion versionId="v9" view="support" />}
          />
          <Route
            path="/v9/admin/*"
            element={<AppVersion versionId="v9" view="admin" />}
          />
          <Route
            path="/vision"
            element={
              <AppVersion
                isVision
                versionId={latestVersion.id}
                view="support"
              />
            }
          />
          <Route
            path="/vision/admin/*"
            element={
              <AppVersion
                isVision
                versionId={latestVersion.id}
                view="admin"
              />
            }
          />
          <Route
            path="/eap"
            element={
              <AppVersion isEap versionId={latestVersion.id} view="support" />
            }
          />
          <Route
            path="/eap/admin/*"
            element={
              <AppVersion isEap versionId={latestVersion.id} view="admin" />
            }
          />
          <Route
            path="/admin/*"
            element={<AppVersion versionId={latestVersion.id} view="admin" />}
          />
          <Route path="/explore/status-risk" element={<StatusRiskExplore />} />
          <Route path="/explore/playbooks" element={<PlaybooksFinal />} />
          {/* Standalone design-exploration lab (not linked in the prototype) */}
          <Route path="/lab/status-stepper" element={<StatusStepperLab />} />
          <Route path="/lab/schedule-tile" element={<ScheduleTileLab />} />
          <Route path="/lab/schedule-select" element={<ScheduleSelectLab />} />
          <Route path="/lab/admin-icon" element={<AdminIconLab />} />
          <Route
            path="/lab/policy-upload-error"
            element={<PolicyUploadErrorLab />}
          />
          <Route path="/lab/change-icon" element={<ChangeIconLab />} />
          <Route path="/lab/change-icon-v2" element={<ChangeIconLabV2 />} />
          <Route path="/lab/components" element={<ComponentShowcaseLab />} />
          <Route path="/lab/panel-over-page" element={<PanelOverPageLab />} />
          <Route path="/lab/pinning" element={<PinningLab />} />
          <Route
            path="/lab/change-requests-empty"
            element={<ChangeRequestsEmptyLab />}
          />
          <Route path="/lab/task-vision" element={<TaskVisionLab />} />
          <Route path="/lab/playbook-chooser" element={<PlaybookChooserLab />} />
          <Route path="/lab/approver-editing" element={<ApproverEditingLab />} />
          <Route path="/lab/implementation-mode" element={<ImplementationModeLab />} />
          <Route
            path="/lab/implementation-tasks"
            element={<ImplementationTasksLab />}
          />
          {/* Add more version routes as needed */}
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
