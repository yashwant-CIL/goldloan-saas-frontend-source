export const SEARCH_DEBOUNCE_MS = 300;
export type SearchableColumnKey =
  | 'slabLabel'
  | 'income_slab_code'
  | 'created_by'
  | 'last_updated_by';

export interface IncomeSlab {
  drag?: unknown;
  id: number | null;
  slabLabel: string;
  income_slab_code: string;
  min_income: number;
  max_income: number;
  status: boolean;
  created_by: string;
  created_on: string;
  last_updated_by: string;
  last_updated_on: string;
  actions?: unknown;
  incomRange?: string;
}

export interface MatchedColumn {
  key: SearchableColumnKey;
  label: string;
  value: string;
}
