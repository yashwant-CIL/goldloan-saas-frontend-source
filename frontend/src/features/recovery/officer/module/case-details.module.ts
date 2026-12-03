export type CasePriority = 'Low' | 'Medium' | 'High';
export type CaseStatus = 'Pending' | 'In Progress' | 'Completed' | 'Escalated';
export type LoanType = 'Gold Loan' | 'Home Loan' | 'Personal Loan' | 'Vehicle Loan';

export interface LoanCase {
  caseId: string;
  borrowerName: string;
  loanType: LoanType;
  dpd: number; // Days Past Due
  priority: CasePriority;
  caseStatus: CaseStatus;
  assignedDate: Date;
  recoveryTarget: number;
}

export type VerificationStatus = 'Verified' | 'Pending' | 'Failed';

export interface CollateralDetails {
  type: string;
  weight: string;
  purity: string;
}

export interface BorrowerInfo {
  name: string;
  avatarUrl: string;
  kycStatus: VerificationStatus;
  mobile: string;
  email: string;
  address: string;
  alternateContactName: string;
  alternateContactPhone: string;
}

export interface PaymentDetails {
  loanType: string;
  sanctionedAmount: number;
  disbursementDate: Date;
  interestRate: string;
  outstandingAmount: number;
  nextDueDate: Date;
  penaltyFees: number;
  collateral: CollateralDetails;
}

export interface ActivitySummary {
  totalFollowUps: number;
  totalVisits: number;
  totalPaidAmount: number;
  recoveryProgressPercentage: number;
  recoveredText: number;
}

export interface LoanDetailDashboard {
  borrower: BorrowerInfo;
  payment: PaymentDetails;
  activity: ActivitySummary;
}

export interface FollowUpLog {
  id: string;
  dateTime: string;
  type: 'Call' | 'Visit' | 'Email' | 'SMS';
  description: string;
  nextAction: string;
  updatedBy: string;
  amountAgreed?: number;
}

export interface CaseAlerts {
  nextFollowUpDue: string;
  isEscalationEligible: boolean;
  daysPastDue: number;
}

export interface RecentCommunication {
  type: 'Call' | 'Field Visit' | 'Email' | 'SMS';
  timeLabel: string;
  dateLabel: string;
}

export interface DashboardData {
  caseId: string;
  followUpTimeline: FollowUpLog[];
  alerts: CaseAlerts;
  recentCommunications: RecentCommunication[];
}
export interface EscalationCriteria {
  dpdGreaterThan60Days: boolean;
  dpd45To60Days: boolean;
  multipleFailedContacts: boolean;
  paymentCommitmentBroken: boolean;
}

export interface EscalationDetails {
  lastFollowUpDate: Date;
  lastFollowUpType: string;
  lastFollowUpTime: string;
  lastFollowUpNotes: string;
  nextFollowUpDate: Date;
  daysRemaining: number;
  alerts: string[];
  criteria: EscalationCriteria;
  infoMessage: string;
}

export interface FollowUpForm {
  activityType: 'Phone Call' | 'Email' | 'In-Person Meeting';
  followUpDate: string;
  priority: 'Low' | 'Medium' | 'High';
  notes: string;
}

export interface EscalationForm {
  reason: string;
  notes: string;
}

export interface EmiHistory {
  emiNo: string;
  dueDate: string;
  amount: string;
  status: 'Paid' | 'Partial' | 'Overdue';
  paidOn: string;
  receipt: boolean;
}

// payment-summary.model.ts
export type PaymentStatus = 'UNPAID' | 'PARTIALLY_PAID' | 'FULLY_PAID' | 'OVERDUE';

export interface PaymentSummaryData {
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  currencySymbol: string;
  status: PaymentStatus;
  lastUpdated: string; // ISO string for real-time tracking
}
