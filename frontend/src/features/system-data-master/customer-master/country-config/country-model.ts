export interface Country {
  id: number | null;

  country_name: string;
  country_label: string;

  dial_code: number | null;

  status: boolean;

  created_by?: string;

  created_on?: string;

  last_updated_by?: string;

  last_updated_on?: string;
  actions?: unknown;
}

export interface CountryForm {
  country_name: string;
  country_label: string;
  dial_code: string;
  status: boolean;
}

export interface TableColumn {
  key: keyof Country | 'actions';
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
