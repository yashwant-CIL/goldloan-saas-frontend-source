import {
  Component,
  ElementRef,
  HostListener,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  TemplateRef,
  ViewChild,
  computed,
  EventEmitter,
  inject,
} from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { ScrollingModule, CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { Subscription } from 'rxjs';

import {
  ActiveFilterChip,
  ColumnFilter,
  FilterOperator,
  SortDirection,
  SortState,
  TableCellEditEvent,
  TableColumn,
  TableColumnReorderEvent,
  TableConfig,
  TableExportFormat,
  TableExportOptions,
  TableLazyLoadEvent,
  TablePaginationEvent,
  TableRowAction,
  TableRowReorderEvent,
  TableStatusConfig,
  TableAvatarConfig,
  TableProgressConfig,
} from './global-table.models';
import { GlobalTableStateService } from './global-table-state.service';

@Component({
  selector: 'app-global-table',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DragDropModule,
    ScrollingModule,
    CurrencyPipe,
    DatePipe,
  ],
  providers: [GlobalTableStateService],
  templateUrl: './global-table.component.html',
  styleUrls: ['./global-table.component.scss'],
})
export class GlobalTableComponent<T = Record<string, unknown>>
  implements OnInit, OnChanges, OnDestroy
{
  public readonly state = inject(GlobalTableStateService<T>);

  // ==========================================
  // Component Inputs
  // ==========================================
  @Input({ required: true }) config!: TableConfig<T>;
  @Input() data: T[] = [];
  @Input() loading: boolean = false;
  @Input() error: string | null = null;
  @Input() totalCount?: number;
  @Input() hasMore?: boolean;
  @Input() nextCursor?: string;

  // Template slots passed from parent
  @Input() customTemplates: Record<string, TemplateRef<unknown>> = {};
  @Input() detailTemplate?: TemplateRef<unknown>;
  @Input() headerTemplate?: TemplateRef<unknown>;
  @Input() footerTemplate?: TemplateRef<unknown>;
  @Input() emptyTemplate?: TemplateRef<unknown>;

  // ==========================================
  // Component Outputs
  // ==========================================
  @Output() lazyLoad = new EventEmitter<TableLazyLoadEvent>();
  @Output() rowClick = new EventEmitter<{
    row: T;
    index: number;
    event: MouseEvent | KeyboardEvent;
  }>();
  @Output() rowDblClick = new EventEmitter<{ row: T; index: number; event: MouseEvent }>();
  @Output() rowSelect = new EventEmitter<{ selectedRows: T[]; added?: T[]; removed?: T[] }>();
  @Output() cellEdit = new EventEmitter<TableCellEditEvent<T>>();
  @Output() rowAction = new EventEmitter<{ action: TableRowAction<T>; row: T }>();
  @Output() bulkAction = new EventEmitter<{ actionId: string; selectedRows: T[] }>();
  @Output() sortChange = new EventEmitter<SortState[]>();
  @Output() filterChange = new EventEmitter<Record<string, ColumnFilter>>();
  @Output() rowReorder = new EventEmitter<TableRowReorderEvent<T>>();
  @Output() columnReorder = new EventEmitter<TableColumnReorderEvent<T>>();
  @Output() paginationChange = new EventEmitter<TablePaginationEvent>();

  // ==========================================
  // View References
  // ==========================================
  @ViewChild('virtualViewport') virtualViewport?: CdkVirtualScrollViewport;
  @ViewChild('tableContainer') tableContainer?: ElementRef<HTMLDivElement>;

  // ==========================================
  // Local UI State
  // ==========================================
  public activeFilterColumn: TableColumn<T> | null = null;
  public filterDraftOperator: FilterOperator = 'contains';
  public filterDraftValue: unknown = '';
  public filterDraftSecondaryValue: unknown = '';

  public showColumnManager: boolean = false;
  public showExportMenu: boolean = false;
  public activeActionMenuRowKey: unknown = null;

  public jumpToPageInput: number = 1;
  public focusedRowIndex: number = -1;

  // Column Resizing state
  public isResizing: boolean = false;
  private resizingColKey: string | null = null;
  private resizeStartX: number = 0;
  private resizeStartWidth: number = 0;

  private readonly subs = new Subscription();

  // ==========================================
  // Computed Properties for Template
  // ==========================================
  public readonly isVirtualScroll = computed(() => {
    return this.config?.scrollMode === 'virtual';
  });

  public readonly isInfiniteScroll = computed(() => {
    return this.config?.scrollMode === 'infinite';
  });

  public readonly virtualItemSize = computed(() => {
    if (this.config?.virtualItemSize) return this.config.virtualItemSize;
    const density = this.state.density();
    if (density === 'compact') return 38;
    if (density === 'comfortable') return 56;
    return 46;
  });

  public readonly totalPages = computed(() => {
    const total = this.state.effectiveTotalCount();
    const size = this.state.pageSize();
    if (!total || !size) return 1;
    return Math.ceil(total / size);
  });

  public readonly pageNumbers = computed(() => {
    const current = this.state.pageIndex() + 1;
    const total = this.totalPages();
    const pages: (number | string)[] = [];

    if (total <= 7) {
      for (let i = 1; i <= total; i++) pages.push(i);
    } else {
      pages.push(1);
      if (current > 3) pages.push('...');

      const start = Math.max(2, current - 1);
      const end = Math.min(total - 1, current + 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (current < total - 2) pages.push('...');
      pages.push(total);
    }

    return pages;
  });

  // ==========================================
  // Lifecycle Hooks
  // ==========================================
  ngOnInit(): void {
    if (this.config) {
      this.state.initialize(this.config, this.data || []);
    }

    // Subscribe to state lazy load trigger
    this.subs.add(
      this.state.lazyLoadTrigger$.subscribe((event) => {
        this.lazyLoad.emit(event);
      }),
    );
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['config'] && !changes['config'].firstChange) {
      this.state.initialize(this.config, this.data || []);
    }

    if (changes['data'] && !changes['data'].firstChange) {
      this.state.updateData(this.data, this.totalCount, this.hasMore, this.nextCursor);
    }

    if (changes['loading']) {
      this.state.loading.set(this.loading);
    }

    if (changes['error']) {
      this.state.error.set(this.error);
    }

    if (changes['totalCount'] && this.totalCount !== undefined) {
      this.state.totalCount.set(this.totalCount);
    }
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  // ==========================================
  // Sorting
  // ==========================================
  public handleHeaderSort(col: TableColumn<T>, event: MouseEvent): void {
    if (col.sortable === false || this.isResizing) return;
    const isMulti = event.shiftKey;
    this.state.toggleSort(col.key, isMulti);
    this.sortChange.emit(this.state.sortState());
  }

  public getSortDirection(colKey: string): SortDirection {
    return this.state.getColumnSort(colKey)?.direction || null;
  }

  public getSortPriority(colKey: string): number | undefined {
    const sorts = this.state.sortState();
    if (sorts.length <= 1) return undefined;
    return this.state.getColumnSort(colKey)?.priority;
  }

  // ==========================================
  // Column Resizing via Mouse
  // ==========================================
  public onResizeStart(col: TableColumn<T>, event: MouseEvent): void {
    event.stopPropagation();
    event.preventDefault();

    this.isResizing = true;
    this.resizingColKey = col.key;
    this.resizeStartX = event.clientX;

    const currentWidth = this.state.columnWidths()[col.key];
    this.resizeStartWidth = currentWidth
      ? currentWidth
      : typeof col.width === 'number'
        ? col.width
        : parseInt(String(col.width || 150), 10) || 150;
  }

  @HostListener('document:mousemove', ['$event'])
  public onResizeMove(event: MouseEvent): void {
    if (!this.isResizing || !this.resizingColKey) return;
    const deltaX = event.clientX - this.resizeStartX;
    const newWidth = Math.max(50, this.resizeStartWidth + deltaX);
    this.state.setColumnWidth(this.resizingColKey, newWidth);
  }

  @HostListener('document:mouseup')
  public onResizeEnd(): void {
    if (this.isResizing) {
      this.isResizing = false;
      this.resizingColKey = null;
    }
  }

  // ==========================================
  // Column Reordering (CDK Drag & Drop)
  // ==========================================
  public onColumnDrop(event: CdkDragDrop<TableColumn<T>[]>): void {
    if (event.previousIndex === event.currentIndex) return;

    const visibleCols = this.state.renderedColumns();
    const movedCol = visibleCols[event.previousIndex];

    this.state.reorderColumns(event.previousIndex, event.currentIndex);
    this.columnReorder.emit({
      previousIndex: event.previousIndex,
      currentIndex: event.currentIndex,
      column: movedCol,
      newOrder: this.state.columnOrder(),
    });
  }

  // ==========================================
  // Row Reordering (CDK Drag & Drop)
  // ==========================================
  public onRowDrop(event: CdkDragDrop<T[]>): void {
    if (event.previousIndex === event.currentIndex) return;

    const rows = this.state.visibleRows();
    const movedRow = rows[event.previousIndex];

    this.state.reorderRows(event.previousIndex, event.currentIndex);
    this.rowReorder.emit({
      previousIndex: event.previousIndex,
      currentIndex: event.currentIndex,
      row: movedRow,
      reorderedData: this.state.rawData(),
    });
  }

  // ==========================================
  // Row Selection & Actions
  // ==========================================
  public onRowClicked(row: T, index: number, event: MouseEvent): void {
    if ((event.target as HTMLElement)?.closest('.cell-editing-active')) {
      return;
    }
    this.focusedRowIndex = index;
    this.rowClick.emit({ row, index, event });
  }

  public onRowDoubleClicked(row: T, index: number, event: MouseEvent): void {
    this.rowDblClick.emit({ row, index, event });
  }

  public handleRowSelectCheckbox(row: T, event: Event): void {
    event.stopPropagation();
    this.state.toggleRowSelection(row);
    this.rowSelect.emit({
      selectedRows: this.state.selectedRows(),
    });
  }

  public handleSelectAllCheckbox(event: Event): void {
    event.stopPropagation();
    this.state.toggleSelectCurrentPage();
    this.rowSelect.emit({
      selectedRows: this.state.selectedRows(),
    });
  }

  public handleSelectAllAcrossPages(flag: boolean): void {
    this.state.selectAllAcrossPages(flag);
    this.rowSelect.emit({
      selectedRows: this.state.selectedRows(),
    });
  }

  public triggerBulkAction(actionId: string): void {
    const selected = this.state.selectedRows();
    const action = this.config.bulkActions?.find((a) => a.id === actionId);
    if (action) {
      if (action.confirmMessage) {
        if (confirm(action.confirmMessage)) {
          action.action(selected);
          this.bulkAction.emit({ actionId, selectedRows: selected });
        }
      } else {
        action.action(selected);
        this.bulkAction.emit({ actionId, selectedRows: selected });
      }
    }
  }

  public toggleActionMenu(rowKey: unknown, event: MouseEvent): void {
    event.stopPropagation();
    this.activeActionMenuRowKey = this.activeActionMenuRowKey === rowKey ? null : rowKey;
  }

  @HostListener('document:click', ['$event'])
  public closeDropdowns(event?: MouseEvent): void {
    if (event) {
      const target = event.target as HTMLElement;
      if (target?.closest('.column-manager-menu, .export-menu, .filter-popover-menu')) {
        return;
      }
    }
    this.activeActionMenuRowKey = null;
    this.showColumnManager = false;
    this.showExportMenu = false;
    this.activeFilterColumn = null;
  }

  public handleRowAction(action: TableRowAction<T>, row: T, event: MouseEvent): void {
    event.stopPropagation();
    this.activeActionMenuRowKey = null;
    if (action.isDisabled && action.isDisabled(row)) return;
    action.action(row);
    this.rowAction.emit({ action, row });
  }

  // ==========================================
  // Filtering
  // ==========================================
  public openFilterPopover(col: TableColumn<T>, event: MouseEvent): void {
    event.stopPropagation();
    this.activeFilterColumn = this.activeFilterColumn?.key === col.key ? null : col;
    if (this.activeFilterColumn) {
      const existing = this.state.filters()[col.key];
      this.filterDraftOperator = existing?.operator || col.defaultFilterOperator || 'contains';
      this.filterDraftValue = existing?.value !== undefined ? existing.value : '';
      this.filterDraftSecondaryValue =
        existing?.secondaryValue !== undefined ? existing.secondaryValue : '';
    }
  }

  public applyFilter(col: TableColumn<T>): void {
    this.state.setColumnFilter(
      col.key,
      this.filterDraftOperator,
      this.filterDraftValue,
      this.filterDraftSecondaryValue,
    );
    this.activeFilterColumn = null;
    this.filterChange.emit(this.state.filters());
  }

  public clearFilter(col: TableColumn<T>): void {
    this.state.removeColumnFilter(col.key);
    this.filterDraftValue = '';
    this.filterDraftSecondaryValue = '';
    this.activeFilterColumn = null;
    this.filterChange.emit(this.state.filters());
  }

  public removeFilterChip(chip: ActiveFilterChip): void {
    this.state.removeColumnFilter(chip.key);
    this.filterChange.emit(this.state.filters());
  }

  public clearAllFilters(): void {
    this.state.clearAllFilters();
    this.filterChange.emit(this.state.filters());
  }

  // ==========================================
  // Inline Cell Editing
  // ==========================================
  public onCellDblClick(row: T, col: TableColumn<T>, event: MouseEvent): void {
    if (!col.editable) return;
    event.stopPropagation();
    this.state.startCellEdit(row, col);
    setTimeout(() => {
      const input =
        this.tableContainer?.nativeElement.querySelector<HTMLInputElement>('.cell-edit-input');
      input?.focus();
    });
  }

  public isEditing(rowKey: unknown, colKey: string): boolean {
    const edit = this.state.editingCell();
    return edit?.rowKey === rowKey && edit?.colKey === colKey;
  }

  public onCellEditInput(event: Event, row: T, col: TableColumn<T>): void {
    const target = event.target as HTMLInputElement;
    this.state.updateCellEditValue(target.value, row, col);
  }

  public commitCellEdit(row: T, col: TableColumn<T>): void {
    const result = this.state.commitCellEdit(row, col);
    if (result.success) {
      this.cellEdit.emit({
        row,
        column: col,
        oldValue: result.oldValue,
        newValue: result.newValue,
      });
    }
  }

  public cancelCellEdit(): void {
    this.state.cancelCellEdit();
  }

  // ==========================================
  // Pagination & Navigation
  // ==========================================
  public onPageChange(pageIndex: number): void {
    this.state.setPage(pageIndex);
    this.jumpToPageInput = pageIndex + 1;
    this.paginationChange.emit({
      pageIndex: this.state.pageIndex(),
      pageSize: this.state.pageSize(),
      totalItems: this.state.effectiveTotalCount(),
    });
  }

  public onPageSizeChange(size: number): void {
    this.state.setPageSize(size);
    this.paginationChange.emit({
      pageIndex: this.state.pageIndex(),
      pageSize: this.state.pageSize(),
      totalItems: this.state.effectiveTotalCount(),
    });
  }

  public onJumpToPage(): void {
    const target = Number(this.jumpToPageInput);
    if (!isNaN(target) && target >= 1 && target <= this.totalPages()) {
      this.onPageChange(target - 1);
    } else {
      this.jumpToPageInput = this.state.pageIndex() + 1;
    }
  }

  // ==========================================
  // Export Handling
  // ==========================================
  public triggerExport(
    format: TableExportFormat,
    scope: 'all' | 'selected' | 'current-page' = 'all',
  ): void {
    this.showExportMenu = false;
    const options: TableExportOptions = {
      filename: `${(this.config?.title || 'table').toLowerCase().replace(/\s+/g, '_')}_export.${format === 'xlsx' ? 'xls' : format}`,
      format,
      scope,
      title: this.config?.title || 'Table Data',
    };
    this.state.exportData(options);
  }

  // ==========================================
  // Density & View Controls
  // ==========================================
  public toggleDensity(): void {
    const current = this.state.density();
    if (current === 'standard') this.state.setDensity('compact');
    else if (current === 'compact') this.state.setDensity('comfortable');
    else this.state.setDensity('standard');
  }

  // ==========================================
  // Keyboard Navigation & Accessibility
  // ==========================================
  @HostListener('keydown', ['$event'])
  public handleKeyboardNavigation(event: KeyboardEvent): void {
    const rows = this.state.visibleRows();
    if (!rows.length) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.focusedRowIndex = Math.min(this.focusedRowIndex + 1, rows.length - 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.focusedRowIndex = Math.max(this.focusedRowIndex - 1, 0);
    } else if (event.key === ' ' && this.focusedRowIndex >= 0) {
      // Space toggles selection
      event.preventDefault();
      const row = rows[this.focusedRowIndex];
      if (row) {
        this.state.toggleRowSelection(row);
        this.rowSelect.emit({ selectedRows: this.state.selectedRows() });
      }
    } else if (event.key === 'Enter' && this.focusedRowIndex >= 0) {
      // Enter toggles detail expand or clicks row
      event.preventDefault();
      const row = rows[this.focusedRowIndex];
      if (row) {
        if (this.config?.expandableRows) {
          this.state.toggleRowExpand(row);
        }
        this.rowClick.emit({ row, index: this.focusedRowIndex, event });
      }
    }
  }

  // ==========================================
  // Value & Style Helpers
  // ==========================================
  public getCellValue(row: T, col: TableColumn<T>): unknown {
    return this.state.getNestedValue(row, col.key);
  }

  public getDateCellValue(row: T, col: TableColumn<T>): string | number | Date | null {
    const val = this.getCellValue(row, col);
    if (val instanceof Date || typeof val === 'string' || typeof val === 'number') {
      return val;
    }
    return null;
  }

  public getCurrencyCellValue(row: T, col: TableColumn<T>): number | string | null {
    const val = this.getCellValue(row, col);
    if (typeof val === 'number' || typeof val === 'string') {
      return val;
    }
    return null;
  }

  public getFormattedValue(row: T, col: TableColumn<T>): string {
    const val = this.getCellValue(row, col);
    if (col.formatter) {
      return col.formatter(val, row);
    }
    if (val === null || val === undefined) return '';
    return String(val);
  }

  public getBadgeConfig(row: T, col: TableColumn<T>): TableStatusConfig {
    if (col.badgeConfig) {
      return col.badgeConfig(this.getCellValue(row, col), row);
    }
    const val = String(this.getCellValue(row, col));
    return {
      label: val,
      variant: 'neutral',
    };
  }

  public getRowClasses(row: T, index: number): string {
    let classes = 'transition-colors ';

    // Hoverable
    if (this.config?.hoverable !== false) {
      classes += 'hover:bg-blue-50/40 ';
    }

    // Zebra striping
    if (this.config?.striped && index % 2 === 1) {
      classes += 'bg-slate-50/30 ';
    }

    // Selected highlight
    if (this.state.isRowSelected(row)) {
      classes += 'bg-blue-50/60 font-medium ';
    }

    // Focused row keyboard indicator
    if (this.focusedRowIndex === index) {
      classes += 'ring-1 ring-inset ring-blue-400 ';
    }

    // Custom row class
    if (this.config?.rowClass) {
      classes += this.config.rowClass(row, index) + ' ';
    }

    return classes;
  }

  public getCellClasses(row: T, col: TableColumn<T>): string {
    let classes = '';

    if (col.cellClass) {
      if (typeof col.cellClass === 'function') {
        classes += col.cellClass(row, this.getCellValue(row, col)) + ' ';
      } else {
        classes += col.cellClass + ' ';
      }
    }

    if (col.align === 'right') classes += 'text-right ';
    else if (col.align === 'center') classes += 'text-center ';
    else classes += 'text-left ';

    return classes;
  }

  public getColumnWidthStyle(col: TableColumn<T>): string {
    const w = this.state.columnWidths()[col.key];
    if (w) return `${w}px`;
    if (typeof col.width === 'number') return `${col.width}px`;
    if (typeof col.width === 'string') return col.width;
    return 'auto';
  }

  public getStickyLeftStyle(col: TableColumn<T>): string | null {
    if (col.pinned !== 'left') return null;
    const offset = this.state.pinnedLeftOffsets()[col.key] || 0;
    return `${offset}px`;
  }

  public getStickyRightStyle(col: TableColumn<T>): string | null {
    if (col.pinned !== 'right') return null;
    const offset = this.state.pinnedRightOffsets()[col.key] || 0;
    return `${offset}px`;
  }

  public getLinkUrl(row: T, col: TableColumn<T>): string {
    if (!col.linkConfig) return '#';
    if (typeof col.linkConfig.url === 'function') {
      return col.linkConfig.url(this.getCellValue(row, col), row);
    }
    return col.linkConfig.url || '#';
  }

  public getLinkText(row: T, col: TableColumn<T>): string {
    if (col.linkConfig?.text) {
      if (typeof col.linkConfig.text === 'function') {
        return col.linkConfig.text(this.getCellValue(row, col), row);
      }
      return col.linkConfig.text;
    }
    return this.getFormattedValue(row, col);
  }

  public getCustomTemplate(col: TableColumn<T>): TemplateRef<unknown> | null {
    if (!col.cellTemplate) return null;
    if (typeof col.cellTemplate === 'object') {
      return col.cellTemplate as TemplateRef<unknown>;
    }
    if (typeof col.cellTemplate === 'string' && this.customTemplates[col.cellTemplate]) {
      return this.customTemplates[col.cellTemplate];
    }
    return null;
  }

  public isColumnFilterable(col: TableColumn<T>): boolean {
    if (this.config?.showColumnFilters === false) return false;
    return !!col.filterable;
  }

  public onRetryError(): void {
    this.config?.errorState?.onRetry?.();
  }

  public onEmptyAction(): void {
    this.config?.emptyState?.onAction?.();
  }

  // ==========================================
  // Zero-Template Helper Methods (Avatar & Progress)
  // ==========================================
  public avatarLoadErrors = new Set<string>();

  public onAvatarError(url: string | undefined): void {
    if (url) {
      this.avatarLoadErrors.add(url);
    }
  }

  public isAvatarImageFailed(url: string | undefined): boolean {
    return !url || this.avatarLoadErrors.has(url);
  }

  public getAvatarData(
    row: T,
    col: TableColumn<T>,
  ): {
    imageUrl?: string;
    title: string;
    subtitle?: string;
    initials: string;
    size: 'sm' | 'md' | 'lg';
    shape: 'circle' | 'rounded';
    initialsColorClass: string;
  } {
    const config = col.avatarConfig;
    let imageUrl: string | undefined;
    if (config?.imageUrl) {
      imageUrl = config.imageUrl(row);
    } else if (config?.imageField) {
      imageUrl = this.state.getNestedValue(row, config.imageField) as string | undefined;
    } else {
      const val = this.getCellValue(row, col);
      if (
        typeof val === 'string' &&
        (val.startsWith('http') || val.startsWith('/') || val.startsWith('data:'))
      ) {
        imageUrl = val;
      }
    }

    let title = '';
    if (config?.title) {
      title = config.title(row);
    } else if (config?.titleField) {
      title = String(this.state.getNestedValue(row, config.titleField) ?? '');
    } else {
      title = String(this.getCellValue(row, col) ?? '');
    }

    let subtitle: string | undefined;
    if (config?.subtitle) {
      subtitle = config.subtitle(row);
    } else if (config?.subtitleField) {
      const subVal = this.state.getNestedValue(row, config.subtitleField);
      if (subVal !== undefined && subVal !== null) {
        subtitle = String(subVal);
      }
    }

    let initials = '';
    if (typeof config?.fallbackInitials === 'function') {
      initials = config.fallbackInitials(row);
    } else if (typeof config?.fallbackInitials === 'string') {
      initials = config.fallbackInitials;
    } else if (title) {
      const parts = title.trim().split(/\s+/);
      if (parts.length >= 2) {
        initials = (parts[0][0] + parts[1][0]).toUpperCase();
      } else if (parts[0].length >= 2) {
        initials = parts[0].substring(0, 2).toUpperCase();
      } else {
        initials = parts[0].toUpperCase();
      }
    }

    const palette = [
      'bg-indigo-100 text-indigo-700',
      'bg-sky-100 text-sky-700',
      'bg-emerald-100 text-emerald-700',
      'bg-amber-100 text-amber-700',
      'bg-purple-100 text-purple-700',
      'bg-rose-100 text-rose-700',
    ];
    let hash = 0;
    for (let i = 0; i < title.length; i++) {
      hash = (hash + title.charCodeAt(i)) % palette.length;
    }
    const initialsColorClass =
      config?.initialsColorClass || palette[hash] || 'bg-slate-100 text-slate-700';

    return {
      imageUrl,
      title,
      subtitle,
      initials: initials || '?',
      size: config?.size || 'sm',
      shape: config?.shape || 'circle',
      initialsColorClass,
    };
  }

  public getProgressData(
    row: T,
    col: TableColumn<T>,
  ): {
    percentage: number;
    displayValue: string;
    variant: 'primary' | 'success' | 'warning' | 'danger' | 'info';
    height: number;
  } {
    const config = col.progressConfig;
    const rawVal = Number(this.getCellValue(row, col)) || 0;
    const min = config?.min ?? 0;
    const max = config?.max ?? 100;
    const clamped = Math.max(min, Math.min(max, rawVal));
    const percentage = max > min ? Math.round(((clamped - min) / (max - min)) * 100) : 0;

    let variant: 'primary' | 'success' | 'warning' | 'danger' | 'info' = 'primary';
    if (typeof config?.variant === 'function') {
      variant = config.variant(rawVal, row);
    } else if (config?.variant) {
      variant = config.variant;
    } else if (config?.thresholds && config.thresholds.length > 0) {
      const sorted = [...config.thresholds].sort((a, b) => b.value - a.value);
      const match = sorted.find((t) => percentage >= t.value);
      variant = match ? match.variant : 'primary';
    } else {
      if (percentage >= 70) variant = 'success';
      else if (percentage >= 40) variant = 'warning';
      else variant = 'danger';
    }

    let displayValue = `${percentage}%`;
    if (config?.formatValue) {
      displayValue = config.formatValue(rawVal, row);
    }

    return {
      percentage,
      displayValue,
      variant,
      height: config?.height || 6,
    };
  }
}
