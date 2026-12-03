export interface Language {
  id: number;
  language_name: string;
  language_label: string;
  language_code: string;
  status: boolean;
  created_by?: string;
  created_on?: string;
  last_updated_by?: string;
  last_updated_on?: string;
  actions?: unknown;
}

export interface LanguageForm {
  language_name: string;
  language_label: string;
  language_code: string;
  status: boolean;
}

export interface TableColumn {
  key: keyof Language | 'actions';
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
