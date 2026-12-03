export interface Purpose {
  id: number;

  purpose_name: string;
  purpose_label: string;

  purpose_code: string | null;

  status: boolean;

  created_by?: string;

  created_on?: string;

  last_updated_by?: string;

  last_updated_on?: string;
  actions?: unknown;
}

export interface PurposeForm {
  purpose_name: string;
  purpose_label: string;
  purpose_code: string;
  status: boolean;
}

export interface TableColumn {
  key: keyof Purpose | 'actions';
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
