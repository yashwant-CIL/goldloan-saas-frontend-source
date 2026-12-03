import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import type { ProfileRecord } from '../../../models/profile.models';
import { buildAddressSections } from '../form-mappers';
import { RecordSlideOverComponent } from '../record-slide-over/record-slide-over.component';

@Component({
  selector: 'app-address-form',
  standalone: true,
  imports: [RecordSlideOverComponent],
  templateUrl: './address-form.component.html',
  styleUrl: './address-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddressFormComponent {
  readonly initial = input.required<ProfileRecord>();
  readonly existing = input<boolean>(false);

  readonly closed = output<void>();
  readonly saved = output<ProfileRecord>();

  readonly sections = buildAddressSections();

  readonly subtitle = computed(() => {
    if (!this.existing()) return 'Verification starts as Unverified.';
    const lbl = this.initial()['address_label'];
    return lbl ? String(lbl) : null;
  });
}
