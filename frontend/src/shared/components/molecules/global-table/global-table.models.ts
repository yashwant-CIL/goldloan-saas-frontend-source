import { TemplateRef } from '@angular/core';

/**
 * Supported column data types for automatic rendering and formatting.
 */
export type TableColumnType =
  | 'text'
  | 'number'
  | 'date'
  | 'boolean'
  | 'currency'
  | 'image'
  | 'link'
  | 'status'
  | 'avatar'
  | 'progress'
  | 'custom';

/**
 * Horizontal alignment for column headers and body cells.
 */
export type TableColumnAlign = 'left' | 'center' | 'right';

/**
 * Pinning/Freezing positions for columns.
 */
export type TableColumnPinned = 'left' | 'right' | false;

/**
 * Sort direction.
 */
export type SortDirection = 'asc' | 'desc' | null;

/**
 * Filter operators for column-level filtering.
 */
export type FilterOperator =
  | 'contains'
  | 'equals'
  | 'startsWith'
  | 'endsWith'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'between'
  | 'in';

/**
 * Filter type for column inputs.
 */
export type ColumnFilterType = 'text' | 'number' | 'date' | 'select' | 'multi-select' | 'boolean';

/**
 * Row density variations.
 */
export type TableDensity = 'compact' | 'standard' | 'comfortable';

/**
 * Row selection mode.
 */
export type TableSelectionMode = 'single' | 'multiple' | 'none';

/**
 * Pagination mode.
 */
export type TablePaginationMode = 'client' | 'server';

/**
 * Scrolling mode: standard table vs CDK virtual scroll vs infinite scroll.
 */
export type TableScrollMode = 'standard' | 'virtual' | 'infinite';

/**
 * Persistence strategy for user preferences (column widths, order, visibility, sort).
 */
export type TablePersistenceStrategy = 'localStorage' | 'sessionStorage' | 'url' | 'none';

/**
 * Export formats.
 */
export type TableExportFormat = 'csv' | 'xlsx' | 'pdf' | 'print';

/**
 * Scope for exporting rows.
 */
export type TableExportScope = 'all' | 'selected' | 'current-page';

/**
 * Badge styling variants for 'status' column type.
 */
export type BadgeVariant =
  'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'purple' | 'blue';

export interface TableStatusConfig {
  label?: string;
  variant?: BadgeVariant;
  customClass?: string;
  icon?: string;
}

export interface TableCurrencyConfig {
  code?: string;
  symbol?: string;
  digitsInfo?: string;
}

export interface TableDateConfig {
  format?: string;
  timezone?: string;
}

export interface TableLinkConfig<T = Record<string, unknown>> {
  url: string | ((value: unknown, row: T) => string);
  target?: '_blank' | '_self' | '_parent' | '_top';
  text?: string | ((value: unknown, row: T) => string);
  className?: string;
}

export interface TableImageConfig {
  width?: number;
  height?: number;
  rounded?: boolean;
  fallbackUrl?: string;
  altText?: string;
}

/**
 * Avatar & User Profile configuration (Zero-template).
 */
export interface TableAvatarConfig<T = Record<string, unknown>> {
  /** Function returning image URL from row */
  imageUrl?: (row: T) => string | undefined;
  /** Field name for avatar image URL (e.g. 'avatar', 'user.picture') */
  imageField?: string;
  /** Function returning main display name/title */
  title?: (row: T) => string;
  /** Field name for main display name/title (e.g. 'name', 'applicantName') */
  titleField?: string;
  /** Function returning secondary text/subtitle (e.g. email, role) */
  subtitle?: (row: T) => string | undefined;
  /** Field name for secondary text/subtitle (e.g. 'email') */
  subtitleField?: string;
  /** Avatar size */
  size?: 'sm' | 'md' | 'lg';
  /** Avatar shape */
  shape?: 'circle' | 'rounded';
  /** Show initials fallback when image is missing or fails to load (default: true) */
  showInitialsFallback?: boolean;
  /** Custom fallback initials string or generator function */
  fallbackInitials?: string | ((row: T) => string);
  /** Custom Tailwind CSS classes for the initials circle */
  initialsColorClass?: string;
}

/**
 * Progress threshold mapping for dynamic color transitions.
 */
export interface TableProgressThreshold {
  /** Minimum percentage threshold (0-100) */
  value: number;
  /** Variant badge/color when percentage >= value */
  variant: 'primary' | 'success' | 'warning' | 'danger' | 'info';
}

/**
 * Progress bar & Gauge configuration (Zero-template).
 */
export interface TableProgressConfig<T = Record<string, unknown>> {
  /** Lower bound (default: 0) */
  min?: number;
  /** Upper bound (default: 100) */
  max?: number;
  /** Whether to show text value/percentage next to the bar (default: true) */
  showValue?: boolean;
  /** Custom formatter for the display label */
  formatValue?: (value: number, row: T) => string;
  /** Dynamic color thresholds (e.g. >= 70 success, >= 40 warning, < 40 danger) */
  thresholds?: TableProgressThreshold[];
  /** Fixed variant or function computing variant */
  variant?:
    | 'primary'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | ((value: number, row: T) => 'primary' | 'success' | 'warning' | 'danger' | 'info');
  /** Height in px (default: 6) */
  height?: number;
}

export interface TableCellEditValidationResult {
  valid: boolean;
  message?: string;
}

export interface TableCellEditConfig<T = Record<string, unknown>> {
  type?: 'text' | 'number' | 'select' | 'date' | 'boolean';
  options?: { label: string; value: unknown }[];
  validator?: (
    newValue: unknown,
    row: T,
    column: TableColumn<T>,
  ) => TableCellEditValidationResult | boolean | string | null;
  placeholder?: string;
}

/**
 * Main Column Definition Interface.
 */
export interface TableColumn<T = Record<string, unknown>, TTemplateKeys extends string = string> {
  /** Field path or property key in the row object (e.g. 'id', 'user.name') */
  key: string;

  /** Header title */
  label: string;

  /** Column data type for default renderers */
  type?: TableColumnType;

  /** Whether the column is sortable */
  sortable?: boolean;

  /** Whether the column is filterable */
  filterable?: boolean;

  /** Filter UI type */
  filterType?: ColumnFilterType;

  /** Options for select and multi-select filter types */
  filterOptions?: { label: string; value: unknown }[];

  /** Default filter operator */
  defaultFilterOperator?: FilterOperator;

  /** Column width (in px or percentage string, e.g. 150 or '180px') */
  width?: number | string;

  /** Minimum width when resizing */
  minWidth?: number;

  /** Maximum width when resizing */
  maxWidth?: number;

  /** Whether column can be resized by dragging */
  resizable?: boolean;

  /** Reordering capability via drag-and-drop */
  reorderable?: boolean;

  /** Pinned/frozen column position */
  pinned?: TableColumnPinned;

  /** Visibility flag (for column toggle manager) */
  visible?: boolean;

  /** Alignment of body cells */
  align?: TableColumnAlign;

  /** Alignment of header cell */
  headerAlign?: TableColumnAlign;

  /** Custom CSS classes for the header */
  headerClass?: string;

  /** Custom CSS classes for the cell (or function returning classes based on row & value) */
  cellClass?: string | ((row: T, value: unknown) => string);

  /** Formatter function to format raw cell value into display string */
  formatter?: (value: unknown, row: T) => string;

  /** Custom Angular TemplateRef or template key name */
  cellTemplate?: TemplateRef<unknown> | TTemplateKeys;

  /** Custom header TemplateRef or template key name */
  headerTemplate?: TemplateRef<unknown> | TTemplateKeys;

  /** Status/Badge configuration */
  badgeConfig?: (value: unknown, row: T) => TableStatusConfig;

  /** Avatar / User profile configuration (Zero-template) */
  avatarConfig?: TableAvatarConfig<T>;

  /** Progress bar / Gauge configuration (Zero-template) */
  progressConfig?: TableProgressConfig<T>;

  /** Currency formatting options */
  currencyConfig?: TableCurrencyConfig;

  /** Date formatting options */
  dateConfig?: TableDateConfig;

  /** Link configuration */
  linkConfig?: TableLinkConfig<T>;

  /** Image thumbnail configuration */
  imageConfig?: TableImageConfig;

  /** Whether cell value is inline-editable */
  editable?: boolean;

  /** Inline edit settings */
  editConfig?: TableCellEditConfig<T>;

  /** Accessible label for screen-readers */
  ariaLabel?: string;

  /** Custom metadata bag */
  meta?: Record<string, unknown>;
}

/**
 * Multi-level / Grouped Header Definition.
 */
export interface TableColumnGroup {
  id: string;
  label: string;
  align?: TableColumnAlign;
  headerClass?: string;
  children: (TableColumn | TableColumnGroup)[];
  colspan?: number;
  rowspan?: number;
}

/**
 * State of a single sorted column.
 */
export interface SortState {
  key: string;
  direction: SortDirection;
  /** 1-based priority index for multi-column sorting */
  priority?: number;
}

/**
 * Column-level filter model.
 */
export interface ColumnFilter {
  key: string;
  operator: FilterOperator;
  value: unknown;
  secondaryValue?: unknown; // For range filters (e.g., date between, number between)
}

/**
 * Active filter chip representation for UI display.
 */
export interface ActiveFilterChip {
  key: string;
  columnLabel: string;
  operator: FilterOperator;
  displayValue: string;
  rawValue: unknown;
}

/**
 * Row-level Action Button or Menu Item.
 */
export interface TableRowAction<T = Record<string, unknown>> {
  id: string;
  label: string;
  icon?: string;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  isVisible?: (row: T) => boolean;
  isDisabled?: (row: T) => boolean;
  action: (row: T) => void;
  tooltip?: string;
}

/**
 * Bulk Action Button across selected rows.
 */
export interface TableBulkAction<T = Record<string, unknown>> {
  id: string;
  label: string;
  icon?: string;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  action: (selectedRows: T[]) => void;
  confirmMessage?: string;
}

/**
 * Pagination Configuration.
 */
export interface TablePaginationConfig {
  pageIndex: number;
  pageSize: number;
  pageSizeOptions?: number[];
  totalItems?: number;
  position?: 'top' | 'bottom' | 'both';
  showPageSizeSelector?: boolean;
  showJumpToPage?: boolean;
  showRecordCount?: boolean;
}

/**
 * Pagination Event emitted on change.
 */
export interface TablePaginationEvent {
  pageIndex: number;
  pageSize: number;
  totalItems?: number;
}

/**
 * Event emitted for Server-Side Lazy Loading (Pagination, Infinite Scroll, Virtualization).
 */
export interface TableLazyLoadEvent {
  first: number;
  rows: number;
  pageIndex?: number;
  sort?: SortState[];
  filters?: Record<string, ColumnFilter>;
  globalSearch?: string;
  cursor?: string;
}

/**
 * Expected Server-Side Response Structure.
 */
export interface TableLazyLoadResponse<T = Record<string, unknown>> {
  data: T[];
  totalCount?: number;
  hasMore?: boolean;
  nextCursor?: string;
}

/**
 * State persistence payload.
 */
export interface TableUserPreferences {
  columnOrder: string[];
  columnVisibility: Record<string, boolean>;
  columnWidths: Record<string, number>;
  sort: SortState[];
  density?: TableDensity;
}

/**
 * Options for Exporting Table Data.
 */
export interface TableExportOptions {
  filename?: string;
  format: TableExportFormat;
  scope: TableExportScope;
  columns?: string[]; // Column keys to include, defaults to all visible
  title?: string;
}

/**
 * State configuration for Empty, Error, and Loading UI states.
 */
export interface TableEmptyStateConfig {
  title?: string;
  message?: string;
  icon?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export interface TableErrorStateConfig {
  title?: string;
  message?: string;
  retryLabel?: string;
  onRetry?: () => void;
}

/**
 * Main Table Global Configuration.
 */
export interface TableConfig<T = Record<string, unknown>, TTemplateKeys extends string = string> {
  /** Optional title in table toolbar */
  title?: string;

  /** Optional subtitle in table toolbar */
  subtitle?: string;

  /** Show record count badge / label */
  showRecordCount?: boolean;

  /** Row unique identifier property (defaults to 'id') */
  rowKey?: string;

  /** Column definitions */
  columns: TableColumn<T, TTemplateKeys>[];

  /** Optional nested header groups */
  columnGroups?: TableColumnGroup[];

  /** Density setting (compact, standard, comfortable) */
  density?: TableDensity;

  /** Whether table has borders */
  bordered?: boolean;

  /** Whether to apply alternating zebra rows (bg-slate-50/30) */
  striped?: boolean;

  /** Hover highlight on rows (hover:bg-blue-50/40) */
  hoverable?: boolean;

  /** Row selection mode */
  selectionMode?: TableSelectionMode;

  /** Enable "Select all across pages" when in multi-select mode */
  selectAllAcrossPages?: boolean;

  /** Enable expandable row detail view (accordion) */
  expandableRows?: boolean;

  /** Enable drag-and-drop reordering of rows */
  reorderableRows?: boolean;

  /** Enable drag-and-drop reordering of columns */
  reorderableColumns?: boolean;

  /** Enable column resizing */
  resizableColumns?: boolean;

  /** Show index/row numbering (#) */
  showRowNumbers?: boolean;

  /** Sticky table header */
  stickyHeader?: boolean;

  /** Max height for scrolling table (e.g. '600px', '70vh') */
  scrollHeight?: string;

  /** Scrolling & virtualization mode */
  scrollMode?: TableScrollMode;

  /** Fixed row height (px) for CDK Virtual Scroll Viewport */
  virtualItemSize?: number;

  /** CDK Virtual Scroll buffer px */
  virtualMinBufferPx?: number;
  virtualMaxBufferPx?: number;

  /** Pagination configuration */
  pagination?: TablePaginationConfig | false;

  /** Whether data is lazy-loaded (server-side) */
  lazy?: boolean;

  /** Row-level action menu items */
  rowActions?: TableRowAction<T>[];

  /** Bulk actions when rows are selected */
  bulkActions?: TableBulkAction<T>[];

  /** Dynamic row CSS class generator */
  rowClass?: (row: T, index: number) => string;

  /** Global search configuration */
  globalSearch?: {
    enabled?: boolean;
    placeholder?: string;
    fields?: string[];
    debounceMs?: number;
  };

  /** Filter debounce duration (ms, default 350) */
  filterDebounceMs?: number;

  /** State persistence settings */
  persistence?: {
    key: string;
    strategy: TablePersistenceStrategy;
  };

  /** Empty state customization */
  emptyState?: TableEmptyStateConfig;

  /** Error state customization */
  errorState?: TableErrorStateConfig;

  /** Column manager popup toggle */
  showColumnVisibilityManager?: boolean;

  /** Whether column-level funnel filter buttons are shown. Defaults to true (only for columns with filterable: true). Set false to disable table-wide. */
  showColumnFilters?: boolean;

  /** Density switcher button in toolbar */
  showDensitySwitcher?: boolean;

  /** Export options enabled */
  showExportButton?: boolean;
}

/**
 * Event payload emitted when a cell edit is committed.
 */
export interface TableCellEditEvent<T = Record<string, unknown>> {
  row: T;
  column: TableColumn<T>;
  oldValue: unknown;
  newValue: unknown;
}

/**
 * Event payload emitted when row order changes via drag-and-drop.
 */
export interface TableRowReorderEvent<T = Record<string, unknown>> {
  previousIndex: number;
  currentIndex: number;
  row: T;
  reorderedData: T[];
}

/**
 * Event payload emitted when column order changes via drag-and-drop.
 */
export interface TableColumnReorderEvent<T = Record<string, unknown>> {
  previousIndex: number;
  currentIndex: number;
  column: TableColumn<T>;
  newOrder: string[];
}
