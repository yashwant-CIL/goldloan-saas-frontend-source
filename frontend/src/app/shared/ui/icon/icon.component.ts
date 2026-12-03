import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ICON_PATHS, type IconName, type SvgEl } from './icon.paths';

@Component({
  selector: 'app-icon',
  standalone: true,
  templateUrl: './icon.component.html',
  styleUrl: './icon.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconComponent {
  readonly name = input.required<IconName>();
  readonly size = input<number>(16);
  readonly strokeWidth = input<number>(2);
  readonly fill = input<'none' | 'currentColor'>('none');
  readonly svgClass = input<string>('');
  readonly ariaLabel = input<string | null>(null);

  readonly nodes = computed<readonly SvgEl[]>(() => ICON_PATHS[this.name()] ?? []);
  readonly ariaHidden = computed(() => (this.ariaLabel() ? null : 'true'));
}
