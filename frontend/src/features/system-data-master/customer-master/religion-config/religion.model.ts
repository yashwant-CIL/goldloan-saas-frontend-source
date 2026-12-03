export interface Religion {
  id: number;

  religion_name: string;
  religion_label: string;

  religion_code: string;

  status: boolean;

  created_by?: string;

  created_on?: string;

  last_updated_by?: string;

  last_updated_on?: string;
  actions?: unknown;
}

export interface ReligionForm {
  religion_name: string;
  religion_label: string;
  religion_code: string;
  status: boolean;
}

export interface TableColumn {
  key: keyof Religion | 'actions';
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
