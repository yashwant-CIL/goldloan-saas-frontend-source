import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type FlagCode = 'IN' | 'US' | 'EU' | 'GB' | 'SG' | 'AE' | 'KE';

const EU_STARS = Array.from({ length: 12 }, (_, i) => ({
  cx: +(10 + 4.2 * Math.cos((i * Math.PI) / 6)).toFixed(2),
  cy: +(7 + 4.2 * Math.sin((i * Math.PI) / 6)).toFixed(2),
}));

@Component({
  selector: 'app-flag',
  standalone: true,
  templateUrl: './flag.component.html',
  styleUrl: './flag.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FlagComponent {
  readonly code = input.required<string>();
  readonly normalizedCode = computed(() => this.code().toUpperCase());
  readonly usStripes = [0, 2, 4, 6, 8, 10, 12];
  readonly euStars = EU_STARS;
}
