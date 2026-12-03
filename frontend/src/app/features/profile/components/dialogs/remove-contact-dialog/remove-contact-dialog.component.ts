import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { DialogComponent } from '../../../../../shared/ui/dialog/dialog.component';
import { fmtDate } from '../../../data/profile.mock';
import { enumLabel, type ContactRecord } from '../../../models/profile.models';
import { InlineNoteComponent } from '../../profile-kit/inline-note/inline-note.component';

@Component({
  selector: 'app-remove-contact-dialog',
  standalone: true,
  imports: [ButtonComponent, DialogComponent, InlineNoteComponent],
  templateUrl: './remove-contact-dialog.component.html',
  styleUrl: './remove-contact-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RemoveContactDialogComponent {
  readonly contact = input.required<ContactRecord>();

  readonly closed = output<void>();
  readonly confirmed = output<void>();

  readonly roleText = computed(() => enumLabel(this.contact().contact_type).toLowerCase());
  readonly todayFormatted = fmtDate('2026-03-10');
}
