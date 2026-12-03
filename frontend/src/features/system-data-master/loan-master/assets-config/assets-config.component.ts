import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { IMAGES } from '../../../../utils/images.constants';
import { Router } from '@angular/router';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';

@Component({
  selector: 'app-assets-config',
  imports: [IconComponent, CardComponent],
  templateUrl: './assets-config.component.html',
  styleUrl: './assets-config.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssetsConfigComponent {
  private router = inject(Router);
  img = IMAGES;

  onAddNewAsset(): void {
    this.router.navigate(['/maintenance/loan-master/loan-assets-config/add-assets']);
  }
}
