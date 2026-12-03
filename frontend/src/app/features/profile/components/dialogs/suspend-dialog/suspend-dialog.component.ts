import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { DialogComponent } from '../../../../../shared/ui/dialog/dialog.component';
import { IconComponent } from '../../../../../shared/ui/icon/icon.component';
import { FieldComponent } from '../../../../../shared/ui/select/field.component';
import { RadioCardsComponent, type RadioCardOption } from '../../../../../shared/ui/select/radio-cards.component';
import { INPUT_CLS, cn } from '../../../../../shared/utils/cn';
import { ENUMS, enumLabel, type TenantProfile } from '../../../models/profile.models';
import { SelectInputComponent } from '../../profile-kit/select-input/select-input.component';

export interface SuspendResult {
  reason: string;
  note: string;
  when: 'now' | 'schedule';
  at?: string;
}

let suspSeq = 0;

@Component({
  selector: 'app-suspend-dialog',
  standalone: true,
  imports: [
    ButtonComponent,
    DialogComponent,
    FieldComponent,
    IconComponent,
    RadioCardsComponent,
    ReactiveFormsModule,
    SelectInputComponent,
  ],
  templateUrl: './suspend-dialog.component.html',
  styleUrl: './suspend-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuspendDialogComponent {
  private readonly fb = inject(FormBuilder);

  readonly tenant = input.required<TenantProfile>();

  readonly closed = output<void>();
  readonly confirmed = output<SuspendResult>();

  readonly uid = `susp-${++suspSeq}`;
  readonly inputCls = INPUT_CLS;

  readonly reasonOptions = ENUMS.suspension_reason_code.map((v) => ({
    value: v,
    label: enumLabel(v),
  }));

  readonly effectiveOptions: readonly RadioCardOption<'now' | 'schedule'>[] = [
    { value: 'now', title: 'Immediately', desc: 'Sessions end within 60 seconds.' },
    { value: 'schedule', title: 'Schedule', desc: 'Pick a date and time (IST).' },
  ];

  readonly form = this.fb.nonNullable.group({
    reason: [''],
    note: [''],
    when: ['now' as 'now' | 'schedule'],
    at: ['2026-03-11T09:00'],
    typed: [''],
  });

  private readonly formVal = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });

  readonly matched = computed(() => {
    const val = this.formVal();
    return (val.typed ?? '').trim().toLowerCase() === this.tenant().display_name.toLowerCase();
  });

  readonly missingMessage = computed(() => {
    const val = this.formVal();
    const phrase = this.tenant().display_name;
    if (!val.reason) return 'Choose a suspension reason.';
    if ((val.note ?? '').trim().length < 10) return 'Add a note of at least 10 characters.';
    if (!this.matched()) return `Type “${phrase}” to confirm.`;
    return '';
  });

  readonly textareaClass = computed(() =>
    cn(INPUT_CLS, 'h-auto resize-none py-2 leading-5'),
  );

  readonly confirmInputClass = computed(() =>
    cn(INPUT_CLS, this.matched() && 'border-ok'),
  );

  setReason(reason: string): void {
    this.form.controls.reason.setValue(reason);
  }

  setWhen(when: 'now' | 'schedule'): void {
    this.form.controls.when.setValue(when);
  }

  submit(): void {
    if (this.missingMessage()) return;
    const raw = this.form.getRawValue();
    this.confirmed.emit({
      reason: raw.reason,
      note: raw.note,
      when: raw.when,
      at: raw.when === 'schedule' ? raw.at : undefined,
    });
  }
}
