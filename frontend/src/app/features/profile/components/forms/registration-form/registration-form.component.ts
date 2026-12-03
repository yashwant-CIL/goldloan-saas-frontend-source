import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { enumLabel, type ProfileRecord } from '../../../models/profile.models';
import { InlineNoteComponent } from '../../profile-kit/inline-note/inline-note.component';
import { buildRegistrationSections } from '../form-mappers';
import { RecordSlideOverComponent } from '../record-slide-over/record-slide-over.component';

@Component({
  selector: 'app-registration-form',
  standalone: true,
  imports: [InlineNoteComponent, RecordSlideOverComponent],
  templateUrl: './registration-form.component.html',
  styleUrl: './registration-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegistrationFormComponent {
  readonly initial = input.required<ProfileRecord>();
  readonly existing = input<boolean>(false);
  readonly numberLocked = input<boolean>(false);
  readonly presetErrors = input<boolean>(false);

  readonly closed = output<void>();
  readonly saved = output<ProfileRecord>();

  readonly sections = computed(() =>
    buildRegistrationSections(this.existing(), this.numberLocked()),
  );

  readonly subtitle = computed(() => {
    if (!this.existing()) return 'Verification starts as Unverified.';
    const t = this.initial()['registration_type'];
    return t ? enumLabel(String(t)) : null;
  });
}
