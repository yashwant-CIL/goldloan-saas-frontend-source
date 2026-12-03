import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { IconComponent } from '../../../../../shared/ui/icon/icon.component';
import { SegmentedComponent } from '../../../../../shared/ui/select/segmented.component';
import { INPUT_CLS, cn } from '../../../../../shared/utils/cn';
import type { FieldSpec, ProfileRecord } from '../../../models/profile.models';
import { isFieldEmpty, optionsForField } from '../field-helpers';
import { SelectInputComponent } from '../select-input/select-input.component';
import { EnumValueComponent } from '../enum-value/enum-value.component';
import { COUNTRIES, CURRENCIES, LANGS, STATES, TIMEZONES, fmtDate, fmtDateTime } from '../../../data/profile.mock';

const INVALID_CLS = 'border-bad hover:border-bad focus:border-bad focus:ring-bad/15';
const SELECT_KINDS = new Set(['enum', 'country', 'state', 'currency', 'language', 'timezone']);

@Component({
  selector: 'app-field-editor',
  standalone: true,
  imports: [IconComponent, SelectInputComponent, SegmentedComponent, EnumValueComponent],
  templateUrl: './field-editor.component.html',
  styleUrl: './field-editor.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FieldEditorComponent {
  readonly spec = input.required<FieldSpec>();
  readonly draft = input.required<ProfileRecord>();
  readonly error = input<string | null>(null);
  readonly idPrefix = input.required<string>();

  readonly valueChange = output<{ key: string; value: unknown }>();

  readonly inputId = computed(() => `${this.idPrefix()}-${this.spec().key}`);
  readonly errId = computed(() => `${this.inputId()}-err`);
  readonly hintId = computed(() => `${this.inputId()}-hint`);
  readonly isLocked = computed(() => !!this.spec().readonly);
  readonly isSelect = computed(() => SELECT_KINDS.has(this.spec().kind));
  readonly options = computed(() => optionsForField(this.spec()));

  readonly rawVal = computed(() => this.draft()[this.spec().key]);
  readonly strVal = computed(() => {
    const v = this.rawVal();
    return v === null || v === undefined ? '' : String(v);
  });
  readonly isEmpty = computed(() => isFieldEmpty(this.rawVal()));

  readonly describedBy = computed(() => {
    const parts = [this.error() ? this.errId() : null, this.spec().hint ? this.hintId() : null].filter(
      Boolean,
    );
    return parts.length ? parts.join(' ') : null;
  });

  readonly hostClass = computed(() => {
    const s = this.spec();
    return cn('flex min-w-0 flex-col gap-1.5', (s.full || s.kind === 'longtext') && 'col-span-full');
  });

  readonly inputClass = computed(() =>
    cn(INPUT_CLS, this.spec().kind === 'mono' && 'font-mono text-[13px]', this.error() && INVALID_CLS),
  );

  readonly textareaClass = computed(() =>
    cn(INPUT_CLS, 'h-auto resize-y py-2 leading-5', this.error() && INVALID_CLS),
  );

  readonly inputType = computed(() => {
    const k = this.spec().kind;
    return k === 'date' ? 'date' : k === 'url' ? 'url' : 'text';
  });

  readonly lockedDisplay = computed(() => {
    const s = this.spec();
    const v = this.strVal();
    if (!v && s.emptyText) return s.emptyText;
    if (!v) return '—';
    switch (s.kind) {
      case 'date':
        return fmtDate(v);
      case 'datetime':
        return fmtDateTime(v);
      case 'country':
        return `${COUNTRIES[v] ?? v} (${v})`;
      case 'state':
        return `${STATES[v] ?? v} (${v})`;
      case 'currency':
        return `${CURRENCIES[v] ?? ''} ${v}`;
      case 'language':
        return `${v} · ${LANGS[v] ?? ''}`;
      case 'timezone':
        return `${v} (${TIMEZONES[v] ?? ''})`;
      default:
        return v;
    }
  });

  emitSelect(v: string): void {
    this.valueChange.emit({ key: this.spec().key, value: v || null });
  }

  emitBool(v: string): void {
    this.valueChange.emit({ key: this.spec().key, value: v === 'Yes' });
  }

  onTextInput(event: Event): void {
    const el = event.target as HTMLInputElement | HTMLTextAreaElement;
    this.valueChange.emit({ key: this.spec().key, value: el.value });
  }
}
