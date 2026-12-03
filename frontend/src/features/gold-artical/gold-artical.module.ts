export interface AppraisalItem {
  id: string;
  customerName: string;
  weight: number;
  type: string;
  status: 'PENDING' | 'COMPLETED';
}

export interface ApiResponse {
  content: AppraisalItem[];
  page: number;
  size: number;
  totalElements: number;
  hasNext: boolean;
}

export interface ColumnConfig {
  status_key: 'PENDING' | 'COMPLETED' | 'ALL';
  title: string;
}

export interface ColumnState {
  config: ColumnConfig;
  items: AppraisalItem[];
  page: number;
  hasMore: boolean;
  loading: boolean;
  total: number;
}

export interface MarketApiItem {
  type: string;
  rate: number;
  unit: string;
  changePercent: number;
}

export interface VaultApiItem {
  event: string;
  timestamp: string;
  meta: string;
  status: 'SUCCESS' | 'WARNING' | 'INFO';
}

export interface DashboardApiResponse {
  marketFeed: MarketApiItem[];
  vaultLogs: VaultApiItem[];
}

/* ================= UI MODELS ================= */

export interface MarketUI {
  label: string;
  value: string;
  change: string;
  trend: 'up' | 'down';
}

export interface VaultUI {
  title: string;
  time: string;
  color: string;
}

/* ================= CONFIG ================= */

export const DASHBOARD_CONFIG = {
  marketTitle: 'Live Market Feed',
  vaultTitle: 'Vault Sensors',
};

// dashboard-card.model.ts
export interface DashboardCardConfig {
  id: string;
  title: string;
  valueKey: string;
  type: 'currency' | 'number' | 'weight';

  prefix?: string;
  suffix?: string;

  showTrend?: boolean;
  showProgress?: boolean;

  subTextKey?: string;
  colorType: 'success' | 'warning' | 'neutral';

  //  NEW (DOT CONFIG)
  showDot?: boolean;
  dotColorType?: 'success' | 'warning' | 'neutral';
}

// dashboard-api.model.ts
export interface CardApiResponse {
  totalValuation: number;
  valuationGrowth: number;

  goldAppraised: number;

  completedApplications: number;
  completedGrowth: number;

  pendingApplications: number;
  pendingLabel: string;
}

// dashboard-card.config.ts
export const DASHBOARD_CARD_CONFIG: DashboardCardConfig[] = [
  {
    id: 'valuation',
    title: 'TOTAL VALUATION',
    valueKey: 'totalValuation',
    type: 'currency',
    prefix: '₹',
    showTrend: true,
    subTextKey: 'valuationGrowth',
    colorType: 'success',
  },
  {
    id: 'gold',
    title: 'GOLD APPRAISED',
    valueKey: 'goldAppraised',
    type: 'weight',
    suffix: 'g',
    showProgress: true,
    colorType: 'neutral',
  },
  {
    id: 'completed',
    title: 'COMPLETED APPLICATIONS',
    valueKey: 'completedApplications',
    type: 'number',
    showTrend: true,
    subTextKey: 'completedGrowth',
    colorType: 'success',
    showDot: true,
    dotColorType: 'success',
  },
  {
    id: 'pending',
    title: 'PENDING APPLICATIONS',
    valueKey: 'pendingApplications',
    type: 'number',
    subTextKey: 'pendingLabel',
    colorType: 'warning',
    showDot: true,
    dotColorType: 'warning',
  },
];

export interface GoldApplication {
  appId: string;
  customerName: string;
  goldWeight: string;
  status: string;
  submissionDate: string;
  actions: string;
}
