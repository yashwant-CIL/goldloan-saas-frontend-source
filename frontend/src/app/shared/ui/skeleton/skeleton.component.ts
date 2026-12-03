import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { cn } from '../../utils/cn';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  templateUrl: './skeleton.component.html',
  styleUrl: './skeleton.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonComponent {
  readonly extraClass = input<string>('');
  readonly widthPx = input<number | null>(null);

  readonly classes = computed(() => cn('skeleton rounded-md', this.extraClass()));
  readonly widthStyle = computed(() => (this.widthPx() !== null ? `${this.widthPx()}px` : null));
}
