import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

function hashHue(value: string): number {
  let h = 0;
  for (const ch of value) {
    h = (h * 31 + ch.charCodeAt(0)) % 360;
  }
  return h;
}

@Component({
  selector: 'app-avatar',
  standalone: true,
  templateUrl: './avatar.component.html',
  styleUrl: './avatar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarComponent {
  readonly initials = input.required<string>();
  readonly hue = input<number | undefined>(undefined);
  readonly size = input<number>(28);
  readonly label = input<string | null>(null);

  readonly effectiveHue = computed(() => this.hue() ?? hashHue(this.initials()));
  readonly fontSizePx = computed(() => `${this.size() * 0.38}px`);
  readonly sizePx = computed(() => `${this.size()}px`);
}
