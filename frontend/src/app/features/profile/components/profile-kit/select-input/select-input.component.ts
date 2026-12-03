import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { IconComponent } from '../../../../../shared/ui/icon/icon.component';
import { INPUT_CLS, cn } from '../../../../../shared/utils/cn';

const INVALID_CLS = 'border-bad hover:border-bad focus:border-bad focus:ring-bad/15';

@Component({
  selector: 'app-select-input',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './select-input.component.html',
  styleUrl: './select-input.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectInputComponent {
  readonly id = input<string | null>(null);
  readonly value = input<string>('');
  readonly options = input.required<readonly { value: string; label: string }[]>();
  readonly placeholder = input<string>('Select…');
  readonly invalid = input<boolean>(false);
  readonly describedBy = input<string | null>(null);
  readonly disabled = input<boolean>(false);

  readonly valueChange = output<string>();

  readonly selectClass = computed(() =>
    cn(
      INPUT_CLS,
      'appearance-none pr-9',
      !this.value() && 'text-fg-subtle',
      this.invalid() && INVALID_CLS,
    ),
  );

  onSelectChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.valueChange.emit(target.value);
  }
}
