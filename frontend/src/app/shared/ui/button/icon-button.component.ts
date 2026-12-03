import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import type { IconName } from '../icon/icon.paths';
import { cn } from '../../utils/cn';

@Component({
  selector: 'app-icon-button',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './icon-button.component.html',
  styleUrl: './icon-button.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconButtonComponent {
  readonly icon = input.required<IconName>();
  readonly label = input.required<string>();
  readonly size = input<'sm' | 'md'>('md');
  readonly disabled = input<boolean>(false);
  readonly extraClass = input<string>('');
  readonly ariaExpanded = input<boolean | null>(null);
  readonly ariaHaspopup = input<'menu' | 'listbox' | 'dialog' | null>(null);
  readonly ariaControls = input<string | null>(null);

  readonly clicked = output<MouseEvent>();

  readonly classes = computed(() =>
    cn(
      'relative inline-flex shrink-0 items-center justify-center rounded-lg text-fg-subtle transition-colors hover:bg-subtle hover:text-fg disabled:opacity-50',
      this.size() === 'sm' ? 'size-7' : 'size-9',
      this.extraClass(),
    ),
  );
}
