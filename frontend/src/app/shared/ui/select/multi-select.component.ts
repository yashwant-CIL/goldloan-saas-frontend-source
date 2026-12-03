import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import { PopoverComponent } from '../popover/popover.component';

@Component({
  selector: 'app-multi-select',
  standalone: true,
  imports: [PopoverComponent, IconComponent],
  templateUrl: './multi-select.component.html',
  styleUrl: './multi-select.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MultiSelectComponent {
  readonly label = input.required<string>();
  readonly options = input.required<readonly string[]>();
  readonly value = input.required<readonly string[]>();
  readonly width = input<number>(232);

  readonly valueChange = output<string[]>();

  readonly open = signal(false);

  readonly summary = computed(() => {
    const val = this.value();
    if (val.length === 0) return 'All';
    if (val.length === 1) return val[0];
    return `${val.length} selected`;
  });

  isSelected(option: string): boolean {
    return this.value().includes(option);
  }

  toggleOption(option: string): void {
    const cur = this.value();
    const next = cur.includes(option) ? cur.filter((x) => x !== option) : [...cur, option];
    this.valueChange.emit(next);
  }

  clearAll(): void {
    this.valueChange.emit([]);
  }

  selectAll(): void {
    this.valueChange.emit([...this.options()]);
  }
}
