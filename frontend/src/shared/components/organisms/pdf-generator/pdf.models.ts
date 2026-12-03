export type Role = 'maker' | 'checker' | 'admin';

export type MaskType = 'pan' | 'aadhaar' | 'mobile' | 'account';
export type FormatType = 'currency' | 'date' | 'uppercase';

export interface Permission {
  roles?: Role[];
}

/* ---------- FIELD ---------- */

export interface DynamicField<T> extends Permission {
  key: string;
  label: string;
  mask?: MaskType;
  format?: FormatType;
  visible?: boolean;
}

/* ---------- TABLE ---------- */

export interface DynamicColumn<T> {
  key: string;
  label: string;
  align?: 'left' | 'center' | 'right';
  width?: string | number;
  mask?: MaskType;
  format?: FormatType;
  roles?: Role[];
}

/* ---------- SECTIONS ---------- */

export interface CardSection<T> {
  title: string;
  type: 'cards';
  data: T;
  fields: DynamicField<T>[];
  roles?: Role[];
}

export interface TableSection<T> {
  title: string;
  type: 'table';
  data: T[];
  columns: DynamicColumn<T>[];
  roles?: Role[];
}

/* ---------- UNION ---------- */

export type DynamicSection = CardSection<unknown> | TableSection<unknown>;

/* ---------- CONFIG ---------- */

export interface DynamicPdfConfig {
  title: string;
  role: Role;
  watermark?: string;
  sections: DynamicSection[];
}
