import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

@Component({
  selector: 'app-map-preview',
  standalone: true,
  templateUrl: './map-preview.component.html',
  styleUrl: './map-preview.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapPreviewComponent {
  readonly lat = input.required<number>();
  readonly lng = input.required<number>();
  readonly accuracy = input<number | null>(null);
  readonly label = input.required<string>();

  readonly width = 260;
  readonly height = 190;

  readonly geometry = computed(() => {
    const la = this.lat();
    const ln = this.lng();
    const acc = this.accuracy() ?? 20;
    const r = seeded(Math.round(la * 1e4) ^ Math.round(ln * 1e4));
    const vx = [0, 1, 2, 3, 4].map((i) => {
      const x1 = 12 + i * 62 + (r() - 0.5) * 22;
      return { x1, x2: x1 + (r() - 0.5) * 14 };
    });
    const hy = [0, 1, 2, 3].map((i) => {
      const y1 = 14 + i * 56 + (r() - 0.5) * 18;
      return { y1, y2: y1 + (r() - 0.5) * 14 };
    });
    const minor = Array.from({ length: 5 }, () => {
      const x = 20 + r() * 220;
      const y = 10 + r() * 170;
      const horiz = r() > 0.5;
      const len = 50 + r() * 90;
      return { x1: x, y1: y, x2: horiz ? x + len : x, y2: horiz ? y : y + len };
    });
    const bend = 0.45 + r() * 0.2;
    const rad = Math.min(48, 14 + acc * 0.9);
    const riverPath = `M0 ${this.height * 0.72} Q ${this.width * 0.28} ${this.height * bend} ${this.width * 0.46} ${this.height * 0.94} L ${this.width * 0.4} ${this.height} L0 ${this.height} Z`;
    const roadPath = `M0 ${this.height * 0.3} L${this.width} ${this.height * 0.62}`;
    return { vx, hy, minor, rad, riverPath, roadPath };
  });

  readonly ariaLabel = computed(() => {
    const fmt = (n: number, p: string, q: string) =>
      `${Math.abs(n).toFixed(4)}° ${n >= 0 ? p : q}`;
    return `Map preview of ${this.label()} at ${fmt(this.lat(), 'N', 'S')}, ${fmt(this.lng(), 'E', 'W')}`;
  });
}
