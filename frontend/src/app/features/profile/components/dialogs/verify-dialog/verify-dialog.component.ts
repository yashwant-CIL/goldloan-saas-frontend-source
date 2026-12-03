import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { DialogComponent } from '../../../../../shared/ui/dialog/dialog.component';
import { FieldComponent } from '../../../../../shared/ui/select/field.component';
import { RadioCardsComponent, type RadioCardOption } from '../../../../../shared/ui/select/radio-cards.component';
import { INPUT_CLS, cn } from '../../../../../shared/utils/cn';
import type { VerificationStatus } from '../../../models/profile.models';
import { EnumValueComponent } from '../../profile-kit/enum-value/enum-value.component';

export interface VerifyResult {
  method: string;
  result: 'VERIFIED' | 'FAILED' | 'REVIEW_REQUIRED';
  remarks: string;
}

let verifySeq = 0;

@Component({
  selector: 'app-verify-dialog',
  standalone: true,
  imports: [
    ButtonComponent,
    DialogComponent,
    EnumValueComponent,
    FieldComponent,
    RadioCardsComponent,
  ],
  templateUrl: './verify-dialog.component.html',
  styleUrl: './verify-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VerifyDialogComponent {
  readonly title = input.required<string>();
  readonly subjectLabel = input.required<string>();
  readonly subjectSub = input<string | null>(null);
  readonly hint = input<string | null>(null);

  readonly closed = output<void>();
  readonly confirmed = output<VerifyResult>();

  readonly uid = `ver-${++verifySeq}`;
  readonly method = signal('registry');
  readonly result = signal<'VERIFIED' | 'FAILED' | 'REVIEW_REQUIRED'>('VERIFIED');
  readonly remarks = signal('');

  readonly resultChoices: readonly { value: VerifyResult['result']; desc: string }[] = [
    { value: 'VERIFIED', desc: 'Details match.' },
    { value: 'FAILED', desc: 'Details do not match.' },
    { value: 'REVIEW_REQUIRED', desc: 'Needs a second reviewer.' },
  ];

  readonly methodOptions = computed<readonly RadioCardOption<string>[]>(() => [
    {
      value: 'registry',
      title: 'Registry lookup',
      desc: this.hint() ?? 'Check the number against the issuing authority’s public registry.',
    },
    {
      value: 'document',
      title: 'Document review',
      desc: 'Compare the uploaded certificate with the entered details.',
    },
    {
      value: 'attest',
      title: 'Manual attestation',
      desc: 'Record a verification done outside the platform.',
    },
  ]);

  readonly needRemarks = computed(() => this.result() !== 'VERIFIED');
  readonly missingMessage = computed(() =>
    this.needRemarks() && this.remarks().trim().length < 5
      ? 'Remarks are required for this result.'
      : '',
  );

  readonly textareaClass = computed(() =>
    cn(
      INPUT_CLS,
      'h-auto resize-none py-2 leading-5',
      this.needRemarks() && !this.remarks().trim() && 'border-bad focus:border-bad focus:ring-bad/15',
    ),
  );

  resultCardClass(r: VerificationStatus): string {
    return cn(
      'flex cursor-pointer flex-col items-start gap-1.5 rounded-lg border p-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand',
      this.result() === r ? 'border-brand/60 bg-brand-soft' : 'border-line hover:border-line-strong',
    );
  }

  onRemarksInput(event: Event): void {
    this.remarks.set((event.target as HTMLTextAreaElement).value);
  }

  submit(): void {
    if (this.missingMessage()) return;
    this.confirmed.emit({
      method: this.method(),
      result: this.result(),
      remarks: this.remarks(),
    });
  }
}
