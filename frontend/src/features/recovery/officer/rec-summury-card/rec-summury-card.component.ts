import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, OnInit } from '@angular/core';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
// recovery-summary.models.ts

// export type RecoveryCardVariant =
//   | 'success'
//   | 'primary'
//   | 'warning';

// rec-summury-card.component.ts

export type RecoveryCardVariant = 'success' | 'primary' | 'warning' | 'rejected';
export type ValuePosition = 'topleft' | 'midcenter' | 'topright';
// rec-summury-card.component.ts

export interface RecoveryCardConfig {
  readonly id: string;

  readonly title: string;
  value?: string | number;
  readonly subtitle?: string;
  valuePosition?: ValuePosition;
  readonly variant?: RecoveryCardVariant | undefined;

  // left icon beside heading
  readonly titleIcon?: string;
  titleIconClass?: string;
  iconPosition?: ValuePosition;
  // right top icon
  icon?: string;
  iconClass?: string;

  // optional icon styles
  readonly titleIconColor?: string;
  readonly iconColor?: string;

  readonly titleIconBgColor?: string;
  readonly iconBgColor?: string;

  // optional custom classes
  readonly customCardClass?: string;
  readonly titleClass?: string;
  readonly valueClass?: string;
  readonly subtitleClass?: string;
  readonly iconWrapperClass?: string;
}

export const CARD_VARIANTS: Record<
  RecoveryCardVariant,
  {
    readonly cardClass: string;
    readonly titleClass: string;
    readonly valueClass: string;
    readonly subtitleClass: string;
    readonly iconWrapperClass: string;
  }
> = {
  success: {
    cardClass: `
      border border-[#BBF7D0]
      bg-[linear-gradient(180deg,_#F0FDF4_0%,_#DCFCE7_100%)]
    `,
    titleClass: 'text-[#166534]',
    valueClass: 'text-[#111827]',
    subtitleClass: 'text-[#16A34A]',
    iconWrapperClass: 'bg-[#DCFCE7]',
  },

  warning: {
    cardClass: `
      border border-[#F4D8A6]
      bg-[linear-gradient(180deg,_#FFFDF5_0%,_#FEF3C7_100%)]
    `,
    titleClass: 'text-[#92400E]',
    valueClass: 'text-[#111827]',
    subtitleClass: 'text-[#D97706]',
    iconWrapperClass: 'bg-[#FDE68A]',
  },

  primary: {
    cardClass: `
      border border-[#BCDDF2]
      bg-[linear-gradient(180deg,_#EFF6FF_0%,_#DBEAFE_100%)]
    `,
    titleClass: 'text-[#1D4ED8]',
    valueClass: 'text-[#111827]',
    subtitleClass: 'text-[#2563EB]',
    iconWrapperClass: 'bg-[#BFDBFE]',
  },

  rejected: {
    cardClass: `
      border border-[#F7C7C9]
      bg-[linear-gradient(180deg,_#FFF1F2_0%,_#FFE4E6_100%)]
    `,
    titleClass: 'text-[#BE123C]',
    valueClass: 'text-[#111827]',
    subtitleClass: 'text-[#DC2626]',
    iconWrapperClass: 'bg-[#FECDD3]',
  },
} as const;

@Component({
  selector: 'app-rec-summury-card',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './rec-summury-card.component.html',
  styleUrl: './rec-summury-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecSummuryCardComponent implements OnInit {
  // responsive columns input

  readonly columns = input<number>(3);

  protected readonly gridClass = computed(() => {
    const cols = this.columns();

    const gridMap: Record<number, string> = {
      1: 'grid-cols-1',
      2: 'grid-cols-1 sm:grid-cols-2',
      3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
      4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
    };

    return gridMap[cols];
  });

  cards = input<RecoveryCardConfig[]>();

  ngOnInit(): void {
    //  this.cards.
  }

  protected getValuePosition(card: RecoveryCardConfig): ValuePosition {
    return card.valuePosition ?? 'midcenter';
  }

  protected getIconPosition(card: RecoveryCardConfig): ValuePosition {
    return card.iconPosition ?? 'topright';
  }
  protected readonly variantStyles = computed(() => CARD_VARIANTS);

  // component.ts

  protected getVariantStyles(variant?: RecoveryCardVariant): {
    readonly cardClass: string;
    readonly titleClass: string;
    readonly valueClass: string;
    readonly subtitleClass: string;
    readonly iconWrapperClass: string;
  } {
    // default empty styles
    const defaultStyles = {
      cardClass: '',
      titleClass: '',
      valueClass: '',
      subtitleClass: '',
      iconWrapperClass: '',
    };

    // if no variant passed
    if (!variant) {
      return defaultStyles;
    }

    return this.variantStyles()[variant] || defaultStyles;
  }
}
