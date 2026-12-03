import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import { TooltipComponent } from '../tooltip/tooltip.component';
import type { IconName } from '../icon/icon.paths';
import { cn } from '../../utils/cn';

@Component({
  selector: 'app-menu-item',
  standalone: true,
  imports: [IconComponent, TooltipComponent],
  templateUrl: './menu-item.component.html',
  styleUrl: './menu-item.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuItemComponent {
  readonly icon = input<IconName | null>(null);
  readonly tone = input<'default' | 'bad'>('default');
  readonly hint = input<string | null>(null);
  readonly disabledReason = input<string | null>(null);

  readonly selected = output<void>();

  readonly classes = computed(() =>
    cn(
      'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium outline-none hover:bg-subtle focus-visible:bg-subtle focus-visible:outline-none',
      this.tone() === 'bad' ? 'text-bad-fg' : 'text-fg',
      this.disabledReason() && 'cursor-not-allowed opacity-45 hover:bg-transparent',
    ),
  );

  onClick(): void {
    if (this.disabledReason()) return;
    this.selected.emit();
  }
}
