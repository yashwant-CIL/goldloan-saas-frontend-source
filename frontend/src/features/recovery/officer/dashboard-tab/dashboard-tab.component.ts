import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { DashboardActionVariant, DashboardTab } from '../module/tab-list-dashboard.module';
import { CommonModule } from '@angular/common';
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

  PENDING: 'bg-blue-100 text-blue-700',
};

export const PRIORITY_BORDER_CLASS: Record<string, string> = {
  HIGH: 'border-l-red-500',

  MEDIUM: 'border-l-orange-500',

  LOW: 'border-l-emerald-500',
};
@Component({
  selector: 'app-dashboard-tab',
  imports: [CommonModule],
  templateUrl: './dashboard-tab.component.html',
  styleUrl: './dashboard-tab.component.scss',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardTabComponent {
  @Input()
  public tabs: readonly DashboardTab[] = [];

  @Input({ required: true })
  public activeTabId = '';

  @Output()
  public readonly tabChange = new EventEmitter<string>();

  protected onTabClick(tabId: string): void {
    this.tabChange.emit(tabId);
  }

  protected trackByTab(_: number, tab: DashboardTab): string {
    return tab.id;
  }
}
