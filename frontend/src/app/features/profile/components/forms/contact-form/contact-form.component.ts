import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import type { ProfileRecord } from '../../../models/profile.models';
import { buildContactSections } from '../form-mappers';
import { RecordSlideOverComponent } from '../record-slide-over/record-slide-over.component';

@Component({
  selector: 'app-contact-form',
  standalone: true,
  imports: [RecordSlideOverComponent],
  templateUrl: './contact-form.component.html',
  styleUrl: './contact-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactFormComponent {
  readonly initial = input.required<ProfileRecord>();
  readonly existing = input<boolean>(false);
  readonly piiLocked = input<boolean>(false);

  readonly closed = output<void>();
  readonly saved = output<ProfileRecord>();

  readonly sections = computed(() => buildContactSections(this.piiLocked()));

  readonly subtitle = computed(() => {
    if (!this.existing()) return null;
    const lbl = this.initial()['contact_display_name'];
    return lbl ? String(lbl) : null;
  });
}
