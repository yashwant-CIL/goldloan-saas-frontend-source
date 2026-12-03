import { Injectable, signal, TemplateRef } from '@angular/core';

export interface ModalTemplateContext<T = unknown> {
  $implicit: ModalConfig<T>;
  confirm: () => void;
  cancel: () => void;
}

export interface ModalConfig<T = unknown> {
  title?: string;
  subtitle?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  iconClass?: string;
  icon?: string;
  confirmButtonClass?: string;
  cancelButtonClass?: string;
  containerClass?: string;
  overlayClass?: string;
  titleClass?: string;
  highlitedsubtitle?: string;
  highlitedsubtitleClass?: string;
  template?: TemplateRef<ModalTemplateContext<T>>;
  data?: T;
  confirmationPhrase?: string;
  confirmationPhraseLabel?: string;
  onConfirm: (data?: T) => void | Promise<void>;
  onCancel?: (data?: T) => void;
}

export interface ModalAuditEvent {
  action: 'open' | 'confirm' | 'cancel';
  title?: string;
  data?: unknown;
  timestamp: string;
}

@Injectable({
  providedIn: 'root',
})
export class ConfirmationModalService {
  isOpen = signal<boolean>(false);
  config = signal<ModalConfig<unknown> | null>(null);
  isProcessing = signal<boolean>(false);

  private readonly auditLog = signal<ModalAuditEvent[]>([]);
  readonly auditLog$ = this.auditLog.asReadonly();

  open<T = unknown>(config: ModalConfig<T>): void {
    // Type-erase T -> unknown. Double assertion is required and safe here:
    // data/template/onConfirm are always read back together, within the
    // same closure that created them, so no real type-safety is lost.
    const erased = config as unknown as ModalConfig<unknown>;

    this.config.set(erased);
    this.isOpen.set(true);
    this.isProcessing.set(false);
    this.recordAudit('open', erased);
  }

  async confirm(): Promise<void> {
    const activeConfig = this.config();
    if (!activeConfig || this.isProcessing()) {
      return;
    }

    this.isProcessing.set(true);
    try {
      await activeConfig.onConfirm?.(activeConfig.data);
      this.recordAudit('confirm', activeConfig);
      this.isOpen.set(false);
    } finally {
      this.isProcessing.set(false);
    }
  }

  cancel(): void {
    const activeConfig = this.config();
    if (this.isProcessing()) {
      return;
    }

    if (activeConfig?.onCancel) {
      activeConfig.onCancel(activeConfig.data);
    }
    if (activeConfig) {
      this.recordAudit('cancel', activeConfig);
    }
    this.isOpen.set(false);
  }

  // Parameter typed as ModalConfig<unknown> — always call this with an
  // already-erased config (see open/confirm/cancel above), never with ModalConfig<T> directly.
  private recordAudit(action: ModalAuditEvent['action'], config: ModalConfig<unknown>): void {
    const event: ModalAuditEvent = {
      action,
      title: config.title,
      data: config.data,
      timestamp: new Date().toISOString(),
    };
    this.auditLog.update((log) => [...log, event]);

    // TODO: replace with your real audit/monitoring pipeline
  }
}
