export interface Assets {
  id: number | null;
  loan_product: string;
  asset_type: string;
  asset_name: string;
  asset_label: string;
  asset_code: string;
  status: boolean;
  created_by?: string;
  created_on?: string;
  last_updated_by?: string;
  last_updated_on?: string;
  actions?: unknown;
}

export type CascadingFilterKey = 'loan_product' | 'asset_type';
export type FilterKey = CascadingFilterKey | 'status' | 'search';

export interface FilterModel {
  loan_product: number | null;
  asset_type: number | null;
  status: string;
  search: string;
}
export interface ActiveFilter {
  key: FilterKey;
  label: string;
  value: string;
}
export const CASCADE_CHILDREN: Readonly<Record<CascadingFilterKey, CascadingFilterKey[]>> =
  Object.freeze({
    loan_product: ['asset_type'],
    asset_type: [],
  });

export const EMPTY_FILTER_MODEL: Readonly<FilterModel> = Object.freeze({
  loan_product: null,
  asset_type: null,
  status: '',
  search: '',
});

export interface TableColumn {
  key: keyof Assets | 'actions';
  header: string;
  width?: string;
  sortable?: boolean;
}

export interface StatusOption {
  label: string;
  value: 'ALL' | 'ACTIVE' | 'INACTIVE';
}

export interface Pagination {
  page: number;
  pageSize: number;
}

export interface Page<T> {
  totalRecords: number;
  page: number;
  pageSize: number;
  data: T[];
}

export const LOAN_PRODUCT_RESPONSE = {
  success: true,
  message: 'Loan Product list fetched successfully.',
  data: [
    { label: 'Home Loan', value: 1 },
    { label: 'Personal Loan', value: 2 },
    { label: 'Vehicle Loan', value: 3 },
    { label: 'Education Loan', value: 4 },
    { label: 'Business Loan', value: 5 },
    { label: 'Gold Loan', value: 6 },
    { label: 'Agriculture Loan', value: 7 },
    { label: 'Loan Against Property', value: 8 },
  ],
};

export const ASSET_TYPE_RESPONSE = {
  success: true,
  message: 'Asset Type list fetched successfully.',
  data: [
    { label: 'Intrinsic', value: 1 },
    { label: 'Deductible', value: 2 },
  ],
};
