import type { ComponentProps } from "react";
import styled from "styled-components";
import { GlobalAlert, ThemeProvider } from "@zendesk-ui/react-components";
import {
  HashRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";

import GlobalNav from "./components/GlobalNav";
import MainContent from "./components/MainContent";
import AdminNav from "./components/admin/AdminNav";
import ChangeManagementOverview from "./components/admin/ChangeManagementOverview";
import ChangeManagementWorkspace from "./components/admin/ChangeManagementWorkspace";
import ChangeManagementDraft from "./components/admin/ChangeManagementDraft";
import ChangeManagementTemplates from "./components/admin/ChangeManagementTemplates";
import ChangeManagementTemplateDetail from "./components/admin/ChangeManagementTemplateDetail";
import PolicyDocumentView from "./components/admin/PolicyDocumentView";

const CustomerContent = styled.div`
  min-width: 0;
  min-height: 0;
  height: 100%;
`;

const CustomerFrame = styled.div`
  display: flex;
  flex-direction: column;
  height: 100vh;
  min-height: 0;
`;

const CustomerProductArea = styled.div`
  flex: 1;
  min-height: 0;
  overflow: hidden;

  > * {
    height: 100% !important;
  }
`;

function CustomerNotice() {
  return (
    <GlobalAlert type="info">
      <GlobalAlert.Content>
        <GlobalAlert.Title>Customer research prototype</GlobalAlert.Title>
        <span>
          This preview uses fictional sample data and doesn’t represent a
          released Zendesk feature. Information entered here stays in this
          browser.
        </span>
      </GlobalAlert.Content>
    </GlobalAlert>
  );
}

function CustomerMainContent(props: ComponentProps<typeof MainContent>) {
  return (
    <CustomerContent>
      <MainContent {...props} />
    </CustomerContent>
  );
}

function CustomerSupportView() {
  const navigate = useNavigate();

  return (
    <GlobalNav
      isCustomerDemo
      onProductSwitch={(product) => {
        if (product === "admin-center") navigate("/admin");
      }}
    >
      <CustomerMainContent />
    </GlobalNav>
  );
}

function CustomerAdminContent() {
  const location = useLocation();
  let content;

  if (location.pathname.includes("/change-process/draft")) {
    content = <ChangeManagementDraft />;
  } else if (location.pathname.includes("/change-process/document")) {
    const documentMatch = location.pathname.match(
      /\/change-process\/document\/([^/]+)/,
    );
    content = (
      <PolicyDocumentView
        versionId={
          documentMatch ? decodeURIComponent(documentMatch[1]) : undefined
        }
      />
    );
  } else if (location.pathname.includes("/change-process/templates/")) {
    content = <ChangeManagementTemplateDetail />;
  } else if (location.pathname.includes("/change-process/templates")) {
    content = <ChangeManagementTemplates />;
  } else if (location.pathname.includes("/change-process")) {
    content = <ChangeManagementWorkspace />;
  } else {
    content = <ChangeManagementOverview />;
  }

  return (
    <CustomerContent>
      {content}
    </CustomerContent>
  );
}

function CustomerAdminView() {
  const navigate = useNavigate();

  return (
    <AdminNav
      isCustomerDemo
      onProductSwitch={(product) => {
        if (product === "support") navigate("/support");
      }}
    >
      <CustomerAdminContent />
    </AdminNav>
  );
}

function CustomerRoutes() {
  return (
    <Routes>
      <Route path="/support" element={<CustomerSupportView />} />
      <Route path="/admin/*" element={<CustomerAdminView />} />
      <Route path="*" element={<Navigate to="/support" replace />} />
    </Routes>
  );
}

export default function CustomerApp() {
  return (
    <ThemeProvider>
      <HashRouter>
        <CustomerFrame>
          <CustomerNotice />
          <CustomerProductArea>
            <CustomerRoutes />
          </CustomerProductArea>
        </CustomerFrame>
      </HashRouter>
    </ThemeProvider>
  );
}
