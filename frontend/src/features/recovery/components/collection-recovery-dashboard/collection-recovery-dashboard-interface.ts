import { IMAGES } from '../../../../utils/images.constants';

export type CardType = 'number' | 'currency' | 'percentage' | string;
export type ChangeType = 'positive' | 'negative' | 'neutral' | string;

export interface CardData {
  totalCases: number;
  totalCasesChange: number;

  overdueCases: number;
  overdueCasesChange: number;

  outstanding: number;
  outstandingChange: number;

  recoveryRate: number;
  recoveryRateChange: number;

  activeOfficers: number;
  activeOfficersChange: number;

  escalatedCases: number;
  escalatedCasesChange: number;

  legalForwarded?: number;
  legalForwardedChange?: number;
}

export interface CardConfig<K extends keyof CardData> {
  key: K;
  changeKey: K;
  label: string;
  type: CardType;
}

export interface CardViewModel {
  key: string;
  label: string;
  value: string;
  change: string;
  changeType: ChangeType;
}

export interface ChartDataset {
  label: string;
  data: number[];
  borderColor?: string;
  borderDash?: number[];
  pointBackgroundColor?: string;
  pointRadius?: number;
  pointHoverRadius?: number;
}

export interface ChartData {
  labels: string[];
  datasets: ChartDataset[];
}

export interface ChartOptions {
  scales?: {
    x?: {
      title?: { display?: boolean; text?: string };
    };
    y?: {
      min?: number;
      max?: number;
      ticks?: { stepSize?: number };
      title?: { display?: boolean; text?: string };
    };
  };
  interaction?: {
    hover?: boolean;
    tooltip?: boolean;
  };
}

// models/backend.model.ts

export type Priority = 'HIGH' | 'MEDIUM' | 'LOW';

export interface AlertMetric {
  code: string;
  count: number;
  priority: Priority;
}

export interface DashboardResponse {
  sectionCode: string;
  totalCount: number;
  items: AlertMetric[];
}

// models/config.model.ts

export interface TitleTemplate {
  template: string;
  tokens: readonly 'count'[];
}

export interface ImmidiateActionCardConfig {
  title: TitleTemplate;
  subtitle: string;
  action: {
    label: string;
    code: string;
  };
  icon: string;
  iconColor?: string;
}

export interface SectionConfig {
  header: {
    title: string;
    showTotal: boolean;
  };
  cards: Record<string, ImmidiateActionCardConfig>;
}

export type ImmidiateActionUIConfig = Record<string, SectionConfig>;

// config/ui-config.ts

export const IMMIDIATE_UI_CONFIG: ImmidiateActionUIConfig = {
  IMMEDIATE_ATTENTION: {
    header: {
      title: 'Immediate Attention Required',
      showTotal: true,
    },
    cards: {
      REMINDER_DUE: {
        title: {
          template: '{count} cases due for reminder today',
          tokens: ['count'],
        },
        subtitle: 'Cases overdue > 90 days require immediate action',
        action: {
          label: 'Act Now',
          code: 'ACT_NOW',
        },
        icon: IMAGES.FILL_CLOCK,
        iconColor: '#EF4444',
      },
      ESCALATION_BREACH: {
        title: {
          template: '{count} cases crossed escalation limit',
          tokens: ['count'],
        },
        subtitle: 'Require manager approval for next steps',
        action: {
          label: 'Review',
          code: 'REVIEW',
        },
        icon: IMAGES.SHIELDCOLOR,
        iconColor: '#F59E0B',
      },
      PENDING_ASSIGNMENT: {
        title: {
          template: '{count} officers pending task assignment',
          tokens: ['count'],
        },
        subtitle: 'Optimize workload distribution',
        action: {
          label: 'Assign',
          code: 'ASSIGN',
        },
        icon: IMAGES.PERSON_WITH_CLOCK,
      },
    },
  },
};

export const PRIORITY_STYLE: Record<
  Priority,
  {
    border: string;
    bg: string;
    button: string;
    icon: string;
  }
> = {
  HIGH: {
    border: 'border-red-500',
    bg: 'bg-red-50',
    button: 'bg-red-600 hover:bg-red-700',
    icon: 'text-red-500',
  },
  MEDIUM: {
    border: 'border-yellow-500',
    bg: 'bg-yellow-50',
    button: 'bg-yellow-600 hover:bg-yellow-700',
    icon: 'text-yellow-500',
  },
  LOW: {
    border: 'border-blue-500',
    bg: 'bg-blue-50',
    button: 'bg-blue-600 hover:bg-blue-700',
    icon: 'text-blue-500',
  },
};

// models/officer.model.ts

export interface Officer {
  id: string;
  name: string;
  role: string;
  avatar: string;
  cases: number;
  successRate: number;
}
// config/success-rate.config.ts

export type SuccessRateCategory = 'HIGH' | 'MEDIUM' | 'LOW';

export const SUCCESS_RATE_STYLE: Record<SuccessRateCategory, { text: string }> = {
  HIGH: { text: 'text-green-600' },
  MEDIUM: { text: 'text-yellow-600' },
  LOW: { text: 'text-orange-500' },
};

export function getSuccessCategory(rate: number): SuccessRateCategory {
  if (rate >= 80) return 'HIGH';
  if (rate >= 70) return 'MEDIUM';
  return 'LOW';
}

// models/timeline.model.ts

export type ActivityType = 'SUCCESS' | 'ESCALATION' | 'ASSIGNMENT' | 'SYSTEM';

export interface TimelineItem {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  type: ActivityType;
}

export const TIMELINE_STYLE = {
  SUCCESS: {
    dot: 'bg-green-500',
    separator: 'bg-green-400',
  },
  ESCALATION: {
    dot: 'bg-yellow-500',
    separator: 'bg-yellow-400',
  },
  ASSIGNMENT: {
    dot: 'bg-blue-500',
    separator: 'bg-blue-400',
  },
  SYSTEM: {
    dot: 'bg-gray-400',
    separator: 'bg-gray-300',
  },
} as const;

// models/high-risk.model.ts

export type RiskLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM';

export interface HighRiskCase {
  id: string;
  caseId: string;
  amount: string;
  overdueDays: number;
  risk: RiskLevel;
  actionText: string;
}

// config/high-risk-style.config.ts

export const RISK_STYLE: Record<
  RiskLevel,
  {
    container: string;
    text: string;
  }
> = {
  CRITICAL: {
    container: 'bg-green-50',
    text: 'text-red-500',
  },
  HIGH: {
    container: 'bg-green-50',
    text: 'text-red-500',
  },
  MEDIUM: {
    container: 'bg-gray-100',
    text: 'text-yellow-500',
  },
};

export interface CommunicationStat {
  icon: 'phone' | 'envelope' | 'chat';
  color: string;
  label: string;
  value: number;
}
export interface DocumentItem {
  id: number | string;
  userName?: string;
  name: string;
  type: 'pdf' | 'excel' | 'word';
  updated: string;
  sizeKb: number;
  status?: string;
}
export interface RegionPerformance {
  region: string;
  status: string;
  recoveryRate: number;
  color: string;
}
export interface ChartDataset {
  label: string;
  data: number[];
  backgroundColor?: string;
}

export interface ChartData {
  labels: string[];
  datasets: ChartDataset[];
}

export type CaseStatus = 'Escalated' | 'Follow-up' | 'Legal' | 'Active';

export interface CaseRecord {
  caseId: string;
  borrowerName: string;
  branch: string;
  amount: number;
  dueDays: number;
  status: CaseStatus;
  assignedTo: string | null;
}

export interface ColumnConfig<T> {
  field: keyof T | 'actions';
  header: string;
  sortable?: boolean;
}
