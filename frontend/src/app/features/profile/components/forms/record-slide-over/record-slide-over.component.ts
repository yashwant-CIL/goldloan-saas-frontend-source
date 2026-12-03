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
import { SlideOverComponent } from '../../../../../shared/ui/slide-over/slide-over.component';
import { INPUT_CLS } from '../../../../../shared/utils/cn';
import type { FieldSpec, ProfileRecord } from '../../../models/profile.models';
import { FieldEditorComponent } from '../../profile-kit/field-editor/field-editor.component';
import { validateAll, validateField } from '../../profile-kit/field-helpers';
import type { FormSection } from '../form-mappers';

let slideSeq = 0;

@Component({
  selector: 'app-record-slide-over',
  standalone: true,
  imports: [
    ButtonComponent,
    FieldEditorComponent,
    IconButtonComponent,
    IconComponent,
    SlideOverComponent,
  ],
  templateUrl: './record-slide-over.component.html',
  styleUrl: './record-slide-over.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecordSlideOverComponent {
  private readonly platformId = inject(PLATFORM_ID);

  readonly title = input.required<string>();
  readonly subtitle = input<string | null>(null);
  readonly sections = input.required<readonly FormSection[]>();
  readonly initial = input.required<ProfileRecord>();
  readonly submitLabel = input.required<string>();
  readonly presetErrors = input<boolean>(false);

  readonly closed = output<void>();
  readonly saved = output<ProfileRecord>();

  readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formRef');
  readonly uid = `rso-${++slideSeq}`;
  readonly inputCls = INPUT_CLS;

  readonly draft = signal<ProfileRecord>({});
  readonly errors = signal<Record<string, string>>({});

  readonly allFields = computed<readonly FieldSpec[]>(() =>
    this.sections().flatMap((s) => s.fields ?? []),
  );

  readonly errorCount = computed(() => Object.values(this.errors()).filter(Boolean).length);

  readonly attrRows = computed<[string, string][]>(() => {
    const rows = this.draft()['attr_rows'];
    return Array.isArray(rows) ? (rows as [string, string][]) : [];
  });

  constructor() {
    effect(() => {
      const init = this.initial();
      this.draft.set({ ...init });
      this.errors.set(this.presetErrors() ? validateAll(this.allFields(), init) : {});
    });
  }

  visibleFields(sec: FormSection): readonly FieldSpec[] {
    const d = this.draft();
    return (sec.fields ?? []).filter((f) => !f.showIf || f.showIf(d));
  }

  onFieldChange(change: { key: string; value: unknown }): void {
    const next = { ...this.draft(), [change.key]: change.value };
    this.draft.set(next);
    const curErr = this.errors();
    if (curErr[change.key]) {
      const spec = this.allFields().find((f) => f.key === change.key);
      const nextErr = spec ? (validateField(spec, next) ?? '') : '';
      this.errors.set({ ...curErr, [change.key]: nextErr });
    }
  }

  addAttribute(): void {
    const nextRows: [string, string][] = [...this.attrRows(), ['', '']];
    this.draft.update((d) => ({ ...d, attr_rows: nextRows }));
  }

  updateAttribute(index: number, col: 0 | 1, event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    const nextRows = this.attrRows().map((r, j) =>
      j === index ? ([col === 0 ? val : r[0], col === 1 ? val : r[1]] as [string, string]) : r,
    );
    this.draft.update((d) => ({ ...d, attr_rows: nextRows }));
  }

  removeAttribute(index: number): void {
    const nextRows = this.attrRows().filter((_, j) => j !== index);
    this.draft.update((d) => ({ ...d, attr_rows: nextRows }));
  }

  submit(event: Event): void {
    event.preventDefault();
    const d = this.draft();
    const errs = validateAll(this.allFields(), d);
    this.errors.set(errs);
    if (Object.keys(errs).length > 0) {
      if (isPlatformBrowser(this.platformId)) {
        requestAnimationFrame(() =>
          this.formEl()?.nativeElement.querySelector<HTMLElement>('[aria-invalid=true]')?.focus(),
        );
      }
      return;
    }
    this.saved.emit(d);
  }
}
