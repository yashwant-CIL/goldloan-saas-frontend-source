import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { cn } from '../../utils/cn';
import { IconComponent } from '../icon/icon.component';
import type { IconName } from '../icon/icon.paths';
import { PopoverComponent } from '../popover/popover.component';

@Component({
  selector: 'app-single-select',
  standalone: true,
  imports: [PopoverComponent, IconComponent],
  templateUrl: './single-select.component.html',
  styleUrl: './single-select.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SingleSelectComponent {
  readonly label = input<string | null>(null);
  readonly icon = input<IconName | null>(null);
  readonly options = input.required<readonly string[]>();
  readonly value = input.required<string>();
  readonly width = input<number>(200);
  readonly placeholder = input<string | null>(null);
  readonly fullWidth = input<boolean>(false);
  readonly controlId = input<string | null>(null);

  readonly valueChange = output<string>();

  readonly open = signal(false);

  triggerClass(): string {
    return cn(
      'inline-flex h-9 items-center gap-2 rounded-lg border bg-surface px-3 text-[13px] whitespace-nowrap transition-colors hover:border-line-strong',
      this.fullWidth() ? 'w-full justify-between text-left' : 'shrink-0',
      this.open() ? 'border-brand ring-3 ring-brand/15' : 'border-line',
    );
  }

  choose(option: string, pop: PopoverComponent): void {
    this.valueChange.emit(option);
    pop.close(true);
  }
}
