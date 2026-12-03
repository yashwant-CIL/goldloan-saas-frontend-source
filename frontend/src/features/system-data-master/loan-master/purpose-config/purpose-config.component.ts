import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { IMAGES } from '../../../../utils/images.constants';
import { Router } from '@angular/router';

@Component({
  selector: 'app-purpose-config',
  imports: [CardComponent, IconComponent],
  templateUrl: './purpose-config.component.html',
  styleUrl: './purpose-config.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PurposeConfigComponent {
  private router = inject(Router);
  img = IMAGES;

  onAddNewPurpose(): void {
    this.router.navigate(['/maintenance/loan-master/loan-purpose-config/add-loan-purpose']);
  }
}
