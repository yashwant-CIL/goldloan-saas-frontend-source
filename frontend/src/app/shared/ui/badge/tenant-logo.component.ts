import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

function hashHue(value: string): number {
  let h = 0;
  for (const ch of value) {
    h = (h * 31 + ch.charCodeAt(0)) % 360;
  }
  return h;
}

@Component({
  selector: 'app-tenant-logo',
  standalone: true,
  templateUrl: './tenant-logo.component.html',
  styleUrl: './tenant-logo.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TenantLogoComponent {
  readonly name = input.required<string>();
  readonly size = input<number>(28);

  readonly initials = computed(() => {
    const words = this.name()
      .replace(/[^A-Za-z ]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);
    return (words[0]?.[0] ?? '') + (words[1]?.[0] ?? '');
  });

  readonly hue = computed(() => hashHue(this.name()));
  readonly sizePx = computed(() => `${this.size()}px`);
  readonly fontSizePx = computed(() => `${this.size() * 0.36}px`);
}
