import { Fragment, useEffect, useRef, useState } from "react";
import styled from "styled-components";
import {
  ThemeProvider,
  Button,
  Anchor,
  IconButton,
  Table,
  Input,
  Field as FormsField,
  Tag,
  Combobox,
  ComboboxField,
  Option,
  XXL,
  MD,
  PALETTE,
  getColor,
  DEFAULT_THEME,
  Drawer,
  OffsetPagination,
  focusStyles,
} from "@zendesk-ui/react-components";
import ChangeRequestCreationModal from "./ticket/ChangeRequestCreationModal";
import ChangeRequestCalendarView from "./ChangeRequestCalendarView";
import ChangeRequestsEmptyState from "./ChangeRequestsEmptyState";
import { FitTagContainer } from "./FitTagContainer";
import { getStageTagStyle } from "./stageColors";
import RiskPill from "./RiskPill";
import ChangeTypeLabel from "./ChangeTypeLabel";
import { useVisionMode } from "./VisionModeContext";
// No Flora 20px equivalent yet — Garden fallback (per flora-check).
import SearchIcon from "@zendeskgarden/svg-icons/src/16/search-stroke.svg?react";
import ChevronLeftIcon from "@zendeskgarden/svg-icons/src/12/chevron-left-stroke.svg?react";
import FilterIcon from "@zendeskgarden/svg-icons/src/16/adjust-stroke.svg?react";

// Flora: forms label + combobox field/label are compound subcomponents.
const FormsLabel = FormsField.Label;
const Field = ComboboxField;
const Label = ComboboxField.Label;

const Container = styled.div`
  display: flex;
  height: 100%;
  background: ${(p) =>
    getColor({ theme: p.theme, variable: "background.subtle" })};
`;

const Sidebar = styled.aside`
  width: 331px;
  background: ${PALETTE.white};
  border-right: 1px solid
    ${(p) => getColor({ theme: p.theme, variable: "border.default" })};
  overflow-y: auto;
  padding: 7px 0 0;
`;

const SidebarInner = styled.div`
  padding: 13px 0 0;
`;

const SidebarHeader = styled.div`
  padding: ${(p) => p.theme.space.md} 0 ${(p) => p.theme.space.xs};
  margin: 0 ${(p) => p.theme.space.base * 4}px;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  border-bottom: 1px solid
    ${(p) => getColor({ theme: p.theme, variable: "border.default" })};
`;

const SidebarTitle = styled(MD)`
  color: ${(p) => getColor({ theme: p.theme, variable: "foreground.default" })};
  margin: 0 ${(p) => p.theme.space.base * 4}px;
  font-weight: 600;
  font-size: 14px;
`;

const SidebarButtonContainer = styled.div`
  margin: 0;
  padding: 0;
`;

const SidebarNav = styled.nav`
  padding: 0;
`;

const ViewsList = styled.ul`
  list-style: none;
  margin: 0;
  padding: ${(p) => p.theme.space.base * 4}px;
`;

const ViewItem = styled.li.withConfig({
  shouldForwardProp: (prop) => prop !== "isActive",
})<{ isActive?: boolean }>`
  margin: 0;
  padding: 0;
  background: ${(p) =>
    p.isActive
      ? getColor({
          theme: p.theme,
          hue: "blue",
          shade: 600,
          transparency: p.theme.opacity[200],
        })
      : PALETTE.white};
  border-radius: ${(p) => p.theme.borderRadii.md};
  transition: box-shadow 0.1s ease-in-out;
  list-style: none;

  &:hover {
    background: ${(p) =>
      p.isActive
        ? getColor({
            theme: p.theme,
            hue: "blue",
            shade: 600,
            transparency: p.theme.opacity[200],
          })
        : getColor({
            theme: p.theme,
            hue: "blue",
            shade: 600,
            transparency: p.theme.opacity[100],
          })};
  }
`;

const ViewLink = styled(Anchor).withConfig({
  shouldForwardProp: (prop) => prop !== "isActive",
})<{ isActive?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${(p) => p.theme.space.sm};
  padding: ${(p) => p.theme.space.xs} ${(p) => p.theme.space.base * 4}px;
  color: ${(p) => getColor({ theme: p.theme, variable: "foreground.default" })};
  text-decoration: none;
  cursor: pointer;
  font-size: 14px;
  line-height: 18px;
  font-weight: ${(p) => (p.isActive ? 600 : 400)};

  &:hover {
    text-decoration: none;
    color: ${(p) =>
      getColor({ theme: p.theme, variable: "foreground.default" })};
  }
`;

// Right-aligned total count shown after each view label (mirrors the sidebar
// count pattern in the service catalog design).
const ViewCount = styled.span`
  flex-shrink: 0;
  text-align: right;
  color: ${(p) => getColor({ theme: p.theme, variable: "foreground.subtle" })};
  font-variant-numeric: tabular-nums;
`;

const MainArea = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: auto;
  padding: ${(p) => p.theme.space.xl} 30px;
  background: ${PALETTE.white};
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: ${(p) => p.theme.space.md};
`;

const HeaderLeft = styled.div`
  flex: 1;
`;

const HeaderRight = styled.div`
  display: flex;
  gap: ${(p) => p.theme.space.xs};
`;

const SearchSection = styled.div`
  margin-bottom: ${(p) => p.theme.space.sm};
`;

const SearchRow = styled.div`
  display: flex;
  gap: ${(p) => p.theme.space.sm};
  align-items: center;
`;

const SearchInputWrapper = styled.div`
  position: relative;
  flex: 1;
  max-width: 400px;
`;

const SearchIconWrapper = styled.div`
  position: absolute;
  left: ${(p) => p.theme.space.sm};
  top: 50%;
  transform: translateY(-50%);
  color: ${PALETTE.grey[600]};
  display: flex;
  align-items: center;
  pointer-events: none;
`;

const StyledSearchInput = styled(Input)`
  padding-left: ${(p) => p.theme.space.base * 9}px;
`;

const StyledHeaderCell = styled(Table.HeaderCell)`
  th {
    padding-left: 0;
    padding-right: 0;
  }
`;

const StyledTableHead = styled(Table.Head)`
  && {
    background: ${PALETTE.white} !important;
  }

  && tr {
    background: ${PALETTE.white} !important;
    position: sticky;
    top: 0;
    z-index: 10;
    box-shadow: 0 -40px 0 0 ${PALETTE.white};
  }

  && th {
    background: ${PALETTE.white} !important;
  }
`;

const FilterTagsSection = styled.div`
  margin-top: ${(p) => p.theme.space.sm};
  margin-bottom: ${(p) => p.theme.space.sm};
  display: flex;
  gap: ${(p) => p.theme.space.xs};
  flex-wrap: wrap;
  align-items: center;
`;

const FilterTag = styled(Tag)`
  max-width: none !important;

  & > span {
    max-width: none !important;
    overflow: visible !important;
    text-overflow: clip !important;
    white-space: nowrap !important;
  }
`;

const FilterLabel = styled.span`
  font-weight: 600;
  margin-right: ${(p) => p.theme.space.xxs};
`;

const ResultsCount = styled(MD)`
  margin-top: ${(p) => p.theme.space.base * 4}px;
  margin-bottom: ${(p) => p.theme.space.base * 4}px;
  color: ${PALETTE.grey[700]};
`;

const TableRegion = styled.div`
  outline: none;
  ${({ theme }) => focusStyles({ theme })};
`;

const PaginationWrap = styled.div`
  display: flex;
  justify-content: center;
  margin: ${(p) => p.theme.space.lg} 0 ${(p) => p.theme.space.xl};
`;

const FilterGroupLabel = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: ${PALETTE.grey[800]};
  margin-bottom: ${(p) => p.theme.space.xs};
`;

const ViewDivider = styled.li`
  list-style: none;
  height: 1px;
  margin: ${(p) => p.theme.space.xs} 0;
  background: ${(p) =>
    getColor({ theme: p.theme, variable: "border.default" })};
`;

// Mocked option lists + derivations for filters without a backing field yet.
const REQUESTOR_OPTIONS = [
  "Alex Smith",
  "Jordan Lee",
  "Sam Taylor",
  "Morgan Diaz",
  "Priya Patel",
];
const TEMPLATE_OPTIONS = [
  "Standard change",
  "Normal change",
  "Emergency change",
  "Security patch",
  "Infrastructure upgrade",
];

// Deterministically derive a requestor / template from the change id so filtering is stable.
const idHash = (id: string) =>
  id.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
const getRequestor = (id: string) =>
  REQUESTOR_OPTIONS[idHash(id) % REQUESTOR_OPTIONS.length];
const getTemplate = (id: string) =>
  TEMPLATE_OPTIONS[idHash(id) % TEMPLATE_OPTIONS.length];

const PAGE_SIZE = 25;

interface ChangeRequest {
  id: string;
  subject: string;
  type: string;
  status: string;
  risk: number;
  scheduled: string;
  scheduledEnd?: string;
  owner: string;
}

const MOCK_DATA: ChangeRequest[] = [
  {
    id: "CHG-1270",
    subject: "VPN gateway firmware update",
    type: "Standard",
    status: "Draft",
    risk: 20,
    scheduled: "2026-07-30 02:00 UTC",
    owner: "Alex Smith",
  },
  {
    id: "CHG-1234",
    subject: "Auth Service Upgrade - Q2 2026",
    type: "Standard",
    status: "Pending approval",
    risk: 35,
    scheduled: "2026-05-15 02:00 UTC",
    owner: "Alex Smith",
  },
  {
    id: "CHG-1235",
    subject: "Database Migration - Prod",
    type: "Normal",
    status: "Scheduled",
    risk: 75,
    scheduled: "2026-05-20 01:00 UTC",
    scheduledEnd: "2026-05-22 23:00 UTC",
    owner: "Jordan Lee",
  },
  {
    id: "CHG-1236",
    subject: "SSL Certificate Renewal",
    type: "Standard",
    status: "Implemented",
    risk: 15,
    scheduled: "2026-05-14 03:00 UTC",
    owner: "Sam Taylor",
  },
  {
    id: "CHG-1237",
    subject: "Load Balancer Configuration Update",
    type: "Normal",
    status: "Pending approval",
    risk: 45,
    scheduled: "2026-05-22 02:30 UTC",
    owner: "Riley Green",
  },
  {
    id: "CHG-1238",
    subject: "API Gateway Patch",
    type: "Standard",
    status: "Closed",
    risk: 25,
    scheduled: "2026-05-10 01:00 UTC",
    owner: "Casey Brown",
  },
  {
    id: "CHG-1239",
    subject: "Redis Cache Cluster Expansion",
    type: "Normal",
    status: "Pending approval",
    risk: 55,
    scheduled: "2026-05-18 04:00 UTC",
    owner: "Morgan Chen",
  },
  {
    id: "CHG-1240",
    subject: "CDN Configuration Update - APAC Region",
    type: "Standard",
    status: "Scheduled",
    risk: 30,
    scheduled: "2026-05-21 00:00 UTC",
    owner: "Taylor Kim",
  },
  {
    id: "CHG-1241",
    subject: "Security Patch - Web Application Firewall",
    type: "Emergency",
    status: "Implemented",
    risk: 85,
    scheduled: "2026-05-14 06:00 UTC",
    owner: "Alex Smith",
  },
  {
    id: "CHG-1242",
    subject: "Kubernetes Cluster Upgrade to v1.28",
    type: "Normal",
    status: "Pending approval",
    risk: 70,
    scheduled: "2026-05-25 03:00 UTC",
    owner: "Jordan Lee",
  },
  {
    id: "CHG-1243",
    subject: "Email Service Provider Migration",
    type: "Standard",
    status: "Closed",
    risk: 40,
    scheduled: "2026-05-08 02:00 UTC",
    owner: "Casey Brown",
  },
  {
    id: "CHG-1244",
    subject: "Network Firewall Rule Update",
    type: "Normal",
    status: "Pending approval",
    risk: 20,
    scheduled: "2026-05-16 01:30 UTC",
    owner: "Sam Taylor",
  },
  {
    id: "CHG-1245",
    subject: "Monitoring System Enhancement - Grafana Dashboards",
    type: "Standard",
    status: "Scheduled",
    risk: 10,
    scheduled: "2026-05-19 05:00 UTC",
    owner: "Riley Green",
  },
  {
    id: "CHG-1246",
    subject: "Payment Gateway Integration - Stripe API v2",
    type: "Normal",
    status: "Implemented",
    risk: 60,
    scheduled: "2026-05-14 07:00 UTC",
    owner: "Morgan Chen",
  },
  {
    id: "CHG-1247",
    subject: "Backup System Verification and Testing",
    type: "Standard",
    status: "Pending approval",
    risk: 15,
    scheduled: "2026-05-23 04:00 UTC",
    owner: "Taylor Kim",
  },
  {
    id: "CHG-1248",
    subject: "DNS Records Update - New Subdomain",
    type: "Normal",
    status: "Closed",
    risk: 5,
    scheduled: "2026-05-09 01:00 UTC",
    owner: "Alex Smith",
  },
  {
    id: "CHG-1249",
    subject: "Application Performance Optimization - Backend Services",
    type: "Standard",
    status: "Pending approval",
    risk: 35,
    scheduled: "2026-05-17 03:00 UTC",
    owner: "Jordan Lee",
  },
  {
    id: "CHG-1250",
    subject: "Data Retention Policy Implementation",
    type: "Normal",
    status: "Scheduled",
    risk: 50,
    scheduled: "2026-05-24 02:00 UTC",
    scheduledEnd: "2026-05-26 18:00 UTC",
    owner: "Casey Brown",
  },
  {
    id: "CHG-1251",
    subject: "Log Aggregation Service Deployment",
    type: "Standard",
    status: "Implemented",
    risk: 25,
    scheduled: "2026-05-14 08:00 UTC",
    owner: "Sam Taylor",
  },
  {
    id: "CHG-1252",
    subject: "Minor Config Update - App Settings",
    type: "Normal",
    status: "Scheduled",
    risk: 10,
    scheduled: "2026-05-15 14:00 UTC",
    owner: "Alex Smith",
  },
  {
    id: "CHG-1253",
    subject: "Documentation Update - API Endpoints",
    type: "Normal",
    status: "Scheduled",
    risk: 5,
    scheduled: "2026-05-29 10:00 UTC",
    owner: "Casey Brown",
  },
  {
    id: "CHG-1254",
    subject: "Frontend Framework Upgrade - React 19",
    type: "Normal",
    status: "Pending approval",
    risk: 65,
    scheduled: "2026-06-02 08:00 UTC",
    owner: "Jordan Lee",
  },
  {
    id: "CHG-1255",
    subject: "API Rate Limiting Implementation",
    type: "Standard",
    status: "Scheduled",
    risk: 35,
    scheduled: "2026-06-05 03:00 UTC",
    owner: "Sam Taylor",
  },
  {
    id: "CHG-1256",
    subject: "Mobile App Push Notification Service",
    type: "Standard",
    status: "Pending approval",
    risk: 40,
    scheduled: "2026-06-10 06:00 UTC",
    owner: "Riley Green",
  },
  {
    id: "CHG-1257",
    subject: "Database Index Optimization",
    type: "Normal",
    status: "Scheduled",
    risk: 15,
    scheduled: "2026-06-12 02:00 UTC",
    owner: "Alex Smith",
  },
  {
    id: "CHG-1258",
    subject: "Critical Security Patch - Authentication",
    type: "Emergency",
    status: "Implemented",
    risk: 90,
    scheduled: "2026-06-15 01:00 UTC",
    owner: "Morgan Chen",
  },
  {
    id: "CHG-1259",
    subject: "Cloud Infrastructure Migration - Phase 2",
    type: "Normal",
    status: "Pending approval",
    risk: 80,
    scheduled: "2026-06-18 00:00 UTC",
    scheduledEnd: "2026-06-21 23:00 UTC",
    owner: "Taylor Kim",
  },
  {
    id: "CHG-1260",
    subject: "Monitoring Dashboard Updates",
    type: "Normal",
    status: "Closed",
    risk: 10,
    scheduled: "2026-06-20 04:00 UTC",
    owner: "Casey Brown",
  },
  {
    id: "CHG-1261",
    subject: "Search Service Elasticsearch Upgrade",
    type: "Standard",
    status: "Scheduled",
    risk: 45,
    scheduled: "2026-06-25 05:00 UTC",
    scheduledEnd: "2026-06-26 18:00 UTC",
    owner: "Jordan Lee",
  },
  {
    id: "CHG-1273",
    subject: "Customer Data Export Pipeline",
    type: "Normal",
    status: "Scheduled",
    risk: 60,
    scheduled: "2026-06-30 08:00 UTC",
    owner: "Morgan Chen",
  },
  {
    id: "CHG-1271",
    subject: "Network Routing Table Update",
    type: "Normal",
    status: "Scheduled",
    risk: 60,
    scheduled: "2026-06-24 09:00 UTC",
    owner: "Morgan Chen",
  },
  {
    id: "CHG-1272",
    subject: "Load Balancer Config Rollout",
    type: "Normal",
    status: "Pending approval",
    risk: 65,
    scheduled: "2026-07-02 10:00 UTC",
    owner: "Riley Green",
  },
  {
    id: "CHG-1262",
    subject: "User Profile Service Refactoring",
    type: "Normal",
    status: "Pending approval",
    risk: 55,
    scheduled: "2026-07-02 03:00 UTC",
    owner: "Sam Taylor",
  },
  {
    id: "CHG-1263",
    subject: "Content Delivery Network Configuration",
    type: "Standard",
    status: "Pending approval",
    risk: 30,
    scheduled: "2026-07-05 02:00 UTC",
    owner: "Riley Green",
  },
  {
    id: "CHG-1264",
    subject: "Analytics Pipeline Enhancement",
    type: "Standard",
    status: "Scheduled",
    risk: 35,
    scheduled: "2026-07-08 07:00 UTC",
    owner: "Alex Smith",
  },
  {
    id: "CHG-1265",
    subject: "Quarterly Security Audit Remediation",
    type: "Normal",
    status: "Implemented",
    risk: 70,
    scheduled: "2026-07-12 01:00 UTC",
    owner: "Morgan Chen",
  },
  {
    id: "CHG-1266",
    subject: "Email Template System Update",
    type: "Normal",
    status: "Pending approval",
    risk: 12,
    scheduled: "2026-07-15 04:00 UTC",
    owner: "Taylor Kim",
  },
  {
    id: "CHG-1267",
    subject: "Payment Gateway Integration - Stripe",
    type: "Standard",
    status: "Scheduled",
    risk: 50,
    scheduled: "2026-07-20 06:00 UTC",
    owner: "Casey Brown",
  },
  {
    id: "CHG-1268",
    subject: "Backup System Validation Test",
    type: "Normal",
    status: "Closed",
    risk: 8,
    scheduled: "2026-07-22 03:00 UTC",
    owner: "Jordan Lee",
  },
  {
    id: "CHG-1269",
    subject: "API Gateway Load Balancer Update",
    type: "Normal",
    status: "Pending approval",
    risk: 75,
    scheduled: "2026-07-28 02:00 UTC",
    owner: "Sam Taylor",
  },
  // Jul 10 2026 — overflow demo (10+ changes on the same day)
  {
    id: "CHG-1280",
    subject: "DB Schema Migration - Users Table",
    type: "Normal",
    status: "Scheduled",
    risk: 60,
    scheduled: "2026-07-10 01:00 UTC",
    owner: "Jordan Lee",
  },
  {
    id: "CHG-1281",
    subject: "TLS Certificate Rotation",
    type: "Standard",
    status: "Scheduled",
    risk: 25,
    scheduled: "2026-07-10 02:00 UTC",
    owner: "Sam Taylor",
  },
  {
    id: "CHG-1282",
    subject: "Nginx Config Reload",
    type: "Standard",
    status: "Pending approval",
    risk: 15,
    scheduled: "2026-07-10 03:00 UTC",
    owner: "Riley Green",
  },
  {
    id: "CHG-1283",
    subject: "Redis Cluster Failover Test",
    type: "Normal",
    status: "Scheduled",
    risk: 45,
    scheduled: "2026-07-10 04:00 UTC",
    owner: "Morgan Chen",
  },
  {
    id: "CHG-1284",
    subject: "Emergency OS Patch - CVE-2026-1234",
    type: "Emergency",
    status: "Scheduled",
    risk: 90,
    scheduled: "2026-07-10 05:00 UTC",
    owner: "Alex Smith",
  },
  {
    id: "CHG-1285",
    subject: "Kubernetes Node Pool Resize",
    type: "Normal",
    status: "Pending approval",
    risk: 55,
    scheduled: "2026-07-10 06:00 UTC",
    owner: "Taylor Kim",
  },
  {
    id: "CHG-1286",
    subject: "CDN Cache Purge - Global",
    type: "Standard",
    status: "Scheduled",
    risk: 10,
    scheduled: "2026-07-10 07:00 UTC",
    owner: "Casey Brown",
  },
  {
    id: "CHG-1287",
    subject: "Kafka Topic Partition Rebalance",
    type: "Normal",
    status: "Pending approval",
    risk: 70,
    scheduled: "2026-07-10 08:00 UTC",
    owner: "Jordan Lee",
  },
  {
    id: "CHG-1288",
    subject: "Secrets Rotation - Prod Vault",
    type: "Standard",
    status: "Scheduled",
    risk: 30,
    scheduled: "2026-07-10 09:00 UTC",
    owner: "Sam Taylor",
  },
  {
    id: "CHG-1289",
    subject: "Elasticsearch Index Rebuild",
    type: "Normal",
    status: "Scheduled",
    risk: 40,
    scheduled: "2026-07-10 10:00 UTC",
    owner: "Riley Green",
  },
  {
    id: "CHG-1290",
    subject: "VPC Peering Route Update",
    type: "Standard",
    status: "Pending approval",
    risk: 50,
    scheduled: "2026-07-10 11:00 UTC",
    owner: "Morgan Chen",
  },
  {
    id: "CHG-1291",
    subject: "Auth Token Expiry Policy Change",
    type: "Normal",
    status: "Scheduled",
    risk: 35,
    scheduled: "2026-07-10 12:00 UTC",
    owner: "Alex Smith",
  },
];

const getRiskLevel = (risk: number) => {
  if (risk >= 70) return { level: "High", hue: "red" as const };
  if (risk >= 40) return { level: "Medium", hue: "yellow" as const };
  return { level: "Low", hue: "kale" as const };
};

interface ChangeRequestsListProps {
  onSelectRequest: (id: string, subject: string, status?: string) => void;
  onCreateRequest?: () => void;
  forceEmpty?: boolean;
  initialData?: ChangeRequest[];
}

export default function ChangeRequestsList(props: ChangeRequestsListProps) {
  return (
    <ThemeProvider>
      <ChangeRequestsListContent {...props} />
    </ThemeProvider>
  );
}

export function ChangeRequestsListContent({
  onSelectRequest,
  onCreateRequest,
  forceEmpty,
  initialData,
}: ChangeRequestsListProps) {
  const isVisionMode = useVisionMode();
  const [searchQuery, setSearchQuery] = useState("");
  // A "?view=calendar" query (e.g. the ticket's "Calendar" button opening in a
  // new tab) lands directly on the Change Calendar view.
  const openToCalendar =
    new URLSearchParams(window.location.search).get("view") === "calendar";
  const [selectedView, setSelectedView] = useState(
    openToCalendar ? "calendar" : "assigned-to-me",
  );
  const [viewType, setViewType] = useState<"list" | "calendar">(
    openToCalendar ? "calendar" : "list",
  );
  const [data] = useState<ChangeRequest[]>(() => {
    if (forceEmpty) return [];
    if (initialData) return initialData;
    if (!isVisionMode) return MOCK_DATA;

    return MOCK_DATA.map((request) =>
      request.id === "CHG-1270"
        ? { ...request, subject: "User Access Provisioning" }
        : request,
    );
  });
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const tableRegionRef = useRef<HTMLDivElement>(null);
  const shouldFocusTableRef = useRef(false);

  // Applied filters (used for filtering data)
  const [appliedTypes, setAppliedTypes] = useState<string[]>([]);
  const [appliedRiskLevels, setAppliedRiskLevels] = useState<string[]>([]);
  const [appliedStatuses, setAppliedStatuses] = useState<string[]>([]);
  const [appliedOwners, setAppliedOwners] = useState<string[]>([]);
  const [appliedRequestors, setAppliedRequestors] = useState<string[]>([]);
  const [appliedTemplates, setAppliedTemplates] = useState<string[]>([]);
  const [appliedTitle, setAppliedTitle] = useState("");
  const [appliedChangeId, setAppliedChangeId] = useState("");
  const [appliedDateStart, setAppliedDateStart] = useState("");
  const [appliedDateEnd, setAppliedDateEnd] = useState("");
  const [appliedEndDateStart, setAppliedEndDateStart] = useState("");
  const [appliedEndDateEnd, setAppliedEndDateEnd] = useState("");

  // Temporary filter state (in the drawer, not yet applied)
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedRiskLevels, setSelectedRiskLevels] = useState<string[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedOwners, setSelectedOwners] = useState<string[]>([]);
  const [selectedRequestors, setSelectedRequestors] = useState<string[]>([]);
  const [selectedTemplates, setSelectedTemplates] = useState<string[]>([]);
  const [titleInput, setTitleInput] = useState("");
  const [changeIdInput, setChangeIdInput] = useState("");
  const [scheduledDateStart, setScheduledDateStart] = useState("");
  const [scheduledDateEnd, setScheduledDateEnd] = useState("");
  const [plannedEndStart, setPlannedEndStart] = useState("");
  const [plannedEndEnd, setPlannedEndEnd] = useState("");
  const [typeInputValue, setTypeInputValue] = useState("");
  const [riskInputValue, setRiskInputValue] = useState("");
  const [statusInputValue, setStatusInputValue] = useState("");
  const [ownerInputValue, setOwnerInputValue] = useState("");
  const [requestorInputValue, setRequestorInputValue] = useState("");
  const [templateInputValue, setTemplateInputValue] = useState("");

  // Mock current user
  const currentUser = "Alex Smith";

  const filteredData = data.filter((item) => {
    // Filter by search query
    const matchesSearch =
      item.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.id.toLowerCase().includes(searchQuery.toLowerCase());

    // Filter by title / change ID (calendar filter drawer)
    const matchesTitle =
      !appliedTitle ||
      item.subject.toLowerCase().includes(appliedTitle.toLowerCase());
    const matchesChangeId =
      !appliedChangeId ||
      item.id.toLowerCase().includes(appliedChangeId.toLowerCase());

    // Filter by type
    const matchesType =
      appliedTypes.length === 0 || appliedTypes.includes(item.type);

    // Filter by risk level
    const riskInfo = getRiskLevel(item.risk);
    const matchesRisk =
      appliedRiskLevels.length === 0 ||
      appliedRiskLevels.includes(riskInfo.level);

    // Filter by status
    const matchesStatus =
      appliedStatuses.length === 0 || appliedStatuses.includes(item.status);

    // Filter by owner / assignee
    const matchesOwner =
      appliedOwners.length === 0 || appliedOwners.includes(item.owner);

    // Filter by requestor / template (derived)
    const matchesRequestor =
      appliedRequestors.length === 0 ||
      appliedRequestors.includes(getRequestor(item.id));
    const matchesTemplate =
      appliedTemplates.length === 0 ||
      appliedTemplates.includes(getTemplate(item.id));

    // Filter by planned start date range (maps to scheduled)
    let matchesScheduledDate = true;
    if (appliedDateStart || appliedDateEnd) {
      const itemDate = new Date(item.scheduled);
      if (appliedDateStart) {
        matchesScheduledDate =
          matchesScheduledDate && itemDate >= new Date(appliedDateStart);
      }
      if (appliedDateEnd) {
        matchesScheduledDate =
          matchesScheduledDate && itemDate <= new Date(appliedDateEnd);
      }
    }

    // Filter by planned end date range (maps to scheduledEnd)
    let matchesEndDate = true;
    if (appliedEndDateStart || appliedEndDateEnd) {
      if (!item.scheduledEnd) {
        matchesEndDate = false;
      } else {
        const endItemDate = new Date(item.scheduledEnd);
        if (appliedEndDateStart) {
          matchesEndDate =
            matchesEndDate && endItemDate >= new Date(appliedEndDateStart);
        }
        if (appliedEndDateEnd) {
          matchesEndDate =
            matchesEndDate && endItemDate <= new Date(appliedEndDateEnd);
        }
      }
    }

    // Filter by selected view
    let matchesView = true;
    if (selectedView === "assigned-to-me") {
      matchesView = item.owner === currentUser;
    } else if (selectedView === "my-requests") {
      matchesView = getRequestor(item.id) === currentUser;
    } else if (selectedView === "pending-approval") {
      matchesView = item.status === "Pending approval";
    } else if (selectedView === "open") {
      matchesView = item.status !== "Closed";
    } else if (selectedView === "scheduled") {
      matchesView = item.status === "Scheduled";
    } else if (selectedView === "in-progress") {
      matchesView = item.status === "Implemented";
    } else if (selectedView === "completed") {
      matchesView = item.status === "Closed";
    }
    // 'all' and 'calendar' views show everything

    return (
      matchesSearch &&
      matchesTitle &&
      matchesChangeId &&
      matchesType &&
      matchesRisk &&
      matchesStatus &&
      matchesOwner &&
      matchesRequestor &&
      matchesTemplate &&
      matchesScheduledDate &&
      matchesEndDate &&
      matchesView
    );
  });

  // Flat sorted list (status is now a column, not a grouping)
  const sortedData = [...filteredData].sort((a, b) => {
    if (!sortColumn) return 0;

    let aValue: string | number = "";
    let bValue: string | number = "";

    switch (sortColumn) {
      case "id":
        aValue = a.id;
        bValue = b.id;
        break;
      case "subject":
        aValue = a.subject;
        bValue = b.subject;
        break;
      case "type":
        aValue = a.type;
        bValue = b.type;
        break;
      case "risk":
        aValue = a.risk;
        bValue = b.risk;
        break;
      case "status":
        aValue = a.status;
        bValue = b.status;
        break;
      case "scheduled":
        aValue = a.scheduled;
        bValue = b.scheduled;
        break;
      case "owner":
        aValue = a.owner;
        bValue = b.owner;
        break;
    }

    if (typeof aValue === "string" && typeof bValue === "string") {
      return sortDirection === "asc"
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    } else {
      return sortDirection === "asc"
        ? (aValue as number) - (bValue as number)
        : (bValue as number) - (aValue as number);
    }
  });

  // Calculate total count for display
  const totalCount = sortedData.length;
  const isInitialEmpty = data.length === 0;
  const shouldPaginate = selectedView === "all" && totalCount > PAGE_SIZE;
  const totalPages = shouldPaginate
    ? Math.ceil(totalCount / PAGE_SIZE)
    : 1;
  const visiblePage = Math.min(currentPage, totalPages);
  const visibleData = shouldPaginate
    ? sortedData.slice(
        (visiblePage - 1) * PAGE_SIZE,
        visiblePage * PAGE_SIZE,
      )
    : sortedData;
  const tableLabel = shouldPaginate
    ? `All changes: page ${visiblePage} of ${totalPages}`
    : "Change requests";

  useEffect(() => {
    setCurrentPage(1);
  }, [
    selectedView,
    searchQuery,
    sortColumn,
    sortDirection,
    appliedTypes,
    appliedRiskLevels,
    appliedStatuses,
    appliedOwners,
    appliedRequestors,
    appliedTemplates,
    appliedTitle,
    appliedChangeId,
    appliedDateStart,
    appliedDateEnd,
    appliedEndDateStart,
    appliedEndDateEnd,
  ]);

  useEffect(() => {
    if (shouldFocusTableRef.current) {
      tableRegionRef.current?.focus();
      shouldFocusTableRef.current = false;
    }
  }, [visiblePage]);

  // Format "2026-05-15 02:00 UTC" → "May 15, 2026, 2:00 AM UTC"
  const formatScheduled = (scheduled: string) => {
    const match = scheduled.match(
      /^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})\s+UTC$/,
    );
    if (!match) return scheduled;
    const [, year, month, day, hourStr, minute] = match;
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const monthName = months[parseInt(month, 10) - 1];
    let hour = parseInt(hourStr, 10);
    const period = hour >= 12 ? "PM" : "AM";
    hour = hour % 12 || 12;
    return `${monthName} ${parseInt(day, 10)}, ${year}, ${hour}:${minute} ${period} UTC`;
  };

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const handlePageChange = (page: number) => {
    shouldFocusTableRef.current = true;
    setCurrentPage(page);
  };

  const views = [
    {
      id: "assigned-to-me",
      label: "Assigned to me",
      count: data.filter((d) => d.owner === currentUser).length,
    },
    {
      id: "my-requests",
      label: "My requests",
      count: data.filter((d) => getRequestor(d.id) === currentUser).length,
    },
    {
      id: "pending-approval",
      label: "Pending approval",
      count: data.filter((d) => d.status === "Pending approval").length,
    },
    {
      id: "scheduled",
      label: "Scheduled",
      count: data.filter((d) => d.status === "Scheduled").length,
    },
    { id: "all", label: "All changes", count: data.length },
    { id: "calendar", label: "Change calendar", count: data.length },
  ];

  return (
    <Container>
      <Sidebar>
        <SidebarInner>
          <SidebarHeader>
            <SidebarTitle>Change requests</SidebarTitle>
            <SidebarButtonContainer>
              <IconButton
                size="small"
                isBasic
                isPill={false}
                aria-label="Hide change requests"
              >
                <ChevronLeftIcon />
              </IconButton>
            </SidebarButtonContainer>
          </SidebarHeader>
          <SidebarNav>
            <ViewsList>
              {views.map((view) => (
                <Fragment key={view.id}>
                  {view.id === "calendar" && <ViewDivider aria-hidden />}
                  <ViewItem isActive={selectedView === view.id}>
                    <ViewLink
                      isActive={selectedView === view.id}
                      onClick={() => {
                        setSelectedView(view.id);
                        setViewType(
                          view.id === "calendar" ? "calendar" : "list",
                        );
                      }}
                    >
                      <span>{view.label}</span>
                      {view.id !== "calendar" && (
                        <ViewCount>{view.count}</ViewCount>
                      )}
                    </ViewLink>
                  </ViewItem>
                </Fragment>
              ))}
            </ViewsList>
          </SidebarNav>
        </SidebarInner>
      </Sidebar>
      <MainArea>
        <Header>
          <HeaderLeft>
            {selectedView === "calendar" ? (
              <XXL tag="h1" style={{ margin: 0 }}>
                Change calendar
              </XXL>
            ) : (
              <>
                <XXL
                  tag="h1"
                  style={{ margin: `0 0 ${DEFAULT_THEME.space.xs} 0` }}
                >
                  Change requests
                </XXL>
                <MD style={{ marginBottom: DEFAULT_THEME.space.xxs }}>
                  Manage and create requests to track your changes to policies,
                  software, databases, and more.
                </MD>
                <Anchor href="#" isExternal>
                  Learn about change management
                </Anchor>
              </>
            )}
          </HeaderLeft>
          {selectedView !== "calendar" && !isInitialEmpty && (
            <HeaderRight>
              <Button isPrimary onClick={() => onCreateRequest?.()}>
                Create request
              </Button>
            </HeaderRight>
          )}
        </Header>

        {!isInitialEmpty && (
          <>
            <SearchSection>
              <MD
                style={{
                  display: "block",
                  marginBottom: DEFAULT_THEME.space.xs,
                  fontWeight: 600,
                }}
              >
                Search change requests
              </MD>
              <SearchRow>
                <SearchInputWrapper>
                  <SearchIconWrapper>
                    <SearchIcon />
                  </SearchIconWrapper>
                  <StyledSearchInput
                    placeholder="Search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </SearchInputWrapper>
                <Button onClick={() => setIsFilterDrawerOpen(true)}>
                  <Button.StartIcon>
                    <FilterIcon />
                  </Button.StartIcon>
                  Filters
                </Button>
              </SearchRow>
            </SearchSection>

            {(appliedTypes.length > 0 ||
              appliedRiskLevels.length > 0 ||
              appliedStatuses.length > 0 ||
              appliedOwners.length > 0 ||
              appliedRequestors.length > 0 ||
              appliedTemplates.length > 0 ||
              appliedDateStart ||
              appliedDateEnd ||
              appliedEndDateStart ||
              appliedEndDateEnd) && (
              <FilterTagsSection>
                {appliedStatuses.map((status) => (
                  <FilterTag key={`status-${status}`} size="large" isRegular>
                    <FilterLabel>Status</FilterLabel> {status}
                    <Tag.Close
                      onClick={() => {
                        const next = appliedStatuses.filter(
                          (s) => s !== status,
                        );
                        setAppliedStatuses(next);
                        setSelectedStatuses(next);
                      }}
                    />
                  </FilterTag>
                ))}
                {appliedTypes.map((type) => (
                  <FilterTag key={`type-${type}`} size="large" isRegular>
                    <FilterLabel>Change type</FilterLabel> {type}
                    <Tag.Close
                      onClick={() => {
                        const newTypes = appliedTypes.filter((t) => t !== type);
                        setAppliedTypes(newTypes);
                        setSelectedTypes(newTypes);
                      }}
                    />
                  </FilterTag>
                ))}
                {appliedOwners.map((owner) => (
                  <FilterTag key={`owner-${owner}`} size="large" isRegular>
                    <FilterLabel>Assignee</FilterLabel> {owner}
                    <Tag.Close
                      onClick={() => {
                        const next = appliedOwners.filter((o) => o !== owner);
                        setAppliedOwners(next);
                        setSelectedOwners(next);
                      }}
                    />
                  </FilterTag>
                ))}
                {appliedRequestors.map((r) => (
                  <FilterTag key={`requestor-${r}`} size="large" isRegular>
                    <FilterLabel>Requester</FilterLabel> {r}
                    <Tag.Close
                      onClick={() => {
                        const next = appliedRequestors.filter((x) => x !== r);
                        setAppliedRequestors(next);
                        setSelectedRequestors(next);
                      }}
                    />
                  </FilterTag>
                ))}
                {appliedTemplates.map((t) => (
                  <FilterTag key={`template-${t}`} size="large" isRegular>
                    <FilterLabel>Playbook</FilterLabel> {t}
                    <Tag.Close
                      onClick={() => {
                        const next = appliedTemplates.filter((x) => x !== t);
                        setAppliedTemplates(next);
                        setSelectedTemplates(next);
                      }}
                    />
                  </FilterTag>
                ))}
                {appliedRiskLevels.map((level) => (
                  <FilterTag key={`risk-${level}`} size="large" isRegular>
                    <FilterLabel>Risk level</FilterLabel> {level}
                    <Tag.Close
                      onClick={() => {
                        const newLevels = appliedRiskLevels.filter(
                          (l) => l !== level,
                        );
                        setAppliedRiskLevels(newLevels);
                        setSelectedRiskLevels(newLevels);
                      }}
                    />
                  </FilterTag>
                ))}
                {appliedDateStart && (
                  <FilterTag size="large" isRegular>
                    <FilterLabel>Planned start from</FilterLabel>{" "}
                    {appliedDateStart}
                    <Tag.Close
                      onClick={() => {
                        setAppliedDateStart("");
                        setScheduledDateStart("");
                      }}
                    />
                  </FilterTag>
                )}
                {appliedDateEnd && (
                  <FilterTag size="large" isRegular>
                    <FilterLabel>Planned start to</FilterLabel> {appliedDateEnd}
                    <Tag.Close
                      onClick={() => {
                        setAppliedDateEnd("");
                        setScheduledDateEnd("");
                      }}
                    />
                  </FilterTag>
                )}
                {appliedEndDateStart && (
                  <FilterTag size="large" isRegular>
                    <FilterLabel>Planned end from</FilterLabel>{" "}
                    {appliedEndDateStart}
                    <Tag.Close
                      onClick={() => {
                        setAppliedEndDateStart("");
                        setPlannedEndStart("");
                      }}
                    />
                  </FilterTag>
                )}
                {appliedEndDateEnd && (
                  <FilterTag size="large" isRegular>
                    <FilterLabel>Planned end to</FilterLabel>{" "}
                    {appliedEndDateEnd}
                    <Tag.Close
                      onClick={() => {
                        setAppliedEndDateEnd("");
                        setPlannedEndEnd("");
                      }}
                    />
                  </FilterTag>
                )}
                <Button
                  isBasic
                  size="small"
                  onClick={() => {
                    setAppliedTypes([]);
                    setAppliedRiskLevels([]);
                    setAppliedStatuses([]);
                    setAppliedOwners([]);
                    setAppliedRequestors([]);
                    setAppliedTemplates([]);
                    setAppliedDateStart("");
                    setAppliedDateEnd("");
                    setAppliedEndDateStart("");
                    setAppliedEndDateEnd("");
                    setSelectedTypes([]);
                    setSelectedRiskLevels([]);
                    setSelectedStatuses([]);
                    setSelectedOwners([]);
                    setSelectedRequestors([]);
                    setSelectedTemplates([]);
                    setScheduledDateStart("");
                    setScheduledDateEnd("");
                    setPlannedEndStart("");
                    setPlannedEndEnd("");
                  }}
                >
                  Clear filters
                </Button>
              </FilterTagsSection>
            )}

            {selectedView !== "calendar" && (
              <ResultsCount>
                {totalCount}{" "}
                {totalCount === 1 ? "change request" : "change requests"}
              </ResultsCount>
            )}
          </>
        )}

        {viewType === "calendar" && (
          <ChangeRequestCalendarView
            data={filteredData}
            onSelectRequest={onSelectRequest}
          />
        )}

        {viewType === "list" &&
          (isInitialEmpty ? (
            <ChangeRequestsEmptyState onCreateRequest={onCreateRequest} />
          ) : (
            <>
              <TableRegion
                ref={tableRegionRef}
                role="region"
                aria-label={tableLabel}
                tabIndex={-1}
              >
                <Table
                  aria-label={tableLabel}
                  style={{ marginTop: DEFAULT_THEME.space.xl }}
                >
                <StyledTableHead isSticky>
                  <Table.HeaderRow>
                    <StyledHeaderCell width="10%">
                      <Table.SortableCell
                        sort={sortColumn === "id" ? sortDirection : undefined}
                        onClick={() => handleSort("id")}
                      >
                        ID
                      </Table.SortableCell>
                    </StyledHeaderCell>
                    <StyledHeaderCell width="26%">
                      <Table.SortableCell
                        sort={
                          sortColumn === "subject" ? sortDirection : undefined
                        }
                        onClick={() => handleSort("subject")}
                      >
                        Title
                      </Table.SortableCell>
                    </StyledHeaderCell>
                    <StyledHeaderCell width="11%">
                      <Table.SortableCell
                        sort={sortColumn === "type" ? sortDirection : undefined}
                        onClick={() => handleSort("type")}
                      >
                        Type
                      </Table.SortableCell>
                    </StyledHeaderCell>
                    <StyledHeaderCell width="10%">
                      <Table.SortableCell
                        sort={sortColumn === "risk" ? sortDirection : undefined}
                        onClick={() => handleSort("risk")}
                      >
                        Risk
                      </Table.SortableCell>
                    </StyledHeaderCell>
                    <StyledHeaderCell width="13%">
                      <Table.SortableCell
                        sort={
                          sortColumn === "status" ? sortDirection : undefined
                        }
                        onClick={() => handleSort("status")}
                      >
                        Status
                      </Table.SortableCell>
                    </StyledHeaderCell>
                    <StyledHeaderCell width="20%">
                      <Table.SortableCell
                        sort={
                          sortColumn === "scheduled" ? sortDirection : undefined
                        }
                        onClick={() => handleSort("scheduled")}
                      >
                        Scheduled
                      </Table.SortableCell>
                    </StyledHeaderCell>
                    <StyledHeaderCell width="13%">
                      <Table.SortableCell
                        sort={
                          sortColumn === "owner" ? sortDirection : undefined
                        }
                        onClick={() => handleSort("owner")}
                      >
                        Requester
                      </Table.SortableCell>
                    </StyledHeaderCell>
                  </Table.HeaderRow>
                </StyledTableHead>
                <Table.Body>
                  {visibleData.map((item) => {
                    const riskInfo = getRiskLevel(item.risk);
                    return (
                      <Table.Row key={item.id}>
                        <Table.Cell style={{ verticalAlign: "middle" }}>
                          {item.id}
                        </Table.Cell>
                        <Table.Cell style={{ verticalAlign: "middle" }}>
                          <Anchor
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectRequest(
                                item.id,
                                item.subject,
                                item.status,
                              );
                            }}
                          >
                            {item.subject}
                          </Anchor>
                        </Table.Cell>
                        <Table.Cell style={{ verticalAlign: "middle" }}>
                          <ChangeTypeLabel type={item.type} />
                        </Table.Cell>
                        <Table.Cell style={{ verticalAlign: "middle" }}>
                          <RiskPill level={riskInfo.level} />
                        </Table.Cell>
                        <Table.Cell style={{ verticalAlign: "middle" }}>
                          <Tag style={getStageTagStyle(item.status)}>
                            <span>{item.status}</span>
                          </Tag>
                        </Table.Cell>
                        <Table.Cell style={{ verticalAlign: "middle" }}>
                          {formatScheduled(item.scheduled)}
                        </Table.Cell>
                        <Table.Cell style={{ verticalAlign: "middle" }}>
                          {item.owner}
                        </Table.Cell>
                      </Table.Row>
                    );
                  })}
                </Table.Body>
                </Table>
              </TableRegion>
              {shouldPaginate && (
                <PaginationWrap>
                  <OffsetPagination
                    aria-label={tableLabel}
                    totalPages={totalPages}
                    currentPage={visiblePage}
                    onChange={handlePageChange}
                  />
                </PaginationWrap>
              )}
            </>
          ))}
      </MainArea>

      <Drawer
        isOpen={isFilterDrawerOpen}
        onClose={() => setIsFilterDrawerOpen(false)}
      >
        <Drawer.Header>
          Filter
          <Drawer.Close aria-label="Close filter" />
        </Drawer.Header>
        <Drawer.Body>
          {selectedView === "calendar" && (
            <>
              <Field style={{ marginBottom: DEFAULT_THEME.space.base * 6 }}>
                <Label>Title</Label>
                <Input
                  placeholder="Filter by title"
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                />
              </Field>

              <Field style={{ marginBottom: DEFAULT_THEME.space.base * 6 }}>
                <Label>Change ID</Label>
                <Input
                  placeholder="Filter by change ID"
                  value={changeIdInput}
                  onChange={(e) => setChangeIdInput(e.target.value)}
                />
              </Field>
            </>
          )}

          <Field style={{ marginBottom: DEFAULT_THEME.space.base * 6 }}>
            <Label>Status</Label>
            <FitTagContainer labels={selectedStatuses}>
              {(maxTags) => (
                <Combobox
                  isMultiselectable
                  isAutocomplete
                  maxTags={maxTags}
                  inputValue={statusInputValue}
                  selectionValue={selectedStatuses}
                  onChange={(changes) => {
                    if (changes.selectionValue !== undefined) {
                      const newValue =
                        changes.selectionValue == null
                          ? []
                          : Array.isArray(changes.selectionValue)
                            ? changes.selectionValue
                            : [];
                      setSelectedStatuses(newValue);
                    }
                    if (changes.inputValue !== undefined) {
                      setStatusInputValue(changes.inputValue);
                    }
                  }}
                >
                  {[
                    "Draft",
                    "Pending approval",
                    "Scheduled",
                    "Implemented",
                    "Closed",
                  ]
                    .filter((status) =>
                      status
                        .toLowerCase()
                        .includes(statusInputValue.toLowerCase()),
                    )
                    .map((status) => (
                      <Option key={status} value={status} label={status}>
                        {status}
                      </Option>
                    ))}
                </Combobox>
              )}
            </FitTagContainer>
          </Field>

          <Field style={{ marginBottom: DEFAULT_THEME.space.base * 6 }}>
            <Label>Change type</Label>
            <FitTagContainer labels={selectedTypes}>
              {(maxTags) => (
                <Combobox
                  isMultiselectable
                  isAutocomplete
                  maxTags={maxTags}
                  inputValue={typeInputValue}
                  selectionValue={selectedTypes}
                  onChange={(changes) => {
                    if (changes.selectionValue !== undefined) {
                      const newValue =
                        changes.selectionValue == null
                          ? []
                          : Array.isArray(changes.selectionValue)
                            ? changes.selectionValue
                            : [];
                      setSelectedTypes(newValue);
                    }
                    if (changes.inputValue !== undefined) {
                      setTypeInputValue(changes.inputValue);
                    }
                  }}
                >
                  {["Standard", "Normal", "Emergency"]
                    .filter((type) =>
                      type.toLowerCase().includes(typeInputValue.toLowerCase()),
                    )
                    .map((type) => (
                      <Option key={type} value={type} label={type}>
                        {type}
                      </Option>
                    ))}
                </Combobox>
              )}
            </FitTagContainer>
          </Field>

          <Field style={{ marginBottom: DEFAULT_THEME.space.base * 6 }}>
            <Label>Risk</Label>
            <FitTagContainer labels={selectedRiskLevels}>
              {(maxTags) => (
                <Combobox
                  isMultiselectable
                  isAutocomplete
                  maxTags={maxTags}
                  inputValue={riskInputValue}
                  selectionValue={selectedRiskLevels}
                  onChange={(changes) => {
                    if (changes.selectionValue !== undefined) {
                      const newValue =
                        changes.selectionValue == null
                          ? []
                          : Array.isArray(changes.selectionValue)
                            ? changes.selectionValue
                            : [];
                      setSelectedRiskLevels(newValue);
                    }
                    if (changes.inputValue !== undefined) {
                      setRiskInputValue(changes.inputValue);
                    }
                  }}
                >
                  {["Low", "Medium", "High"]
                    .filter((level) =>
                      level
                        .toLowerCase()
                        .includes(riskInputValue.toLowerCase()),
                    )
                    .map((level) => (
                      <Option key={level} value={level} label={level}>
                        {level}
                      </Option>
                    ))}
                </Combobox>
              )}
            </FitTagContainer>
          </Field>

          {selectedView !== "calendar" && (
            <Field style={{ marginBottom: DEFAULT_THEME.space.base * 6 }}>
              <Label>Assignee</Label>
              <FitTagContainer labels={selectedOwners}>
                {(maxTags) => (
                  <Combobox
                    isMultiselectable
                    isAutocomplete
                    maxTags={maxTags}
                    inputValue={ownerInputValue}
                    selectionValue={selectedOwners}
                    onChange={(changes) => {
                      if (changes.selectionValue !== undefined) {
                        const newValue =
                          changes.selectionValue == null
                            ? []
                            : Array.isArray(changes.selectionValue)
                              ? changes.selectionValue
                              : [];
                        setSelectedOwners(newValue);
                      }
                      if (changes.inputValue !== undefined) {
                        setOwnerInputValue(changes.inputValue);
                      }
                    }}
                    startIcon={<SearchIcon />}
                  >
                    {Array.from(new Set(data.map((d) => d.owner)))
                      .filter((owner) =>
                        owner
                          .toLowerCase()
                          .includes(ownerInputValue.toLowerCase()),
                      )
                      .map((owner) => (
                        <Option key={owner} value={owner} label={owner}>
                          {owner}
                        </Option>
                      ))}
                  </Combobox>
                )}
              </FitTagContainer>
            </Field>
          )}

          <Field style={{ marginBottom: DEFAULT_THEME.space.base * 6 }}>
            <Label>Requester</Label>
            <FitTagContainer labels={selectedRequestors}>
              {(maxTags) => (
                <Combobox
                  isMultiselectable
                  isAutocomplete
                  maxTags={maxTags}
                  inputValue={requestorInputValue}
                  selectionValue={selectedRequestors}
                  onChange={(changes) => {
                    if (changes.selectionValue !== undefined) {
                      const newValue =
                        changes.selectionValue == null
                          ? []
                          : Array.isArray(changes.selectionValue)
                            ? changes.selectionValue
                            : [];
                      setSelectedRequestors(newValue);
                    }
                    if (changes.inputValue !== undefined) {
                      setRequestorInputValue(changes.inputValue);
                    }
                  }}
                  startIcon={<SearchIcon />}
                >
                  {REQUESTOR_OPTIONS.filter((r) =>
                    r.toLowerCase().includes(requestorInputValue.toLowerCase()),
                  ).map((r) => (
                    <Option key={r} value={r} label={r}>
                      {r}
                    </Option>
                  ))}
                </Combobox>
              )}
            </FitTagContainer>
          </Field>

          {selectedView !== "calendar" && (
            <Field style={{ marginBottom: DEFAULT_THEME.space.base * 6 }}>
              <Label>Playbook</Label>
              <FitTagContainer labels={selectedTemplates}>
                {(maxTags) => (
                  <Combobox
                    isMultiselectable
                    isAutocomplete
                    maxTags={maxTags}
                    inputValue={templateInputValue}
                    selectionValue={selectedTemplates}
                    onChange={(changes) => {
                      if (changes.selectionValue !== undefined) {
                        const newValue =
                          changes.selectionValue == null
                            ? []
                            : Array.isArray(changes.selectionValue)
                              ? changes.selectionValue
                              : [];
                        setSelectedTemplates(newValue);
                      }
                      if (changes.inputValue !== undefined) {
                        setTemplateInputValue(changes.inputValue);
                      }
                    }}
                    startIcon={<SearchIcon />}
                  >
                    {TEMPLATE_OPTIONS.filter((t) =>
                      t
                        .toLowerCase()
                        .includes(templateInputValue.toLowerCase()),
                    ).map((t) => (
                      <Option key={t} value={t} label={t}>
                        {t}
                      </Option>
                    ))}
                  </Combobox>
                )}
              </FitTagContainer>
            </Field>
          )}

          <FilterGroupLabel>
            {selectedView === "calendar"
              ? "Schedule date"
              : "Planned start date"}
          </FilterGroupLabel>
          <div style={{ marginBottom: DEFAULT_THEME.space.sm }}>
            <FormsLabel>From</FormsLabel>
            <Input
              type="date"
              value={scheduledDateStart}
              onChange={(e) => setScheduledDateStart(e.target.value)}
            />
          </div>
          <div style={{ marginBottom: DEFAULT_THEME.space.base * 6 }}>
            <FormsLabel>To</FormsLabel>
            <Input
              type="date"
              value={scheduledDateEnd}
              onChange={(e) => setScheduledDateEnd(e.target.value)}
            />
          </div>

          {selectedView !== "calendar" && (
            <>
              <FilterGroupLabel>Planned end date</FilterGroupLabel>
              <div style={{ marginBottom: DEFAULT_THEME.space.sm }}>
                <FormsLabel>From</FormsLabel>
                <Input
                  type="date"
                  value={plannedEndStart}
                  onChange={(e) => setPlannedEndStart(e.target.value)}
                />
              </div>
              <div>
                <FormsLabel>To</FormsLabel>
                <Input
                  type="date"
                  value={plannedEndEnd}
                  onChange={(e) => setPlannedEndEnd(e.target.value)}
                />
              </div>
            </>
          )}
        </Drawer.Body>
        <Drawer.Footer>
          <Drawer.FooterItem>
            <Button isBasic onClick={() => setIsFilterDrawerOpen(false)}>
              Cancel
            </Button>
          </Drawer.FooterItem>
          <Drawer.FooterItem>
            <Button
              isPrimary
              onClick={() => {
                setAppliedTypes(selectedTypes);
                setAppliedRiskLevels(selectedRiskLevels);
                setAppliedStatuses(selectedStatuses);
                setAppliedOwners(selectedOwners);
                setAppliedRequestors(selectedRequestors);
                setAppliedTemplates(selectedTemplates);
                setAppliedTitle(titleInput);
                setAppliedChangeId(changeIdInput);
                setAppliedDateStart(scheduledDateStart);
                setAppliedDateEnd(scheduledDateEnd);
                setAppliedEndDateStart(plannedEndStart);
                setAppliedEndDateEnd(plannedEndEnd);
                setIsFilterDrawerOpen(false);
              }}
            >
              Apply filters
            </Button>
          </Drawer.FooterItem>
        </Drawer.Footer>
      </Drawer>

      <ChangeRequestCreationModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </Container>
  );
}
