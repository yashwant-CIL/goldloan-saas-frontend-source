import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { DialogComponent } from '../../../../../shared/ui/dialog/dialog.component';
import { IconComponent } from '../../../../../shared/ui/icon/icon.component';
import { FieldComponent } from '../../../../../shared/ui/select/field.component';
import { INPUT_CLS, cn } from '../../../../../shared/utils/cn';
import { InlineNoteComponent } from '../../profile-kit/inline-note/inline-note.component';
import { SelectInputComponent } from '../../profile-kit/select-input/select-input.component';

const REVEAL_REASONS = [
  'Regulatory inspection or audit',
  'Customer or tenant support request',
  'Fraud or security investigation',
  'Contract or KYC verification',
  'Other',
];

let revealSeq = 0;

@Component({
  selector: 'app-reveal-dialog',
  standalone: true,
  imports: [
    ButtonComponent,
    DialogComponent,
    FieldComponent,
    IconComponent,
    InlineNoteComponent,
    SelectInputComponent,
  ],
  templateUrl: './reveal-dialog.component.html',
  styleUrl: './reveal-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RevealDialogComponent {
  readonly label = input.required<string>();

  readonly closed = output<void>();
  readonly confirmed = output<string>();

  readonly uid = `rev-${++revealSeq}`;
  readonly reasonOptions = REVEAL_REASONS.map((r) => ({ value: r, label: r }));
  readonly reason = signal('');
  readonly details = signal('');

  readonly isOther = computed(() => this.reason() === 'Other');
  readonly missingMessage = computed(() => {
    const r = this.reason();
    if (!r) return 'A reason is required.';
    if (this.isOther() && this.details().trim().length < 10) {
      return 'Describe the reason (10 characters or more).';
    }
    return '';
  });

  readonly textareaClass = computed(() => cn(INPUT_CLS, 'h-auto resize-none py-2 leading-5'));

  onDetailsInput(event: Event): void {
    this.details.set((event.target as HTMLTextAreaElement).value);
  }

  submit(): void {
    if (this.missingMessage()) return;
    const r = this.reason();
    this.confirmed.emit(this.isOther() ? `${r}: ${this.details()}` : r);
  }
}
