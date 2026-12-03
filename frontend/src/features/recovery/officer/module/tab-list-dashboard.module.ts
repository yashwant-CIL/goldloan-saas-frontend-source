// dashboard.models.ts

export type DashboardActionVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'danger';

export type DashboardActionType = 'primary' | 'secondary';

export interface DashboardTab<T = Record<string, unknown>> {
  readonly id: string;

  readonly label: string;

  readonly count?: number;

  readonly data?: T[];
}

export interface DashboardFieldConfig {
  readonly id: string;

  readonly label: string;

  readonly field: string;

  readonly icon?: string;

  readonly iconClass?: string;

  readonly helperField?: string;
}

export interface DashboardActionConfig {
  readonly id: string;

  readonly label: string;

  readonly icon: string;
  iconColor?: string;

  readonly variant: DashboardActionVariant;

  readonly type: DashboardActionType;

  readonly visibleStatuses?: readonly string[];
}

export interface DashboardListConfig {
  readonly titleField: string;

  readonly subtitle: {
    readonly label: string;

    readonly field: string;
  };

  readonly avatarField: string;

  readonly badgeField: string;

  readonly fields: readonly DashboardFieldConfig[];

  readonly actions: readonly DashboardActionConfig[];
}
