import { ChangeDetectionStrategy, Component, effect, input, signal } from '@angular/core';
import { BadgeComponent } from '../../../../../shared/ui/badge/badge.component';
import { IconComponent } from '../../../../../shared/ui/icon/icon.component';
import { TooltipComponent } from '../../../../../shared/ui/tooltip/tooltip.component';
import type { DeclarationRecord } from '../../../models/profile.models';
import { FieldCellComponent } from '../../profile-kit/field-cell/field-cell.component';

@Component({
  selector: 'app-declaration-tab',
  standalone: true,
  imports: [BadgeComponent, FieldCellComponent, IconComponent, TooltipComponent],
  templateUrl: './declaration-tab.component.html',
  styleUrl: './declaration-tab.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeclarationTabComponent {
  readonly decl = input.required<DeclarationRecord>();
  readonly defaultOpen = input<boolean>(false);

  readonly expanded = signal(false);

  constructor() {
    effect(() => {
      if (this.defaultOpen()) {
        this.expanded.set(true);
      }
    });
  }

  toggle(): void {
    this.expanded.update((v) => !v);
  }
}
