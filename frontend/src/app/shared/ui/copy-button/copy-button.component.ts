import { ChangeDetectionStrategy, Component, PLATFORM_ID, inject, input } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { IconButtonComponent } from '../button/icon-button.component';
import { ToastService } from '../toast/toast.service';

@Component({
  selector: 'app-copy-button',
  standalone: true,
  imports: [IconButtonComponent],
  templateUrl: './copy-button.component.html',
  styleUrl: './copy-button.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CopyButtonComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly toast = inject(ToastService);

  readonly value = input.required<string>();
  readonly label = input.required<string>();

  copy(event: MouseEvent): void {
    event.stopPropagation();
    if (isPlatformBrowser(this.platformId) && navigator.clipboard) {
      navigator.clipboard.writeText(this.value()).catch(() => {});
    }
    this.toast.show(`${this.label()} copied`);
  }
}
