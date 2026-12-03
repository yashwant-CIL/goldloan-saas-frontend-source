import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

import { CommonModule } from '@angular/common';
import {
  DashboardActionConfig,
  DashboardActionVariant,
  DashboardFieldConfig,
  DashboardListConfig,
  DashboardTab,
} from '../module/tab-list-dashboard.module';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { IMAGES } from '../../../../utils/images.constants';
export const ACTION_VARIANT_CLASS: Record<DashboardActionVariant, string> = {
  primary: 'bg-emerald-600 hover:bg-emerald-700 text-white',

  secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-700',

  success: 'bg-emerald-100 hover:bg-emerald-200 text-emerald-700',

  warning: 'bg-orange-100 hover:bg-orange-200 text-orange-700',

  danger: 'bg-red-100 hover:bg-red-200 text-red-700',
};

export const STATUS_BADGE_CLASS: Record<string, string> = {
  DUE_NOW: 'bg-orange-100 text-orange-700',

  COMPLETED: 'bg-emerald-100 text-emerald-700',

  OVERDUE: 'bg-red-100 text-red-700',

  PENDING: 'bg-yellow-100 text-yellow-700',

  Inprogress: 'bg-blue-100 text-blue-700',
};

export const PRIORITY_BORDER_CLASS: Record<string, string> = {
  HIGH: 'border-l-red-500',

  MEDIUM: 'border-l-orange-500',

  LOW: 'border-l-emerald-500',
};
@Component({
  selector: 'app-dashboard-list',
  imports: [CommonModule, IconComponent],
  standalone: true,
  templateUrl: './dashboard-list.component.html',
  styleUrl: './dashboard-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardListComponent {
  img = IMAGES;
  @Input({ required: true })
  public items: readonly Record<string, unknown>[] = [];

  @Input({ required: true })
  public config!: DashboardListConfig;

  @Output()
  public readonly actionClick = new EventEmitter<{
    actionId: string;

    item: Record<string, unknown>;
  }>();

  protected readonly actionClass = ACTION_VARIANT_CLASS;

  protected readonly badgeClass = STATUS_BADGE_CLASS;

  protected readonly borderClass = PRIORITY_BORDER_CLASS;

  selectedId: string | number | null = null;

  selectCard(id: number): void {
    this.selectedId = id;
  }

  protected getValue(item: Record<string, unknown>, field: string): string {
    return String(item[field] ?? '');
  }

  protected getAvatar(value: string): string {
    return value
      .split(' ')
      .map((word) => word[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }

  protected emitAction(action: DashboardActionConfig, item: Record<string, unknown>): void {
    this.actionClick.emit({
      actionId: action.id,
      item,
    });
  }

  protected isActionVisible(action: DashboardActionConfig, item: Record<string, unknown>): boolean {
    if (!action.visibleStatuses) {
      return true;
    }

    return action.visibleStatuses.includes(this.getValue(item, 'status'));
  }

  protected getSecondaryActions(): readonly DashboardActionConfig[] {
    return this.config.actions.filter((action) => action.type === 'secondary');
  }

  protected trackByIndex(index: number): number {
    return index;
  }

  protected trackByField(_: number, field: { id: string }): string {
    return field.id;
  }

  protected trackByAction(_: number, action: DashboardActionConfig): string {
    return action.id;
  }

  protected getPrimaryAction(item: Record<string, unknown>): DashboardActionConfig | undefined {
    // const status =this.getValue(  item, 'status', );
    const type = item['type'];
    const actionMap: Record<string, string> = {
      Call: 'call',

      Visit: 'navigate',

      Email: 'email',

      RESCHEDULE: 'reschedule',
    };

    const actionId = actionMap[type as string];

    return this.config.actions.find((action) => action.id === actionId);
  }

  protected getDefaultSecondaryAction(): DashboardActionConfig {
    return this.config.actions.find((action) => action.id === 'log') ?? this.config.actions[0];
  }

  protected getStatusLabel(status: string): string {
    const statusMap: Record<string, string> = {
      due: 'Due Today',

      upcoming: 'Upcoming',

      missed: 'Missed',

      completed: 'Completed',

      INPROGRESS: 'Inprogress',

      inprogress: 'Inprogress',

      DUE_NOW: 'Due Now',

      OVERDUE: 'Overdue',

      PENDING: 'Pending',

      COMPLETED: 'Completed',
    };

    return statusMap[status] ?? status;
  }

  protected getDynamicIcon(item: Record<string, unknown>, field: DashboardFieldConfig): string {
    if (field.id !== 'type') {
      return field.icon ?? '';
    }

    const type = this.getValue(item, field.field);

    const iconMap: Record<string, string> = {
      Call: this.img.LANDLINE_FILL_WHITE,

      Email: this.img.ENVELOPE,

      'Field Visit': this.img.LOCATION_HOLLOW_ORANGE,

      Visit: this.img.LOCATION_HOLLOW_ORANGE,

      SMS: this.img.ENVELOPE,
    };

    return iconMap[type] ?? 'call';
  }
  protected getDynamicIconColor(
    item: Record<string, unknown>,
    field: DashboardFieldConfig,
  ): string {
    const colors: Record<string, string> = {
      Call: '#2F9D66',

      Email: '#2563EB',

      SMS: '#7C3AED',

      Visit: '#EA580C',

      'Field Visit': '#EA580C',
    };

    return colors[String(this.getValue(item, field.field))] || '#6B7280';
  }
  protected getAvatarClass(index: number): string {
    const classes = [
      'bg-[linear-gradient(135deg,#56BA85_0%,#217D51_100%)]',
      'bg-[linear-gradient(135deg,#60A5FA_0%,#2563EB_100%)]', // Example Blue Gradient
      'bg-[linear-gradient(135deg,#C084FC_0%,#7E22CE_100%)]', // Example Purple Gradient
      'bg-[linear-gradient(135deg,#F472B6_0%,#DB2777_100%)]', // Example Pink Gradient
    ];

    return classes[index % classes.length];
  }

  protected getRemainingTime(dateString: string): string {
    const now = new Date();

    const targetDate = new Date(dateString);

    const diff = targetDate.getTime() - now.getTime();

    /**
     * Expired
     */
    if (diff <= 0) {
      const isToday = targetDate.toDateString() === now.toDateString();

      if (isToday) {
        return `Today ${targetDate.toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        })}`;
      }

      return `Expired on ${targetDate.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })}`;
    }

    const totalSeconds = Math.floor(diff / 1000);

    const totalMinutes = Math.floor(totalSeconds / 60);

    const totalHours = Math.floor(totalMinutes / 60);

    const days = Math.floor(totalHours / 24);

    const weeks = Math.floor(days / 7);

    /**
     * Seconds
     */
    if (totalSeconds < 60) {
      return `${totalSeconds}s left`;
    }

    /**
     * Minutes
     */
    if (totalMinutes < 60) {
      return `${totalMinutes}m left`;
    }

    /**
     * Hours + Minutes
     */
    if (totalHours < 24) {
      const hours = totalHours;

      const minutes = totalMinutes % 60;

      return `${hours}h ${minutes}m left`;
    }

    /**
     * Days + Hours
     */
    if (days < 7) {
      const remainingHours = totalHours % 24;

      return `${days}d ${remainingHours}h left`;
    }

    /**
     * Weeks + Days
     */
    const remainingDays = days % 7;

    return `${weeks}w ${remainingDays}d left`;
  }
}
