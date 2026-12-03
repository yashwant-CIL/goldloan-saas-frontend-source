import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import type { IconName } from '../icon/icon.paths';
import { cn } from '../../utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive' | 'link';

const BUTTON_STYLES: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-hover shadow-[inset_0_1px_0_rgb(255_255_255/0.12)]',
  secondary: 'bg-surface text-fg border border-line hover:bg-subtle hover:border-line-strong',
  ghost: 'text-fg-muted hover:bg-subtle hover:text-fg',
  destructive: 'bg-bad text-white hover:opacity-90',
  link: 'text-brand-fg hover:underline underline-offset-4 px-0! h-auto!',
};

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './button.component.html',
  styleUrl: './button.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonComponent {
  readonly variant = input<ButtonVariant>('secondary');
  readonly size = input<'sm' | 'md'>('md');
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly disabled = input<boolean>(false);
  readonly icon = input<IconName | null>(null);
  readonly iconRight = input<IconName | null>(null);
  readonly spinIcon = input<boolean>(false);
  readonly extraClass = input<string>('');
  readonly ariaLabel = input<string | null>(null);

  readonly clicked = output<MouseEvent>();

  readonly classes = computed(() =>
    cn(
      'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg font-medium whitespace-nowrap transition-colors disabled:opacity-50',
      this.size() === 'sm' ? 'h-8 px-2.5 text-[13px]' : 'h-9 px-3.5 text-sm',
      BUTTON_STYLES[this.variant()],
      this.extraClass(),
    ),
  );
}
