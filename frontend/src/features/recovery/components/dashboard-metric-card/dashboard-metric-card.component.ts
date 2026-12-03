import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, Input, input } from '@angular/core';
import { IMAGES } from '../../../../utils/images.constants';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';

// metric-card.types.ts

export type TrendDirection = 'up' | 'down' | 'neutral';

export type Tone = 'success' | 'danger' | 'warning' | 'info' | 'default';

export interface MetricMetaItem {
  label: string;
  value: string;
}

export interface MetricCardConfigItem {
  id: string;

  title: string;
  value: string;

  badge?: string;

  tone: Tone;

  // dynamic icon support
  icon: string;
  iconColor?: string;
  trend?: {
    value: string;
    direction: TrendDirection;
  };

  progress?: {
    value: number;
    total: number;
  };
  meta?: MetricMetaItem[];
  footer?: {
    icon?: string;
    iconColor?: string;
    text?: string;
  };
}

export interface MetricCardConfig {
  metricCardConfigItem: MetricCardConfigItem[];
  column: number;
}

@Component({
  selector: 'app-dashboard-metric-card',
  imports: [CommonModule, IconComponent],
  templateUrl: './dashboard-metric-card.component.html',
  styleUrl: './dashboard-metric-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardMetricCardComponent {
  cardsConfig = input<MetricCardConfig>({
    metricCardConfigItem: [],
    column: 1,
  });
  img = IMAGES;
  protected columns = computed(() => this.cardsConfig().column);
  protected toneConfig(tone: Tone): {
    bg: string;
    progress: string;
  } {
    const config: Record<
      Tone,
      {
        bg: string;
        progress: string;
      }
    > = {
      success: {
        bg: 'bg-emerald-50',
        progress: 'bg-emerald-600',
      },

      danger: {
        bg: 'bg-red-50',
        progress: 'bg-red-600',
      },

      warning: {
        bg: 'bg-amber-50',
        progress: 'bg-amber-500',
      },

      info: {
        bg: 'bg-sky-50',
        progress: 'bg-sky-500',
      },

      default: {
        bg: 'bg-slate-100',
        progress: 'bg-slate-500',
      },
    };

    return config[tone];
  }

  protected progressWidth(card: MetricCardConfigItem): number {
    if (!card.progress) {
      return 0;
    }

    return (card.progress.value / card.progress.total) * 100;
  }

  protected trendTextClass(direction: TrendDirection): string {
    const config: Record<TrendDirection, string> = {
      up: 'text-emerald-600',
      down: 'text-red-600',
      neutral: 'text-gray-500',
    };

    return config[direction];
  }

  protected trendConfig(direction: TrendDirection): {
    icon?: string;
    className?: string;
    color?: string;
  } {
    const config: Record<
      TrendDirection,
      {
        icon: string;
        className: string;
        color: string;
      }
    > = {
      up: {
        icon: this.img.ORANGE_TRADE_ARROW,
        className: 'text-green-600 rotate-0 h-5 w-5',
        color: '#00685F',
      },

      down: {
        icon: this.img.ORANGE_TRADE_ARROW,
        className: 'text-red-600 rotate-90 h-5 w-5',
        color: '#3D4947',
      },

      neutral: {
        icon: this.img.ORANGE_TRADE_ARROW,
        className: 'text-gray-500 rotate-90 h-5 w-5',
        color: '#64748B',
      },
    };

    return config[direction];
  }

  get gridClass(): string {
    const gridMap: Record<number, string> = {
      1: 'grid-cols-1',

      2: 'grid-cols-1 sm:grid-cols-2',

      3: 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3',

      4: 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4',
    };

    return gridMap[this.columns()];
  }
}
