import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { IconComponent } from '../../../../../shared/ui/icon/icon.component';
import type { IconName } from '../../../../../shared/ui/icon/icon.paths';

@Component({
  selector: 'app-tab-empty',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './tab-empty.component.html',
  styleUrl: './tab-empty.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabEmptyComponent {
  readonly icon = input.required<IconName>();
  readonly title = input.required<string>();
  readonly body = input.required<string>();
}
