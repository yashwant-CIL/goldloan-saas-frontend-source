import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { DialogComponent } from '../../../../../shared/ui/dialog/dialog.component';
import { FieldComponent } from '../../../../../shared/ui/select/field.component';
import { INPUT_CLS, cn } from '../../../../../shared/utils/cn';
import type { TenantProfile } from '../../../models/profile.models';
import { InlineNoteComponent } from '../../profile-kit/inline-note/inline-note.component';
import { SelectInputComponent } from '../../profile-kit/select-input/select-input.component';

const REJECT_REASONS = [
  'Regulatory registration invalid',
  'Documents incomplete or inconsistent',
  'Failed risk or sanctions screening',
  'Duplicate of an existing tenant',
].map((x) => ({ value: x, label: x }));

let decSeq = 0;

@Component({
  selector: 'app-decision-dialog',
  standalone: true,
  imports: [
    ButtonComponent,
    DialogComponent,
    FieldComponent,
    InlineNoteComponent,
    SelectInputComponent,
  ],
  templateUrl: './decision-dialog.component.html',
  styleUrl: './decision-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DecisionDialogComponent {
  readonly kind = input.required<'approve' | 'reject'>();
  readonly tenant = input.required<TenantProfile>();

  readonly closed = output<void>();
  readonly confirmed = output<{ remarks: string; reason?: string }>();

  readonly uid = `dec-${++decSeq}`;
  readonly rejectReasons = REJECT_REASONS;
  readonly remarks = signal('');
  readonly reason = signal('');

  readonly isReject = computed(() => this.kind() === 'reject');
  readonly missingMessage = computed(() => {
    if (!this.isReject()) return '';
    if (!this.reason()) return 'Choose a reason.';
    if (this.remarks().trim().length < 10) return 'Add remarks of at least 10 characters.';
    return '';
  });

  readonly textareaClass = computed(() => cn(INPUT_CLS, 'h-auto resize-none py-2 leading-5'));

  onRemarksInput(event: Event): void {
    this.remarks.set((event.target as HTMLTextAreaElement).value);
  }

  submit(): void {
    if (this.missingMessage()) return;
    this.confirmed.emit({ remarks: this.remarks(), reason: this.reason() || undefined });
  }
}
