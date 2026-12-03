import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-segmented',
  standalone: true,
  templateUrl: './segmented.component.html',
  styleUrl: './segmented.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SegmentedComponent<T extends string = string> {
  readonly options = input.required<readonly T[]>();
  readonly value = input.required<T>();
  readonly label = input.required<string>();

  readonly valueChange = output<T>();
}
