import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { IMAGES } from '../../../../utils/images.constants';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';

export interface DashboardCardConfig {
  key: string;
  title: string;
  unit: 'percent' | 'days' | 'rank';
  primaryLabel: string;
  secondaryLabel: string;
  iconType: 'chart' | 'clock' | 'trophy'; // Controlled for SVGs
  colorClass: string;
}

export interface MetricData {
  key: string;
  currentValue: number;
  comparisonValue: number;
  trend?: number;
  badge?: string;
}
@Component({
  selector: 'app-performance-insight',
  imports: [IconComponent],
  templateUrl: './performance-insight.component.html',
  styleUrl: './performance-insight.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PerformanceInsightComponent {
  // config = input.required<DashboardCardConfig>();
  config = input<DashboardCardConfig>({
    key: '',
    title: '',
    unit: 'percent',
    primaryLabel: '',
    secondaryLabel: '',
    iconType: 'chart',
    colorClass: '',
  });
  data = input<MetricData>();
  img = IMAGES;
  formattedPrimary = computed(() => this.format(this.data()?.currentValue ?? 0));
  formattedSecondary = computed(() => this.format(this.data()?.comparisonValue ?? 0));

  trendSuffix = computed(() => {
    const u = this.config().unit;
    return u === 'days' ? ' days faster' : u === 'percent' ? '% above avg' : '';
  });

  private format(val: number): string {
    const unit = this.config().unit;
    if (unit === 'percent') return `${val}%`;
    if (unit === 'days') return `${val}d`;
    if (unit === 'rank') return `#${val}`;
    return val.toString();
  }
  getAbsoluteValue(value: number): number {
    return Math.abs(value);
  }
}
