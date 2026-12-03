// Toast Notification System - Type Definitions

export type ToastPosition =
  | 'top-left'
  | 'top-right'
  | 'top-center'
  | 'bottom-left'
  | 'bottom-right'
  | 'bottom-center';

export type ToastType = 'default' | 'success' | 'error' | 'warning' | 'info' | 'loading';
export type ToastTheme = 'default' | 'rich';

/**
 * Action button configuration for actionable toasts
 */
export interface ToastAction {
  label: string;
  onClick: () => void;
}

/**
 * Promise messages for async toast flows
 * @template T - Type of the success data
 */
export interface PromiseMessages<T = unknown> {
  loading: string;
  success: string | ((data: T) => string);
  error: string | ((error: Error) => string);
}

/**
 * Configuration options when creating a toast
 */
export interface ToastConfig {
  /** Unique identifier (auto-generated if not provided) */
  id?: string;
  /** Container key for targeting specific toast containers */
  key?: string;
  /** Toast type for styling and icon */
  type?: ToastType;
  /** Main toast title */
  title: string;
  /** Optional description text */
  description?: string;
  /** Auto-dismiss duration in ms (0 = infinite) */
  duration?: number;
  /** Screen position */
  position?: ToastPosition;
  /** Visual theme */
  theme?: ToastTheme;
  /** Custom icon (overrides type-based icon) */
  icon?: string;
  /** Action button configuration */
  action?: ToastAction;
  /** Whether toast can be manually dismissed */
  dismissible?: boolean;
  /** Callback when toast is dismissed */
  onDismiss?: () => void;
}

/**
 * Internal toast state with all required fields
 */
export interface ToastState {
  id: string;
  key: string;
  type: ToastType;
  title: string;
  description: string;
  duration: number;
  position: ToastPosition;
  theme: ToastTheme;
  icon: string;
  dismissible: boolean;
  action?: ToastAction;
  onDismiss?: () => void;
  createdAt: number;
  /** For promise-based toasts */
  promiseState?: 'pending' | 'resolved' | 'rejected';
}

/**
 * Default toast configuration values
 */
export const TOAST_DEFAULTS: Required<Omit<ToastConfig, 'action' | 'onDismiss' | 'id' | 'key'>> = {
  type: 'default',
  title: '',
  description: '',
  duration: 4000,
  position: 'bottom-right',
  theme: 'default',
  icon: '',
  dismissible: true,
};

/**
 * Icons for each toast type (using inline SVG or emoji for simplicity)
 */
export const TOAST_ICONS: Record<ToastType, string> = {
  default: '',
  success: '✓',
  error: '✕',
  warning: '⚠',
  info: 'ℹ',
  loading: '⟳',
};
