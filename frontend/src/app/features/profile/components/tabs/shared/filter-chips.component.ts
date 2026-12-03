import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { IconComponent } from '../../../../../shared/ui/icon/icon.component';

export interface FilterChipItem {
  id: string;
  label: string;
  count: number;
  tone?: 'warn';
}

@Component({
  selector: 'app-filter-chips',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './filter-chips.component.html',
  styleUrl: './filter-chips.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilterChipsComponent {
  readonly items = input.required<readonly FilterChipItem[]>();
  readonly value = input.required<string>();
  readonly label = input.required<string>();

  readonly valueChange = output<string>();
}
