export interface CaseInformation {
  caseId: string;
  borrowerName: string;
  borrowerProfileUrl?: string;
  outstandingAmount: number;
  currencyCode: string;
  daysPastDue: number;
  lastFollowUpDate: Date | string;
  caseStatus: 'No Response' | 'Connected' | 'Promise to Pay' | string;
  isActive: boolean;
}

export interface CaseState {
  data: CaseInformation | null;
  loading: boolean;
  error: string | null;
}

export interface MissedPayment {
  date: string;
  amount: number;
}

export interface OutstandingBreakdown {
  principal: number;
  interest: number;
  penalties: number;
}

export interface CaseSummaryData {
  totalFollowUps: number;
  lastPaymentAmount: number;
  lastPaymentDaysAgo: number;
  missedPayments: MissedPayment[];
  lastContactedDaysAgo: number;
  lastContactedMethod: string;
  contactOutcome: string;
  outstanding: OutstandingBreakdown;
}

export interface CaseSummaryState {
  data: CaseSummaryData | null;
  loading: boolean;
  error: string | null;
}

export type PriorityType = 'HIGH' | 'MEDIUM' | 'LOW';

export interface PriorityOption {
  id: PriorityType;
  label: string;
}

export interface EscalationConfig {
  defaultPriority: PriorityType;
  serverTime: string; // ISO String format
}

export interface EscalationPayload {
  priority: PriorityType;
  escalationTimestamp: string;
}
