export interface EscalationCase {
  caseId: string;
  failedAttempts: number;
  timelineDays: number;
  priority: 'High' | 'Medium' | 'Low';
}

export interface AssignedOfficer {
  id: string;
  name: string;
  avatarUrl: string;
}

export type DocumentType = 'image' | 'pdf' | 'generic';

export interface SupportingDocument {
  id: string;
  name: string;
  size: string;
  type: DocumentType;
}

export type PriorityLevel = 'Low' | 'Medium' | 'High';

export interface FailureReportData {
  reportId: string;
  submittedDate: string;
  officer: AssignedOfficer;
  failedAttemptsCount: number;
  failureReason: string;
  lastCommunicationDate: string | Date;
  recommendedNextStep: string;
  escalationPriority: string;
  notes: string;
  documents: SupportingDocument[];
}

export interface CaseSummary {
  debtorName: string;
  loanId: string;
  caseId: string;
  loanType: 'EMI' | 'Bullet' | 'Overdraft';
  principal: number;
  outstanding: number;
  daysOverdue: number;
  assignedDate: string;
  escalationDate: string;
  riskType: string;
}

export interface SystemStats {
  daysSinceFirstContact: number;
  recoveryRate: number;
}

export interface EngagementStats {
  phoneAttempts: number;
  fieldVisits: number;
  emailsSent: number;
  smsSent: number;
}

export interface DebtorDashboardData {
  caseSummary: CaseSummary;
  systemStats: SystemStats;
  engagementStats: EngagementStats;
}

export type CommunicationType = 'EMAIL' | 'SMS';
export type DeliveryStatus = 'Delivered' | 'Failed' | 'Pending';
export type OpenStatus = 'Opened' | 'Not Opened' | null;

export interface CommunicationNotice {
  id: string;
  type: CommunicationType;
  title: string;
  timestamp: string; // ISO 8601 Backend Date Format (e.g., "2024-10-28T09:15:00Z")
  contentLabel: 'Subject:' | 'Message:';
  contentValue: string;
  status: DeliveryStatus;
  openStatus: OpenStatus;
  recipient: string;
}

export interface NoticeHistoryState {
  data: CommunicationNotice[];
  loading: boolean;
  error: string | null;
  showAll: boolean;
}
