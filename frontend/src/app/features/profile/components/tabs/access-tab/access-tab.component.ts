import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { BadgeComponent } from '../../../../../shared/ui/badge/badge.component';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { IconComponent } from '../../../../../shared/ui/icon/icon.component';
import { TooltipComponent } from '../../../../../shared/ui/tooltip/tooltip.component';
import { enumLabel, type AdminAccount } from '../../../models/profile.models';
import { ProfileStateService } from '../../../services/profile-state.service';
import { FieldCellComponent } from '../../profile-kit/field-cell/field-cell.component';
import { InlineNoteComponent } from '../../profile-kit/inline-note/inline-note.component';
import { MaskedValueComponent } from '../../profile-kit/masked-value/masked-value.component';

@Component({
  selector: 'app-access-tab',
  standalone: true,
  imports: [
    BadgeComponent,
    ButtonComponent,
    FieldCellComponent,
    IconComponent,
    InlineNoteComponent,
    MaskedValueComponent,
    TooltipComponent,
  ],
  templateUrl: './access-tab.component.html',
  styleUrl: './access-tab.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccessTabComponent {
  readonly state = inject(ProfileStateService);

  readonly admin = input.required<AdminAccount>();

  readonly changePassword = output<void>();
  readonly sendReset = output<void>();

  roleLabel(role: string): string {
    return enumLabel(role);
  }
}
