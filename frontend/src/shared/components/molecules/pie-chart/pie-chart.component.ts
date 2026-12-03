import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { CommonModule } from '@angular/common';

export interface PieChartData {
  label: string;
  value: number;
  color?: string;
  [key: string]: unknown;
}

export interface PieChartSlice {
  data: PieChartData;
  percentage: number;
  color: string;
  strokeDasharray: string;
  strokeDashoffset: number;
}

@Component({
  selector: 'app-pie-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pie-chart.component.html',
  styleUrl: './pie-chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class PieChartComponent {
  data = input.required<PieChartData[]>();
  type = input<'pie' | 'donut'>('donut');
  size = input<string>('250px');
  thickness = input<number>(25); // thickness in SVG coordinate space (max around 31.83 for full pie)
  colors = input<string[]>([
    '#3b82f6',
    '#10b981',
    '#f59e0b',
    '#ef4444',
    '#8b5cf6',
    '#ec4899',
    '#06b6d4',
    '#f97316',
  ]);
  gap = input<number>(1); // roughly percent gap
  showLegend = input<boolean>(true);
  legendPosition = input<'top' | 'bottom' | 'left' | 'right'>('bottom');
  showTooltip = input<boolean>(true);
  tooltipFormatter = input<((item: PieChartData, percentage: number) => string) | null>(null);
  showLabelsInside = input<boolean>(false);
  animated = input<boolean>(true);
  interactive = input<boolean>(true);
  centerText = input<string>('');
  centerSubtext = input<string>('');
  valuePrefix = input<string>('');
  valueSuffix = input<string>('');
  headerPosition = input<'top' | 'bottom' | 'left' | 'right'>('top');
  headerAlign = input<'left' | 'center' | 'right'>('center');
  legendAlign = input<'left' | 'center' | 'right'>('center');
  showValuesInLegend = input<boolean>(false);

  title = input<string>('');
  description = input<string>('');

  hoveredIndex = signal<number | null>(null);
  mouseX = signal<number>(0);
  mouseY = signal<number>(0);

  total = computed(() => {
    return this.data().reduce((acc, curr) => acc + curr.value, 0);
  });

  slices = computed(() => {
    const dataList = this.data();
    const totalVal = this.total();
    if (totalVal === 0) return [];

    const defaultColors = this.colors();
    const circumference = 100;
    const gapVal = this.gap();

    let accumulatedPercent = 0;

    return dataList.map((item, index) => {
      const percentage = (item.value / totalVal) * 100;
      const color = item.color || defaultColors[index % defaultColors.length];

      // We subtract gapVal to create visual gaps between slices
      const drawPercentage = Math.max(0, percentage - gapVal);
      const strokeDasharray = `${drawPercentage} ${circumference - drawPercentage}`;
      const strokeDashoffset = 25 - accumulatedPercent;

      accumulatedPercent += percentage;

      return {
        data: item,
        percentage,
        color,
        strokeDasharray,
        strokeDashoffset,
      };
    });
  });

  getStrokeWidth(): number {
    return this.type() === 'pie' ? 31.83 : this.thickness();
  }

  viewBox = computed(() => {
    const strokeW = this.getStrokeWidth();
    const radius = 15.91549430918954;
    // Stroke draws symmetrically inside and outside the radius
    const outerRadius = radius + strokeW / 2;
    const minX = 21 - outerRadius;
    const minY = 21 - outerRadius;
    const width = outerRadius * 2;
    const height = outerRadius * 2;
    // Add small buffer to prevent anti-aliasing clipping
    const buffer = 0.5;
    return `${minX - buffer} ${minY - buffer} ${width + buffer * 2} ${height + buffer * 2}`;
  });

  setHover(index: number | null, event?: MouseEvent) {
    if (this.interactive()) {
      this.hoveredIndex.set(index);
      if (index !== null && event) {
        this.updateMousePosition(event);
      }
    }
  }

  updateMousePosition(event: MouseEvent) {
    if (this.interactive() && this.hoveredIndex() !== null) {
      const container = (event.currentTarget as Element).closest('.chart-container');
      if (container) {
        const rect = container.getBoundingClientRect();
        this.mouseX.set(event.clientX - rect.left);
        this.mouseY.set(event.clientY - rect.top);
      }
    }
  }

  getLegendClasses() {
    const pos = this.legendPosition();
    const align = this.legendAlign();

    const flexAlign =
      align === 'left' ? 'justify-start' : align === 'right' ? 'justify-end' : 'justify-center';
    const flexItems =
      align === 'left' ? 'items-start' : align === 'right' ? 'items-end' : 'items-center';

    const direction = pos === 'top' || pos === 'bottom' ? 'flex-row' : 'flex-col';

    return `${direction} ${flexAlign} ${flexItems} ${pos === 'top' ? 'mb-4' : pos === 'bottom' ? 'mt-4' : pos === 'left' ? 'mr-4' : 'ml-4'} flex-wrap`;
  }

  getContainerClasses() {
    const hPos = this.headerPosition();
    const lPos = this.legendPosition();

    return `pos-header-${hPos} pos-legend-${lPos}`;
  }

  getTitleAlignClass() {
    const align = this.headerAlign();
    const pos = this.headerPosition();

    const textAlign =
      align === 'left' ? 'text-left' : align === 'right' ? 'text-right' : 'text-center';
    const itemsAlign =
      align === 'left' ? 'items-start' : align === 'right' ? 'items-end' : 'items-center';

    return `${textAlign} ${itemsAlign} ${pos === 'left' || pos === 'right' ? 'flex flex-col justify-center' : ''}`;
  }
}
