import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { IconButtonComponent } from '../../../../../shared/ui/button/icon-button.component';
import { IconComponent } from '../../../../../shared/ui/icon/icon.component';
import type { IconName } from '../../../../../shared/ui/icon/icon.paths';
import { ToastService } from '../../../../../shared/ui/toast/toast.service';
import { TooltipComponent } from '../../../../../shared/ui/tooltip/tooltip.component';
import { cn } from '../../../../../shared/utils/cn';
import type { FieldSpec, ProfileRecord } from '../../../models/profile.models';
import { ProfileStateService } from '../../../services/profile-state.service';
import { FieldEditorComponent } from '../field-editor/field-editor.component';
import { gridCls, isFieldEmpty, validateAll, validateField } from '../field-helpers';
import { FieldViewComponent } from '../field-view/field-view.component';

let cardSeq = 0;

@Component({
  selector: 'app-record-card',
  standalone: true,
  imports: [
    ButtonComponent,
    FieldEditorComponent,
    FieldViewComponent,
    IconButtonComponent,
    IconComponent,
    TooltipComponent,
  ],
  templateUrl: './record-card.component.html',
  styleUrl: './record-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecordCardComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly state = inject(ProfileStateService);
  private readonly toast = inject(ToastService);

  readonly id = input.required<string>();
  readonly title = input.required<string>();
  readonly description = input<string | null>(null);
  readonly icon = input<IconName | null>(null);
  readonly fields = input.required<readonly FieldSpec[]>();
  readonly rec = input.required<object>();
  readonly cols = input<2 | 3>(3);
  readonly tone = input<'default' | 'muted' | 'prominent'>('default');
  readonly editable = input<boolean>(true);
  readonly lockedReason = input<string | null>(null);

  readonly saved = output<ProfileRecord>();

  readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formRef');
  readonly uid = `rc-${++cardSeq}`;

  readonly draft = signal<ProfileRecord>({});
  readonly errors = signal<Record<string, string>>({});
  readonly saving = signal<boolean>(false);

  readonly isEditing = computed(() => this.state.editingCard() === this.id());
  readonly isSmall = computed(() => this.tone() === 'muted');
  readonly canEdit = computed(() => this.editable() && !this.state.readOnly());

  readonly visibleFields = computed(() => {
    const r = this.isEditing() ? this.draft() : (this.rec() as ProfileRecord);
    return this.fields().filter((f) => !f.showIf || f.showIf(r));
  });

  readonly readFields = computed(() => {
    const r = this.rec() as ProfileRecord;
    return this.visibleFields().filter(
      (f) => !(f.conditional && isFieldEmpty(r[f.key]) && !f.customKind),
    );
  });

  readonly errorCount = computed(() => Object.values(this.errors()).filter(Boolean).length);
  readonly gridClass = computed(() => gridCls(this.cols()));

  readonly sectionClass = computed(() =>
    cn(
      '@container/card min-w-0 rounded-xl border bg-surface',
      this.tone() === 'muted' && 'bg-muted-surface',
      this.tone() === 'prominent' &&
        'border-brand/30 bg-[linear-gradient(180deg,var(--brand-soft),var(--surface)_72px)]',
      this.tone() !== 'prominent' && 'border-line',
      this.isEditing() && 'border-brand ring-3 ring-brand/15',
    ),
  );

  constructor() {
    effect(() => {
      if (this.isEditing()) {
        this.draft.set({ ...(this.rec() as ProfileRecord) });
        this.errors.set({});
        this.saving.set(false);
      }
    });
  }

  startEdit(): void {
    this.state.editingCard.set(this.id());
  }

  cancelEdit(): void {
    this.state.editingCard.set(null);
  }

  onFieldChange(change: { key: string; value: unknown }): void {
    const next = { ...this.draft(), [change.key]: change.value };
    this.draft.set(next);
    const curErr = this.errors();
    if (curErr[change.key]) {
      const spec = this.fields().find((f) => f.key === change.key);
      const nextErr = spec ? (validateField(spec, next) ?? '') : '';
      this.errors.set({ ...curErr, [change.key]: nextErr });
    }
  }

  onFormKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.stopPropagation();
      this.cancelEdit();
    }
  }

  submit(event: Event): void {
    event.preventDefault();
    const d = this.draft();
    const errs = validateAll(this.fields(), d);
    this.errors.set(errs);
    if (Object.keys(errs).length > 0) {
      if (isPlatformBrowser(this.platformId)) {
        requestAnimationFrame(() =>
          this.formEl()?.nativeElement.querySelector<HTMLElement>('[aria-invalid=true]')?.focus(),
        );
      }
      return;
    }

    this.saving.set(true);
    this.state.scheduleTimer(
      `save_${this.id()}`,
      () => {
        this.saving.set(false);
        this.saved.emit(d);
        this.state.editingCard.set(null);
        this.toast.show(`${this.title()} saved`);
      },
      450,
    );
  }
}
