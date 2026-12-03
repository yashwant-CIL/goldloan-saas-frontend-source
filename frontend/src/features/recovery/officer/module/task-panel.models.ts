// ─── Enums ────────────────────────────────────────────────────────────────────

export enum FollowUpType {
  Call = 'Call',
  FieldVisit = 'FieldVisit',
  WhatsApp = 'WhatsApp',
  Email = 'Email',
}

export enum CaseStatus {
  New = 'New',
  InProgress = 'InProgress',
  Escalated = 'Escalated',
  Resolved = 'Resolved',
}

export enum BadgeVariant {
  Warning = 'warning',
  Success = 'success',
  Danger = 'danger',
  Info = 'info',
}

// ─── Follow-Up ────────────────────────────────────────────────────────────────

export interface FollowUpItem {
  id: string;
  readonly clientName: string;
  readonly followUpType: FollowUpType;
  readonly caseNumber: string;
  readonly scheduledTime: string; // HH:MM AM/PM
  readonly isOverdue: boolean;
}

// ─── New Case ─────────────────────────────────────────────────────────────────

export interface NewCaseItem {
  readonly id: string;
  readonly clientName: string;
  readonly caseNumber: string;
  readonly amountDue: number;
  readonly currency: string;
  readonly status: CaseStatus;
  readonly assignedDaysAgo: number;
}

// ─── Panel Summary ────────────────────────────────────────────────────────────

export interface TaskPanelSummary {
  readonly totalFollowUpsPending: number;
  readonly followUps: FollowUpItem[];
  readonly totalNewCases: number;
  readonly newCases: NewCaseItem[];
}

// ─── UI State ─────────────────────────────────────────────────────────────────

export interface TaskPanelUiState {
  readonly isFollowUpsExpanded: boolean;
  readonly isNewCasesExpanded: boolean;
  readonly isLoading: boolean;
  readonly error: string | null;
}

// ─── Config ───────────────────────────────────────────────────────────────────

export interface FollowUpIconConfig {
  readonly type?: FollowUpType;
  readonly icon?: string;
  readonly iconColor?: string;
  readonly iconClass?: string;
  readonly colorClass?: string;
  readonly bgClass?: string;
  readonly label?: string;
}

export interface BadgeConfig {
  readonly variant: BadgeVariant;
  readonly bgClass: string;
  readonly textClass: string;
  readonly label: string;
}
