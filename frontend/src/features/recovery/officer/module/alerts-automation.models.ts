// alerts-automation.models.ts

export type AlertSeverity = 'critical' | 'warning';

export type ReminderChannel = 'whatsapp' | 'sms' | 'email';

export interface SystemAlert {
  id: string;
  title: string;
  description: string;
  timeAgo: string;
  severity: AlertSeverity;
}

export interface ReminderSummary {
  id: string;
  channel: ReminderChannel;
  label: string;
  count: number;
}

export interface ManagerInstruction {
  id: string;
  title: string;
  subtitle: string;
}

export interface AlertsAutomationConfig {
  title?: string;
  newAlertCount?: number;
  systemAlertsTitle?: string;
  reminderSummaryTitle?: string;
  managerInstructionsTitle?: string;
  icon?: string;
  iconColor?: string;
  alerts?: SystemAlert[];
  reminderSummary?: ReminderSummary[];
  managerInstruction?: ManagerInstruction;
}
