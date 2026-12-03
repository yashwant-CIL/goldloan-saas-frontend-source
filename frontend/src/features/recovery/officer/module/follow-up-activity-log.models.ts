export interface CaseMetrics {
  totalCalls: number;
  fieldVisits: number;
  promisesToPay: number;
  emailsSent: number;
}

export interface CaseActivityLog {
  caseId: string;
  borrowerName: string;
  status: 'Active' | 'Closed' | 'Pending';
  pendingAmount: number;
  daysPastDue: number;
  metrics: CaseMetrics;
}

export type AlertType = 'warning' | 'error' | 'info';

export interface NotificationAlert {
  id: string;
  type: AlertType;
  title: string;
  description: string;
  hasAction?: boolean;
  actionText?: string;
}

export interface FollowUpHistory {
  id: number;

  date: string;
  time: string;

  type: 'Call' | 'Visit' | 'Email';

  remarks: string;

  outcome: 'Promise to Pay' | 'No Response' | 'Partially Paid' | 'Contacted';

  amount: number;

  createdBy: string;
  designation: string;
  avatar: string;

  lateEntry?: boolean;

  highlighted?: boolean;
  actions?: unknown;
}
