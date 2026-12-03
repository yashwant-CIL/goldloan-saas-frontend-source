import { CommonModule } from '@angular/common';
import { Component, input, Input, TemplateRef } from '@angular/core';
import { TableColumn, TableConfig } from '../../common-interfaces/table-config';
import { CiFormatConfig, CiFormatPipe } from '../../../pipes/ci-format-pipe';

export interface TableFooterContext {
  rows: unknown[]; // safe + flexible (not any)
}
@Component({
  selector: 'app-ci-table',
  standalone: true,
  imports: [CommonModule, CiFormatPipe],
  templateUrl: './ci-table.component.html',
  styleUrl: './ci-table.component.css',
})
export class CiTableComponent<T extends object = object> {
  @Input({ required: true }) columns!: TableColumn<T>[];
  @Input({ required: true }) rows!: T[];
  footerTemplate = input<TemplateRef<TableFooterContext> | null>(null);

  @Input()
  colTemplates: Record<string, TemplateRef<{ $implicit: unknown; row: T }>> = {};

  @Input() config: TableConfig<T> = {
    zebra: true,
    stickyHeader: true,
  };

  sortKey: keyof T | null = null;
  sortDirection: 'asc' | 'desc' = 'asc';

  // trackByColKey(index: number, col: TableColumn<T>) {
  //   return col.key;
  // }

  // trackByRowIndex(index: number) {
  //   return index;
  // }

  isPipeFormat(col: TableColumn<T>): col is TableColumn<T> & { format: CiFormatConfig } {
    return !!col.format && typeof col.format !== 'function';
  }

  getCellValue(row: T, col: TableColumn<T>): string | number | null | undefined {
    const val = row[col.key];
    if (val == null) return null;
    if (typeof val === 'string' || typeof val === 'number') return val;
    return String(val); // fallback for other types
  }

  get sortedRows(): T[] {
    if (!this.sortKey) return this.rows;

    const key = this.sortKey;

    return [...this.rows].sort((a, b) => {
      const va = a[key] as unknown;
      const vb = b[key] as unknown;

      if (va == null && vb == null) return 0;
      if (va == null) return 1;
      if (vb == null) return -1;

      if (typeof va === 'number' && typeof vb === 'number') {
        return this.sortDirection === 'asc' ? va - vb : vb - va;
      }

      return this.sortDirection === 'asc'
        ? String(va).localeCompare(String(vb))
        : String(vb).localeCompare(String(va));
    });
  }

  sort(col: TableColumn<T>) {
    if (!col.sortable) return;

    if (this.sortKey === col.key) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortKey = col.key;
      this.sortDirection = 'asc';
    }
  }

  getCellClass(col: TableColumn<T>, row: T): string {
    const value = row[col.key] as unknown;
    return !col.class ? '' : typeof col.class === 'function' ? col.class(value, row) : col.class;
  }

  getRowClass(row: T): string {
    return this.config.rowClass ? this.config.rowClass(row) : '';
  }
}
