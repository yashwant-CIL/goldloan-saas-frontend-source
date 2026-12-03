import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { CommonModule } from '@angular/common';

export interface BarChartSeries {
  name: string;
  color: string;
  data: number[];
}

@Component({
  selector: 'app-vertical-bar-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './vertical-bar-chart.component.html',
  styleUrl: './vertical-bar-chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class VerticalBarChartComponent {
  // Data Inputs
  title = input<string>('');
  yAxisLabel = input<string>('');
  categories = input.required<string[]>();
  series = input.required<BarChartSeries[]>();

  // Dimension & Spacing Inputs
  barMaxWidth = input<string>('18px'); // max width for bars, scales down responsively
  barGap = input<string>('0.25rem'); // space between bars in same group
  height = input<string>('300px'); // height of chart area

  // Display toggles
  showLegend = input<boolean>(true);
  showGridLines = input<boolean>(true);
  showMenuIcon = input<boolean>(false);
  headerPosition = input<'top' | 'bottom' | 'left' | 'right'>('top');
  headerAlign = input<'left' | 'center' | 'right'>('center');
  legendPosition = input<'top' | 'bottom' | 'left' | 'right'>('bottom');
  legendAlign = input<'left' | 'center' | 'right'>('center');
  showValuesInLegend = input<boolean>(false);
  valuePrefix = input<string>('');
  valueSuffix = input<string>('');

  // Y-Axis configurations
  yAxisTicksCount = input<number>(4); // how many intervals to display
  forceMaxY = input<number | null>(null); // override auto-calc max

  // State
  hoveredBar = signal<{ seriesName: string; category: string; value: number } | null>(null);

  // Layout Helpers
  getTitleAlignClass() {
    const align = this.headerAlign();
    const pos = this.headerPosition();

    const textAlign =
      align === 'left' ? 'text-left' : align === 'right' ? 'text-right' : 'text-center';
    const itemsAlign =
      align === 'left' ? 'items-start' : align === 'right' ? 'items-end' : 'items-center';

    return `${textAlign} ${itemsAlign} ${pos === 'left' || pos === 'right' ? 'flex flex-col justify-center' : ''}`;
  }

  getContainerClasses() {
    const hPos = this.headerPosition();
    const lPos = this.legendPosition();

    return `pos-header-${hPos} pos-legend-${lPos}`;
  }

  getLegendClasses() {
    const pos = this.legendPosition();
    const align = this.legendAlign();

    const flexAlign =
      align === 'left' ? 'justify-start' : align === 'right' ? 'justify-end' : 'justify-center';
    const flexItems =
      align === 'left' ? 'items-start' : align === 'right' ? 'items-end' : 'items-center';

    const direction = pos === 'top' || pos === 'bottom' ? 'flex-row' : 'flex-col';

    return `${direction} ${flexAlign} ${flexItems} ${pos === 'top' ? 'mb-6' : pos === 'bottom' ? 'mt-6' : pos === 'left' ? 'mr-6' : 'ml-6'} flex-wrap`;
  }

  // Computations
  maxValue = computed(() => {
    // If strict max value is provided (e.g., 200 for exact image matching)
    if (this.forceMaxY() !== null && this.forceMaxY() !== undefined) {
      return this.forceMaxY()!;
    }

    let max = 0;
    this.series().forEach((s) => {
      s.data.forEach((val) => {
        if (val > max) max = val;
      });
    });

    // Scale max up to next clean interval for default behavior
    if (max === 0) return 100; // prevent divide by zero

    // dynamic step rounding to ensure nice grid lines
    let step = 10;
    if (max > 100) step = 50;
    if (max > 500) step = 100;
    if (max > 1000) step = 500;

    return Math.ceil(max / step) * step;
  });

  yAxisTicks = computed(() => {
    const max = this.maxValue();
    const count = this.yAxisTicksCount();
    const ticks = [];
    for (let i = 0; i <= count; i++) {
      ticks.push(Math.round((max / count) * i));
    }
    return ticks; // e.g. [0, 50, 100, 150, 200]
  });

  setHover(seriesName: string, category: string, value: number) {
    this.hoveredBar.set({ seriesName, category, value });
  }

  clearHover() {
    this.hoveredBar.set(null);
  }
}
