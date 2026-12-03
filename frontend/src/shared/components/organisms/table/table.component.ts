import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, TemplateRef } from '@angular/core';

export interface TableColumn<T = unknown> {
  key: string;
  header: string;
  type?: 'text' | 'number' | 'date' | 'currency' | 'percent' | 'template';
  templateRef?: TemplateRef<{ $implicit: T; value: unknown }>;
  sortable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
}

export interface TableConfig {
  tableName?: string;
  headerBgColor?: string;
  headerTextColor?: string;
  headerFont?: string;
  rowBgColor?: string;
  rowTextColor?: string;
  rowFont?: string;
  striped?: boolean;
  hover?: boolean;
  bordered?: boolean;
  padding?: string;
}

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './table.component.html',
  styleUrl: './table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TableComponent<T> {
  data = input<T[]>([]);
  columns = input<TableColumn<T>[]>([]);
  config = input<TableConfig>({
    striped: true,
    hover: true,
    bordered: true,
    headerBgColor: '#f3f4f6',
    headerTextColor: '#111827',
    rowTextColor: '#374151',
  });

  getCellValue(row: T, column: TableColumn<T>): unknown {
    if (!row) return '';
    const keys = column.key.split('.');
    let value: unknown = row;
    for (const key of keys) {
      if (value && typeof value === 'object' && key in (value as object)) {
        value = (value as Record<string, unknown>)[key];
      } else {
        return '';
      }
    }
    return value;
  }
}
