import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { cn } from '../../../../../shared/utils/cn';

@Component({
  selector: 'app-brand-logo',
  standalone: true,
  templateUrl: './brand-logo.component.html',
  styleUrl: './brand-logo.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BrandLogoComponent {
  readonly size = input<number>(56);
  readonly extraClass = input<string>('');

  readonly classes = computed(() =>
    cn('shrink-0 rounded-[14px] ring-1 ring-black/10', this.extraClass()),
  );
}
