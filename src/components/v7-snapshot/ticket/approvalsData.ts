export interface ApprovalRequest {
  id: string;
  title: string;
  description: string;
  date: string;
  status: "pending" | "withdrawn" | "approved" | "rejected";
  isGroup?: boolean;
  comments?: number;
}

export const MOCK_APPROVALS: ApprovalRequest[] = [
  {
    id: "1",
    title: "Security Team Review",
    description: "Security assessment for OAuth 2.0 implementation",
    date: "Dec 20, 2025",
    status: "pending",
    isGroup: true,
    comments: 1,
  },
  {
    id: "2",
    title: "IT Director Approval",
    description: "Infrastructure capacity and resource allocation",
    date: "Dec 18, 2025",
    status: "approved",
    isGroup: false,
    comments: 0,
  },
  {
    id: "3",
    title: "CAB Review",
    description: "Change Advisory Board impact assessment",
    date: "Dec 21, 2025",
    status: "pending",
    isGroup: false,
    comments: 2,
  },
  {
    id: "4",
    title: "Infrastructure Team",
    description: "Deployment window and capacity review",
    date: "Dec 19, 2025",
    status: "pending",
    isGroup: true,
    comments: 1,
  },
  {
    id: "5",
    title: "Line Manager",
    description: "Business justification and budget sign-off",
    date: "Dec 17, 2025",
    status: "approved",
    isGroup: false,
    comments: 0,
  },
];
