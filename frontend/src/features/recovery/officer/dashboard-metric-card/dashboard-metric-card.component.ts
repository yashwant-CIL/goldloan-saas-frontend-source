import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, Input, input, signal } from '@angular/core';
import { IMAGES } from '../../../../utils/images.constants';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';

// metric-card.types.ts

export type TrendDirection = 'up' | 'down' | 'neutral' | string;

export type Tone = 'success' | 'danger' | 'warning' | 'info' | 'default' | 'critical' | string;

export interface MetricMetaItem {
  label: string;
  value: string;
}

export interface MetricCardConfigItem {
  id: string;

  title?: string;
  value: string;

  badge?: string;

  tone: Tone;

  // dynamic icon support
  icon: string;
  iconColor?: string;
  iconClass?: string;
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
  columns = computed(() => this.cardsConfig().column);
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
        bg: 'bg-green-100/80 text-emerald-700',
        progress: 'bg-emerald-600',
      },

      danger: {
        bg: 'bg-red-100/80 text-red-700 ',
        progress: 'bg-red-600',
      },

      warning: {
        bg: 'bg-amber-100/80     text-amber-700',
        progress: 'bg-amber-500',
      },

      info: {
        bg: 'bg-blue-100/80 text-blue-700',
        progress: 'bg-blue-500',
      },

      default: {
        bg: 'bg-slate-100/80 text-slate-700',
        progress: 'bg-slate-500',
      },

      critical: {
        bg: 'bg-purple-100/80 text-purple-700',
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

  // get gridClass(): string {
  //   const gridMap: Record<number, string> = {
  //     1: 'grid-cols-1',

  //     2: 'grid-cols-1 sm:grid-cols-2',

  //     3: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3',

  //     4: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-4',

  //   };

  //   return gridMap[this.columns()];
  // }

  gridClass(): string {
    return `grid-cols-1 sm:grid-cols-2 md:grid-cols-${this.columns() || 1}`;
  }

  protected readonly cards = signal<MetricCardConfig>({
    column: 4,

    metricCardConfigItem: [
      {
        id: '1',

        title: 'TOTAL OFFICERS',

        value: '24',

        badge: 'ACTIVE',

        tone: 'default',

        icon: this.img.VALTID,
        iconColor: '#00685F',

        footer: {
          icon: this.img.GLOBE_WORLD_ICON,

          text: 'Across all regions',
        },
      },

      {
        id: '2',

        title: 'AVG. RECOVERY RATE',

        value: '68.5%',

        tone: 'success',

        icon: this.img.TREADS,
        iconColor: '#00685F',

        trend: {
          value: '+2%',

          direction: 'up',
        },

        progress: {
          value: 68.5,

          total: 100,
        },

        meta: [
          {
            label: 'Target:',

            value: '75%',
          },

          {
            label: 'Vs last week',

            value: '66.5%',
          },
        ],
      },

      {
        id: '3',

        title: 'AVG. ESCALATION RATE',

        value: '12.3%',

        tone: 'danger',

        icon: this.img.HAMMER_HOLLOW,
        iconColor: '#BA1A1A',

        trend: {
          value: '-1.1%',

          direction: 'down',
        },

        progress: {
          value: 12.3,

          total: 100,
        },

        meta: [
          {
            label: 'Threshold:',

            value: '15%',
          },

          {
            label: 'Vs last month',

            value: '13.4%',
          },
        ],
      },

      {
        id: '4',

        title: 'AVG. CASE LOAD',

        value: '3.0',

        badge: 'DAILY',

        tone: 'default',

        icon: this.img.CLIPBOARD_DOCUMENT_LIST,
        iconColor: '#3D4947',

        footer: {
          icon: this.img.PEOPELES_PINK,
          iconColor: '#3D4947',
          text: 'Cases per officer / day',
        },
      },
    ],
  });
}
