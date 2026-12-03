import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CopyButtonComponent } from '../../../../../shared/ui/copy-button/copy-button.component';
import { IconComponent } from '../../../../../shared/ui/icon/icon.component';
import { TooltipComponent } from '../../../../../shared/ui/tooltip/tooltip.component';
import { cn } from '../../../../../shared/utils/cn';

@Component({
  selector: 'app-field-cell',
  standalone: true,
  imports: [CopyButtonComponent, IconComponent, TooltipComponent],
  templateUrl: './field-cell.component.html',
  styleUrl: './field-cell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FieldCellComponent {
  readonly label = input.required<string>();
  readonly copy = input<string | null>(null);
  readonly copyLabel = input<string | null>(null);
  readonly locked = input<boolean>(false);
  readonly full = input<boolean>(false);
  readonly small = input<boolean>(false);
  readonly empty = input<boolean>(false);
  readonly emptyText = input<string | null>(null);

  readonly hostClass = computed(() => cn('min-w-0', this.full() && 'col-span-full'));
  readonly ddClass = computed(() =>
    cn('mt-1 flex min-h-6 flex-wrap items-center gap-x-1.5 text-sm text-fg', this.small() && 'text-[13px]'),
  );
}
