import { Injectable, computed, signal, OnDestroy } from '@angular/core';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import {
  ActiveFilterChip,
  ColumnFilter,
  FilterOperator,
  SortState,
  TableColumn,
  TableColumnPinned,
  TableConfig,
  TableDensity,
  TableExportOptions,
  TableLazyLoadEvent,
  TableLazyLoadResponse,
  TableUserPreferences,
} from './global-table.models';

export interface EditingCellState {
  rowKey: string | number;
  colKey: string;
  originalValue: unknown;
  currentValue: unknown;
  error: string | null;
}

@Injectable()
export class GlobalTableStateService<T = Record<string, unknown>> implements OnDestroy {
  // --- Core State Signals ---
  public readonly config = signal<TableConfig<T> | null>(null);
  public readonly rawColumns = signal<TableColumn<T>[]>([]);
  public readonly rawData = signal<T[]>([]);
  public readonly loading = signal<boolean>(false);
  public readonly inlineLoading = signal<boolean>(false);
  public readonly error = signal<string | null>(null);

  // --- Sorting & Filtering Signals ---
  public readonly sortState = signal<SortState[]>([]);
  public readonly filters = signal<Record<string, ColumnFilter>>({});
  public readonly globalSearch = signal<string>('');

  // --- Selection & Expansion Signals ---
  public readonly selectedRowKeys = signal<Set<string | number>>(new Set());
  public readonly isAllSelectedAcrossPages = signal<boolean>(false);
  public readonly expandedRowKeys = signal<Set<string | number>>(new Set());

  // --- Pagination Signals ---
  public readonly pageIndex = signal<number>(0);
  public readonly pageSize = signal<number>(10);
  public readonly totalCount = signal<number>(0);

  // --- Layout, Column & Density Signals ---
  public readonly density = signal<TableDensity>('standard');
  public readonly columnOrder = signal<string[]>([]);
  public readonly columnVisibility = signal<Record<string, boolean>>({});
  public readonly columnWidths = signal<Record<string, number>>({});
  public readonly columnPinnedState = signal<Record<string, TableColumnPinned>>({});

  // --- Infinite Scroll & Cursor Signals ---
  public readonly hasMore = signal<boolean>(true);
  public readonly nextCursor = signal<string | undefined>(undefined);

  // --- Inline Editing Signal ---
  public readonly editingCell = signal<EditingCellState | null>(null);

  // --- RxJS Subjects for Debounced Triggers ---
  public readonly searchSubject$ = new Subject<string>();
  public readonly filterSubject$ = new Subject<Record<string, ColumnFilter>>();
  public readonly lazyLoadTrigger$ = new Subject<TableLazyLoadEvent>();

  // --- Cache and In-flight Management ---
  private readonly chunkCache = new Map<string, TableLazyLoadResponse<T>>();
  private inFlightKey: string | null = null;
  private readonly subscriptions = new Subscription();

  // --- Default preferences snapshot for reset ---
  private defaultPreferences: TableUserPreferences | null = null;

  constructor() {
    // Setup debounced global search
    this.subscriptions.add(
      this.searchSubject$.pipe(debounceTime(350), distinctUntilChanged()).subscribe((term) => {
        this.globalSearch.set(term);
        this.pageIndex.set(0);
        this.triggerLazyLoad();
      }),
    );

    // Setup debounced column filters
    this.subscriptions.add(
      this.filterSubject$.pipe(debounceTime(350)).subscribe((filters) => {
        this.filters.set({ ...filters });
        this.pageIndex.set(0);
        this.triggerLazyLoad();
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    this.chunkCache.clear();
  }

  // ==========================================
  // Computed Properties
  // ==========================================

  /**
   * Safe Row Key resolver
   */
  public readonly rowKeyProp = computed<string>(() => {
    return this.config()?.rowKey || 'id';
  });

  /**
   * Resolved columns with persisted widths, visibility, order, and pinning
   */
  public readonly allColumns = computed<TableColumn<T>[]>(() => {
    const raw = this.rawColumns();
    const order = this.columnOrder();
    const visibility = this.columnVisibility();
    const widths = this.columnWidths();
    const pinned = this.columnPinnedState();

    if (!raw.length) return [];

    // Map by key for fast lookup
    const map = new Map<string, TableColumn<T>>();
    raw.forEach((col) => map.set(col.key, col));

    // Arrange according to order array (or fallback to original)
    const orderedKeys = order.length ? order : raw.map((c) => c.key);
    const result: TableColumn<T>[] = [];

    // Add ordered ones
    orderedKeys.forEach((key) => {
      const col = map.get(key);
      if (col) {
        result.push({
          ...col,
          visible: visibility[key] !== undefined ? visibility[key] : col.visible !== false,
          width: widths[key] !== undefined ? widths[key] : col.width,
          pinned: pinned[key] !== undefined ? pinned[key] : (col.pinned ?? false),
        });
      }
    });

    // Add any missing columns that weren't in order
    raw.forEach((col) => {
      if (!orderedKeys.includes(col.key)) {
        result.push({
          ...col,
          visible: visibility[col.key] !== undefined ? visibility[col.key] : col.visible !== false,
          width: widths[col.key] !== undefined ? widths[col.key] : col.width,
          pinned: pinned[col.key] !== undefined ? pinned[col.key] : (col.pinned ?? false),
        });
      }
    });

    return result;
  });

  /**
   * Only visible columns
   */
  public readonly visibleColumns = computed<TableColumn<T>[]>(() => {
    return this.allColumns().filter((c) => c.visible !== false);
  });

  /**
   * Columns grouped by pinning for sticky header/cells
   */
  public readonly pinnedLeftColumns = computed<TableColumn<T>[]>(() => {
    return this.visibleColumns().filter((c) => c.pinned === 'left');
  });

  public readonly pinnedRightColumns = computed<TableColumn<T>[]>(() => {
    return this.visibleColumns().filter((c) => c.pinned === 'right');
  });

  public readonly unpinnedColumns = computed<TableColumn<T>[]>(() => {
    return this.visibleColumns().filter((c) => !c.pinned);
  });

  /**
   * Display order of columns: pinned left -> unpinned -> pinned right
   */
  public readonly renderedColumns = computed<TableColumn<T>[]>(() => {
    return [...this.pinnedLeftColumns(), ...this.unpinnedColumns(), ...this.pinnedRightColumns()];
  });

  /**
   * Calculate cumulative pixel offsets for sticky left columns
   */
  public readonly pinnedLeftOffsets = computed<Record<string, number>>(() => {
    const leftCols = this.pinnedLeftColumns();
    const offsets: Record<string, number> = {};
    let runningLeft = 0;

    // Account for row numbering / checkbox column width if shown
    if (this.config()?.selectionMode && this.config()?.selectionMode !== 'none') {
      runningLeft += 48; // Checkbox column width
    }
    if (this.config()?.showRowNumbers) {
      runningLeft += 48; // Index column width
    }

    leftCols.forEach((col) => {
      offsets[col.key] = runningLeft;
      const colW =
        typeof col.width === 'number' ? col.width : parseInt(String(col.width || 150), 10) || 150;
      runningLeft += colW;
    });

    return offsets;
  });

  /**
   * Calculate cumulative pixel offsets for sticky right columns
   */
  public readonly pinnedRightOffsets = computed<Record<string, number>>(() => {
    const rightCols = this.pinnedRightColumns();
    const offsets: Record<string, number> = {};
    let runningRight = 0;

    // If row actions menu exists, it might be right-pinned as well
    if (this.config()?.rowActions?.length) {
      runningRight += 56;
    }

    // Traverse right columns from right to left
    for (let i = rightCols.length - 1; i >= 0; i--) {
      const col = rightCols[i];
      offsets[col.key] = runningRight;
      const colW =
        typeof col.width === 'number' ? col.width : parseInt(String(col.width || 150), 10) || 150;
      runningRight += colW;
    }

    return offsets;
  });

  /**
   * Active filter chips for display in the filter bar
   */
  public readonly activeFilterChips = computed<ActiveFilterChip[]>(() => {
    const currentFilters = this.filters();
    const cols = this.rawColumns();
    const colMap = new Map(cols.map((c) => [c.key, c.label]));

    const chips: ActiveFilterChip[] = [];
    Object.entries(currentFilters).forEach(([key, filter]) => {
      if (filter.value !== null && filter.value !== undefined && filter.value !== '') {
        const label = colMap.get(key) || key;
        let displayValue = String(filter.value);

        if (filter.operator === 'between' && filter.secondaryValue !== undefined) {
          displayValue = `${filter.value} - ${filter.secondaryValue}`;
        } else if (Array.isArray(filter.value)) {
          displayValue = filter.value.join(', ');
        }

        chips.push({
          key,
          columnLabel: label,
          operator: filter.operator,
          displayValue,
          rawValue: filter.value,
        });
      }
    });

    return chips;
  });

  /**
   * Client-side filtered and sorted data (used when lazy === false)
   */
  public readonly processedData = computed<T[]>(() => {
    const isLazy = this.config()?.lazy ?? false;
    let items = [...this.rawData()];

    if (isLazy) {
      return items;
    }

    // 1. Apply Global Search
    const search = this.globalSearch().trim().toLowerCase();
    if (search) {
      const searchFields = this.config()?.globalSearch?.fields;
      const cols = this.rawColumns();

      items = items.filter((row) => {
        if (searchFields && searchFields.length > 0) {
          return searchFields.some((field) => {
            const val = this.getNestedValue(row, field);
            return val !== null && val !== undefined && String(val).toLowerCase().includes(search);
          });
        }
        // Otherwise search all column keys
        return cols.some((col) => {
          const val = this.getNestedValue(row, col.key);
          return val !== null && val !== undefined && String(val).toLowerCase().includes(search);
        });
      });
    }

    // 2. Apply Column Filters
    const currentFilters = this.filters();
    Object.entries(currentFilters).forEach(([key, filter]) => {
      if (filter.value === null || filter.value === undefined || filter.value === '') return;

      items = items.filter((row) => {
        const cellValue = this.getNestedValue(row, key);
        return this.matchFilter(cellValue, filter);
      });
    });

    // 3. Apply Sorting
    const sorts = this.sortState();
    if (sorts.length > 0) {
      items.sort((a, b) => {
        for (const sort of sorts) {
          if (!sort.direction) continue;
          const valA = this.getNestedValue(a, sort.key);
          const valB = this.getNestedValue(b, sort.key);
          const comparison = this.compareValues(valA, valB);
          if (comparison !== 0) {
            return sort.direction === 'asc' ? comparison : -comparison;
          }
        }
        return 0;
      });
    }

    return items;
  });

  /**
   * Effective Total Count
   */
  public readonly effectiveTotalCount = computed<number>(() => {
    const isLazy = this.config()?.lazy ?? false;
    if (isLazy) {
      return this.totalCount();
    }
    return this.processedData().length;
  });

  /**
   * Visible rows for current page or virtual scroll
   */
  public readonly visibleRows = computed<T[]>(() => {
    const isLazy = this.config()?.lazy ?? false;
    const pagination = this.config()?.pagination;
    const scrollMode = this.config()?.scrollMode ?? 'standard';
    const data = this.processedData();

    if (isLazy || scrollMode === 'virtual' || scrollMode === 'infinite' || !pagination) {
      return data;
    }

    const start = this.pageIndex() * this.pageSize();
    const end = start + this.pageSize();
    return data.slice(start, end);
  });

  /**
   * Selection helpers
   */
  public readonly selectedRows = computed<T[]>(() => {
    if (this.isAllSelectedAcrossPages()) {
      return this.processedData();
    }
    const keys = this.selectedRowKeys();
    const keyProp = this.rowKeyProp();
    return this.rawData().filter((row) =>
      keys.has(this.getNestedValue(row, keyProp) as string | number),
    );
  });

  public readonly isAllCurrentPageSelected = computed<boolean>(() => {
    const rows = this.visibleRows();
    if (!rows.length) return false;
    if (this.isAllSelectedAcrossPages()) return true;

    const keys = this.selectedRowKeys();
    const keyProp = this.rowKeyProp();
    return rows.every((row) => keys.has(this.getNestedValue(row, keyProp) as string | number));
  });

  public readonly isPartiallySelected = computed<boolean>(() => {
    if (this.isAllSelectedAcrossPages()) return false;
    const rows = this.visibleRows();
    if (!rows.length) return false;

    const keys = this.selectedRowKeys();
    const keyProp = this.rowKeyProp();
    const selectedOnPage = rows.filter((row) =>
      keys.has(this.getNestedValue(row, keyProp) as string | number),
    ).length;
    return selectedOnPage > 0 && selectedOnPage < rows.length;
  });

  /**
   * Formatted record count summary (e.g., "Showing 1-25 of 500")
   */
  public readonly recordRangeText = computed<string>(() => {
    const total = this.effectiveTotalCount();
    if (total === 0) return 'Showing 0 records';

    const scrollMode = this.config()?.scrollMode ?? 'standard';
    if (scrollMode === 'infinite' || scrollMode === 'virtual') {
      return `Showing ${this.processedData().length} of ${total} records`;
    }

    const start = this.pageIndex() * this.pageSize() + 1;
    const end = Math.min((this.pageIndex() + 1) * this.pageSize(), total);
    return `Showing ${start}-${end} of ${total} records`;
  });

  // ==========================================
  // Initialization & Configuration
  // ==========================================

  public initialize(config: TableConfig<T>, initialData: T[] = []): void {
    this.config.set(config);
    this.rawColumns.set(config.columns || []);
    this.rawData.set(initialData || []);

    if (config.density) {
      this.density.set(config.density);
    }

    if (config.pagination) {
      this.pageSize.set(config.pagination.pageSize || 10);
      this.pageIndex.set(config.pagination.pageIndex || 0);
      if (config.pagination.totalItems !== undefined) {
        this.totalCount.set(config.pagination.totalItems);
      }
    }

    // Initialize column states
    const order: string[] = [];
    const visibility: Record<string, boolean> = {};
    const widths: Record<string, number> = {};
    const pinned: Record<string, TableColumnPinned> = {};

    config.columns.forEach((col) => {
      order.push(col.key);
      visibility[col.key] = col.visible !== false;
      if (col.width) {
        widths[col.key] =
          typeof col.width === 'number' ? col.width : parseInt(String(col.width), 10) || 150;
      }
      if (col.pinned) {
        pinned[col.key] = col.pinned;
      }
    });

    this.columnOrder.set(order);
    this.columnVisibility.set(visibility);
    this.columnWidths.set(widths);
    this.columnPinnedState.set(pinned);

    // Snapshot default preferences
    this.defaultPreferences = {
      columnOrder: [...order],
      columnVisibility: { ...visibility },
      columnWidths: { ...widths },
      sort: [],
      density: config.density || 'standard',
    };

    // Load persisted preferences if configured
    if (config.persistence) {
      this.loadPreferences();
    }
  }

  public updateData(data: T[], total?: number, hasMore?: boolean, nextCursor?: string): void {
    this.rawData.set(data || []);
    if (total !== undefined) {
      this.totalCount.set(total);
    }
    if (hasMore !== undefined) {
      this.hasMore.set(hasMore);
    }
    if (nextCursor !== undefined) {
      this.nextCursor.set(nextCursor);
    }
    this.loading.set(false);
    this.inlineLoading.set(false);
  }

  public appendData(chunk: T[], hasMore?: boolean, nextCursor?: string): void {
    this.rawData.update((curr) => [...curr, ...chunk]);
    if (hasMore !== undefined) {
      this.hasMore.set(hasMore);
    }
    if (nextCursor !== undefined) {
      this.nextCursor.set(nextCursor);
    }
    this.inlineLoading.set(false);
  }

  // ==========================================
  // Sorting Actions
  // ==========================================

  public toggleSort(columnKey: string, multi: boolean = false): void {
    const col = this.rawColumns().find((c) => c.key === columnKey);
    if (!col || col.sortable === false) return;

    this.sortState.update((current) => {
      const existingIndex = current.findIndex((s) => s.key === columnKey);

      if (!multi) {
        // Single sort mode
        if (existingIndex >= 0) {
          const currDir = current[existingIndex].direction;
          if (currDir === 'asc') return [{ key: columnKey, direction: 'desc', priority: 1 }];
          if (currDir === 'desc') return []; // cycle to unsorted
        }
        return [{ key: columnKey, direction: 'asc', priority: 1 }];
      } else {
        // Multi sort mode
        const updated = [...current];
        if (existingIndex >= 0) {
          const currDir = updated[existingIndex].direction;
          if (currDir === 'asc') {
            updated[existingIndex] = { ...updated[existingIndex], direction: 'desc' };
          } else if (currDir === 'desc') {
            updated.splice(existingIndex, 1);
          }
        } else {
          updated.push({ key: columnKey, direction: 'asc', priority: updated.length + 1 });
        }
        // Re-assign priorities
        return updated.map((item, idx) => ({ ...item, priority: idx + 1 }));
      }
    });

    this.savePreferences();
    this.triggerLazyLoad();
  }

  public getColumnSort(columnKey: string): SortState | undefined {
    return this.sortState().find((s) => s.key === columnKey);
  }

  // ==========================================
  // Filtering & Search Actions
  // ==========================================

  public onGlobalSearchInput(query: string): void {
    this.searchSubject$.next(query);
  }

  public clearGlobalSearch(): void {
    this.globalSearch.set('');
    this.searchSubject$.next('');
  }

  public setColumnFilter(
    key: string,
    operator: FilterOperator,
    value: unknown,
    secondaryValue?: unknown,
  ): void {
    const updated = { ...this.filters() };
    if (value === null || value === undefined || value === '') {
      delete updated[key];
    } else {
      updated[key] = { key, operator, value, secondaryValue };
    }
    this.filterSubject$.next(updated);
  }

  public removeColumnFilter(key: string): void {
    const updated = { ...this.filters() };
    delete updated[key];
    this.filterSubject$.next(updated);
  }

  public clearAllFilters(): void {
    this.filters.set({});
    this.globalSearch.set('');
    this.filterSubject$.next({});
    this.searchSubject$.next('');
  }

  // ==========================================
  // Selection Actions
  // ==========================================

  public toggleRowSelection(row: T): void {
    const keyProp = this.rowKeyProp();
    const key = this.getNestedValue(row, keyProp) as string | number;

    this.selectedRowKeys.update((keys) => {
      const copy = new Set(keys);
      if (copy.has(key)) {
        copy.delete(key);
      } else {
        const mode = this.config()?.selectionMode;
        if (mode === 'single') {
          copy.clear();
        }
        copy.add(key);
      }
      return copy;
    });

    this.isAllSelectedAcrossPages.set(false);
  }

  public toggleSelectCurrentPage(): void {
    const rows = this.visibleRows();
    const keyProp = this.rowKeyProp();
    const isAllSelected = this.isAllCurrentPageSelected();

    this.selectedRowKeys.update((keys) => {
      const copy = new Set(keys);
      if (isAllSelected) {
        rows.forEach((r) => copy.delete(this.getNestedValue(r, keyProp) as string | number));
      } else {
        rows.forEach((r) => copy.add(this.getNestedValue(r, keyProp) as string | number));
      }
      return copy;
    });

    this.isAllSelectedAcrossPages.set(false);
  }

  public selectAllAcrossPages(selectAll: boolean = true): void {
    this.isAllSelectedAcrossPages.set(selectAll);
    if (!selectAll) {
      this.selectedRowKeys.set(new Set());
    }
  }

  public clearSelection(): void {
    this.selectedRowKeys.set(new Set());
    this.isAllSelectedAcrossPages.set(false);
  }

  public isRowSelected(row: T): boolean {
    if (this.isAllSelectedAcrossPages()) return true;
    const keyProp = this.rowKeyProp();
    const key = this.getNestedValue(row, keyProp) as string | number;
    return this.selectedRowKeys().has(key);
  }

  // ==========================================
  // Row Expansion Actions
  // ==========================================

  public toggleRowExpand(row: T): void {
    const keyProp = this.rowKeyProp();
    const key = this.getNestedValue(row, keyProp) as string | number;

    this.expandedRowKeys.update((keys) => {
      const copy = new Set(keys);
      if (copy.has(key)) {
        copy.delete(key);
      } else {
        copy.add(key);
      }
      return copy;
    });
  }

  public isRowExpanded(row: T): boolean {
    const keyProp = this.rowKeyProp();
    const key = this.getNestedValue(row, keyProp) as string | number;
    return this.expandedRowKeys().has(key);
  }

  // ==========================================
  // Column Management Actions
  // ==========================================

  public toggleColumnVisibility(key: string, visible?: boolean): void {
    this.columnVisibility.update((current) => {
      const newVisibility = { ...current };
      newVisibility[key] = visible !== undefined ? visible : !newVisibility[key];
      return newVisibility;
    });
    this.savePreferences();
  }

  public setColumnWidth(key: string, width: number): void {
    const col = this.rawColumns().find((c) => c.key === key);
    let boundedWidth = width;

    if (col) {
      if (col.minWidth && boundedWidth < col.minWidth) boundedWidth = col.minWidth;
      if (col.maxWidth && boundedWidth > col.maxWidth) boundedWidth = col.maxWidth;
    }

    this.columnWidths.update((widths) => ({
      ...widths,
      [key]: boundedWidth,
    }));
    this.savePreferences();
  }

  public reorderColumns(previousIndex: number, currentIndex: number): void {
    this.columnOrder.update((order) => {
      const arr = [...order];
      const [moved] = arr.splice(previousIndex, 1);
      arr.splice(currentIndex, 0, moved);
      return arr;
    });
    this.savePreferences();
  }

  public pinColumn(key: string, pin: TableColumnPinned): void {
    this.columnPinnedState.update((current) => ({
      ...current,
      [key]: pin,
    }));
    this.savePreferences();
  }

  // ==========================================
  // Row Reordering
  // ==========================================

  public reorderRows(previousIndex: number, currentIndex: number): void {
    this.rawData.update((data) => {
      const arr = [...data];
      const [moved] = arr.splice(previousIndex, 1);
      arr.splice(currentIndex, 0, moved);
      return arr;
    });
  }

  // ==========================================
  // Density & View
  // ==========================================

  public setDensity(density: TableDensity): void {
    this.density.set(density);
    this.savePreferences();
  }

  // ==========================================
  // Pagination Actions
  // ==========================================

  public setPage(index: number): void {
    const maxPage = Math.ceil(this.effectiveTotalCount() / this.pageSize()) - 1;
    const target = Math.max(0, Math.min(index, maxPage));
    if (this.pageIndex() !== target) {
      this.pageIndex.set(target);
      this.triggerLazyLoad();
    }
  }

  public setPageSize(size: number): void {
    if (this.pageSize() !== size) {
      this.pageSize.set(size);
      this.pageIndex.set(0);
      this.triggerLazyLoad();
    }
  }

  public firstPage(): void {
    this.setPage(0);
  }

  public prevPage(): void {
    this.setPage(this.pageIndex() - 1);
  }

  public nextPage(): void {
    this.setPage(this.pageIndex() + 1);
  }

  public lastPage(): void {
    const maxPage = Math.ceil(this.effectiveTotalCount() / this.pageSize()) - 1;
    this.setPage(maxPage);
  }

  // ==========================================
  // Inline Cell Editing Lifecycle
  // ==========================================

  public startCellEdit(row: T, column: TableColumn<T>): void {
    if (!column.editable) return;

    const keyProp = this.rowKeyProp();
    const rowKey = this.getNestedValue(row, keyProp) as string | number;
    const cellValue = this.getNestedValue(row, column.key);

    this.editingCell.set({
      rowKey,
      colKey: column.key,
      originalValue: cellValue,
      currentValue: cellValue,
      error: null,
    });
  }

  public updateCellEditValue(newValue: unknown, row: T, column: TableColumn<T>): void {
    const current = this.editingCell();
    if (!current) return;

    let error: string | null = null;

    if (column.editConfig?.validator) {
      const result = column.editConfig.validator(newValue, row, column);
      if (typeof result === 'string') {
        error = result;
      } else if (typeof result === 'boolean' && !result) {
        error = 'Invalid value';
      } else if (result && typeof result === 'object' && !result.valid) {
        error = result.message || 'Invalid value';
      }
    }

    this.editingCell.set({
      ...current,
      currentValue: newValue,
      error,
    });
  }

  public commitCellEdit(
    row: T,
    column: TableColumn<T>,
  ): { success: boolean; oldValue: unknown; newValue: unknown } {
    const cell = this.editingCell();
    if (!cell || cell.error) return { success: false, oldValue: null, newValue: null };

    const oldValue = cell.originalValue;
    const newValue = cell.currentValue;

    // Mutate in local state
    this.setNestedValue(row, column.key, newValue);
    this.rawData.update((rows) => [...rows]);

    this.editingCell.set(null);
    return { success: true, oldValue, newValue };
  }

  public cancelCellEdit(): void {
    this.editingCell.set(null);
  }

  // ==========================================
  // Lazy Load & In-Flight Management
  // ==========================================

  public triggerLazyLoad(): void {
    if (!this.config()?.lazy) return;

    const event: TableLazyLoadEvent = {
      first: this.pageIndex() * this.pageSize(),
      rows: this.pageSize(),
      pageIndex: this.pageIndex(),
      sort: this.sortState(),
      filters: this.filters(),
      globalSearch: this.globalSearch(),
      cursor: this.nextCursor(),
    };

    const cacheKey = JSON.stringify(event);

    // Check chunk cache
    if (this.chunkCache.has(cacheKey)) {
      const cached = this.chunkCache.get(cacheKey)!;
      this.updateData(cached.data, cached.totalCount, cached.hasMore, cached.nextCursor);
      return;
    }

    // Prevent duplicate in-flight requests
    if (this.inFlightKey === cacheKey) {
      return;
    }

    this.inFlightKey = cacheKey;
    this.loading.set(true);
    this.lazyLoadTrigger$.next(event);
  }

  public cacheResponse(event: TableLazyLoadEvent, response: TableLazyLoadResponse<T>): void {
    const cacheKey = JSON.stringify(event);
    this.chunkCache.set(cacheKey, response);
    this.inFlightKey = null;
  }

  // ==========================================
  // Persistence Handling
  // ==========================================

  public savePreferences(): void {
    const persistence = this.config()?.persistence;
    if (!persistence || persistence.strategy === 'none') return;

    const prefs: TableUserPreferences = {
      columnOrder: this.columnOrder(),
      columnVisibility: this.columnVisibility(),
      columnWidths: this.columnWidths(),
      sort: this.sortState(),
      density: this.density(),
    };

    const storageKey = `tbl_pref_${persistence.key}`;

    try {
      if (persistence.strategy === 'localStorage') {
        localStorage.setItem(storageKey, JSON.stringify(prefs));
      } else if (persistence.strategy === 'sessionStorage') {
        sessionStorage.setItem(storageKey, JSON.stringify(prefs));
      }
    } catch {
      // Ignore storage quota or security errors
    }
  }

  public loadPreferences(): void {
    const persistence = this.config()?.persistence;
    if (!persistence || persistence.strategy === 'none') return;

    const storageKey = `tbl_pref_${persistence.key}`;
    let saved: TableUserPreferences | null = null;

    try {
      if (persistence.strategy === 'localStorage') {
        const item = localStorage.getItem(storageKey);
        if (item) saved = JSON.parse(item);
      } else if (persistence.strategy === 'sessionStorage') {
        const item = sessionStorage.getItem(storageKey);
        if (item) saved = JSON.parse(item);
      }
    } catch {
      // Ignore parsing errors
    }

    if (saved) {
      if (saved.columnOrder) this.columnOrder.set(saved.columnOrder);
      if (saved.columnVisibility) this.columnVisibility.set(saved.columnVisibility);
      if (saved.columnWidths) this.columnWidths.set(saved.columnWidths);
      if (saved.sort) this.sortState.set(saved.sort);
      if (saved.density) this.density.set(saved.density);
    }
  }

  public resetToDefaultPreferences(): void {
    if (!this.defaultPreferences) return;

    this.columnOrder.set([...this.defaultPreferences.columnOrder]);
    this.columnVisibility.set({ ...this.defaultPreferences.columnVisibility });
    this.columnWidths.set({ ...this.defaultPreferences.columnWidths });
    this.sortState.set([]);
    if (this.defaultPreferences.density) {
      this.density.set(this.defaultPreferences.density);
    }

    const persistence = this.config()?.persistence;
    if (persistence && persistence.strategy === 'localStorage') {
      localStorage.removeItem(`tbl_pref_${persistence.key}`);
    } else if (persistence && persistence.strategy === 'sessionStorage') {
      sessionStorage.removeItem(`tbl_pref_${persistence.key}`);
    }
  }

  // ==========================================
  // Built-in Export Handlers
  // ==========================================

  public exportData(options: TableExportOptions): void {
    const columnsToExport = this.visibleColumns().filter((c) => {
      if (options.columns?.length) return options.columns.includes(c.key);
      return c.type !== 'custom';
    });

    let rowsToExport: T[] = [];
    if (options.scope === 'selected') {
      rowsToExport = this.selectedRows();
    } else if (options.scope === 'current-page') {
      rowsToExport = this.visibleRows();
    } else {
      rowsToExport = this.processedData();
    }

    if (options.format === 'csv') {
      this.downloadCsv(rowsToExport, columnsToExport, options.filename || 'export.csv');
    } else if (options.format === 'xlsx') {
      this.downloadExcelXml(rowsToExport, columnsToExport, options.filename || 'export.xls');
    } else if (options.format === 'print' || options.format === 'pdf') {
      this.printTable(rowsToExport, columnsToExport, options.title || 'Table Export');
    }
  }

  private downloadCsv(rows: T[], cols: TableColumn<T>[], filename: string): void {
    const headers = cols.map((c) => `"${(c.label || c.key).replace(/"/g, '""')}"`).join(',');
    const lines = rows.map((row) =>
      cols
        .map((col) => {
          let val = this.getNestedValue(row, col.key);
          if (col.formatter) val = col.formatter(val, row);
          if (val === null || val === undefined) val = '';
          return `"${String(val).replace(/"/g, '""')}"`;
        })
        .join(','),
    );

    const csvContent = [headers, ...lines].join('\r\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    this.triggerDownload(blob, filename);
  }

  private downloadExcelXml(rows: T[], cols: TableColumn<T>[], filename: string): void {
    let xml = `<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Worksheet ss:Name="Sheet1">
  <Table>`;

    // Headers
    xml += '\n   <Row>';
    cols.forEach((col) => {
      xml += `<Cell><Data ss:Type="String">${this.escapeXml(col.label || col.key)}</Data></Cell>`;
    });
    xml += '</Row>';

    // Data rows
    rows.forEach((row) => {
      xml += '\n   <Row>';
      cols.forEach((col) => {
        let val = this.getNestedValue(row, col.key);
        if (col.formatter) val = col.formatter(val, row);
        if (val === null || val === undefined) val = '';
        const isNum = typeof val === 'number';
        xml += `<Cell><Data ss:Type="${isNum ? 'Number' : 'String'}">${this.escapeXml(String(val))}</Data></Cell>`;
      });
      xml += '</Row>';
    });

    xml += '\n  </Table>\n </Worksheet>\n</Workbook>';

    const blob = new Blob([xml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    this.triggerDownload(blob, filename);
  }

  private printTable(rows: T[], cols: TableColumn<T>[], title: string): void {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    let html = `<html><head><title>${title}</title><style>
      body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 20px; }
      h2 { margin-bottom: 12px; color: #1e293b; }
      table { width: 100%; border-collapse: collapse; text-align: left; }
      th, td { border: 1px solid #cbd5e1; padding: 8px 12px; font-size: 13px; }
      th { background: #f8fafc; font-weight: 600; color: #475569; }
      tr:nth-child(even) { background: #f8fafc; }
    </style></head><body><h2>${title}</h2><table><thead><tr>`;

    cols.forEach((col) => {
      html += `<th>${col.label || col.key}</th>`;
    });
    html += '</tr></thead><tbody>';

    rows.forEach((row) => {
      html += '<tr>';
      cols.forEach((col) => {
        let val = this.getNestedValue(row, col.key);
        if (col.formatter) val = col.formatter(val, row);
        if (val === null || val === undefined) val = '';
        html += `<td>${String(val)}</td>`;
      });
      html += '</tr>';
    });

    html += '</tbody></table></body></html>';

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  }

  private triggerDownload(blob: Blob, filename: string): void {
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  private escapeXml(unsafe: string): string {
    return unsafe.replace(/[<>&'"]/g, (c) => {
      switch (c) {
        case '<':
          return '&lt;';
        case '>':
          return '&gt;';
        case '&':
          return '&amp;';
        case "'":
          return '&apos;';
        case '"':
          return '&quot;';
        default:
          return c;
      }
    });
  }

  // ==========================================
  // Nested Property Utilities & Comparisons
  // ==========================================

  public getNestedValue(obj: unknown, path: string): unknown {
    if (!obj || !path) return undefined;
    const record = obj as Record<string, unknown>;
    if (!path.includes('.')) return record[path];
    return path.split('.').reduce<unknown>((acc, part) => {
      if (acc && typeof acc === 'object') {
        return (acc as Record<string, unknown>)[part];
      }
      return undefined;
    }, obj);
  }

  public setNestedValue(obj: unknown, path: string, value: unknown): void {
    if (!obj || !path) return;
    const parts = path.split('.');
    let curr = obj as Record<string, unknown>;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!curr[parts[i]]) curr[parts[i]] = {};
      curr = curr[parts[i]] as Record<string, unknown>;
    }
    curr[parts[parts.length - 1]] = value;
  }

  private matchFilter(cellValue: unknown, filter: ColumnFilter): boolean {
    const target = filter.value;
    if (target === null || target === undefined || target === '') return true;

    if (cellValue === null || cellValue === undefined) return false;

    const op = filter.operator;

    switch (op) {
      case 'contains':
        return String(cellValue).toLowerCase().includes(String(target).toLowerCase());
      case 'equals':
        return String(cellValue).toLowerCase() === String(target).toLowerCase();
      case 'startsWith':
        return String(cellValue).toLowerCase().startsWith(String(target).toLowerCase());
      case 'endsWith':
        return String(cellValue).toLowerCase().endsWith(String(target).toLowerCase());
      case 'gt':
        return Number(cellValue) > Number(target);
      case 'gte':
        return Number(cellValue) >= Number(target);
      case 'lt':
        return Number(cellValue) < Number(target);
      case 'lte':
        return Number(cellValue) <= Number(target);
      case 'between': {
        const min = Number(filter.value);
        const max = Number(filter.secondaryValue);
        const val = Number(cellValue);
        return (!isNaN(min) ? val >= min : true) && (!isNaN(max) ? val <= max : true);
      }
      case 'in':
        if (Array.isArray(target)) {
          return target.some((t) => String(t).toLowerCase() === String(cellValue).toLowerCase());
        }
        return false;
      default:
        return String(cellValue).toLowerCase().includes(String(target).toLowerCase());
    }
  }

  private compareValues(a: unknown, b: unknown): number {
    if (a === b) return 0;
    if (a === null || a === undefined) return -1;
    if (b === null || b === undefined) return 1;

    if (typeof a === 'number' && typeof b === 'number') {
      return a - b;
    }

    if (a instanceof Date && b instanceof Date) {
      return a.getTime() - b.getTime();
    }

    return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
  }
}
