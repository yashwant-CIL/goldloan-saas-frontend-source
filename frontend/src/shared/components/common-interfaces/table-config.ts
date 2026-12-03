export interface TableColumn<T extends object> {
  key: keyof T;
  label: string;
  sortable?: boolean;
  width?: string;

  class?: string | ((value: unknown, row: T) => string);
  style?: Record<string, string> | ((value: unknown, row: T) => Record<string, unknown>);
  format?: 'text' | 'number' | 'currency' | 'date' | ((value: unknown, row: T) => string);

  headerClass?: string;
  headerStyle?: Record<string, unknown>;
  template?: string;
}

export interface TableConfig<T> {
  zebra?: boolean;
  headerBg?: string;
  stickyHeader?: boolean;

  rowClass?: (row: T) => string;
  rowStyle?: (row: T) => Record<string, unknown>;
}
