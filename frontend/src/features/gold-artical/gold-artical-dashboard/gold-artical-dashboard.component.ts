import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { signal } from '@angular/core';
import { GoldArticalService } from '../../../shared/services/gold-artical.service';
import {
  ColumnState,
  ColumnConfig,
  DASHBOARD_CONFIG,
  MarketUI,
  VaultUI,
  DashboardApiResponse,
  MarketApiItem,
  VaultApiItem,
  DashboardCardConfig,
  DASHBOARD_CARD_CONFIG,
  CardApiResponse,
  GoldApplication,
  AppraisalItem,
} from '../gold-artical.module';
import { IMAGES } from '../../../utils/images.constants';
import { CardComponent } from '../../../shared/components/molecules/cards/card.component';
import { CiTableComponent } from '../../../shared/components/molecules/ci-table/ci-table.component';
import { TableColumn } from '../../../shared/components/common-interfaces/table-config';
import { BehaviorSubject } from 'rxjs';
import { ButtonComponent } from '../../../shared/components/atomic/buttons/button.component';
import { ActivatedRoute, Router } from '@angular/router';

export interface AppraisalDashboardApplication {
  appId: string;
  customerName: string;
  customerPhone: string;
  customerImg: string;
  submissionDate: string;
  status: string;
  goldWeight: string;
  goldValue: string;
  goldItem: string;
  assignedStaff: string;
  staffRole: string;
  loanAmount: string;
  ltv: string;
  lastUpdated: string;
  priority: string;
  actions?: unknown;
}

@Component({
  selector: 'app-gold-artical-dashboard',
  standalone: true,
  imports: [CommonModule, CiTableComponent, CardComponent, ButtonComponent],
  templateUrl: './gold-artical-dashboard.component.html',
  styleUrl: './gold-artical-dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GoldArticalDashboardComponent implements OnInit {
  img = IMAGES;
  showButtons = true;
  private readonly PAGE_SIZE = 4;
  private readonly configs: ColumnConfig[] = [
    { status_key: 'PENDING', title: 'PENDING LAB' },
    { status_key: 'COMPLETED', title: 'COMPLETED LAB' },
    { status_key: 'ALL', title: 'ALL LAB' },
  ];
  private router = inject(Router);
  private route = inject(ActivatedRoute, { optional: true });
  readonly columns = signal<ColumnState[]>(
    this.configs.map((cfg) => ({
      config: cfg,
      items: [],
      page: 0,
      hasMore: true,
      loading: false,
      total: 0,
    })),
  );
  private service = inject(GoldArticalService);

  ngOnInit(): void {
    this.loadDashboardData();
    this.init();
    this.loadData();
  }

  cardsConfig = signal<DashboardCardConfig[]>(DASHBOARD_CARD_CONFIG);
  apiData = signal<CardApiResponse | null>(null);

  loadDashboardData(): void {
    this.service.getDashboardFull().subscribe((res) => {
      this.apiData.set(res.cards);
      this.marketData = this.mapMarket(res.marketFeed);
      this.vaultData = this.mapVault(res.vaultLogs);
      this.recentApplications$.next(res.recentApplications || []);
    });
  }

  getValue(config: DashboardCardConfig): string {
    const data = this.apiData();
    if (!data) return '';

    const value = data[config.valueKey as keyof CardApiResponse];

    if (config.type === 'currency') {
      return `${config.prefix}${Number(value).toLocaleString('en-IN')}`;
    }

    if (config.type === 'weight') {
      return `${value}${config.suffix}`;
    }

    return `${value}`;
  }

  getSubText(config: DashboardCardConfig): string {
    const data = this.apiData();
    if (!data || !config.subTextKey) return '';

    const value = data[config.subTextKey as keyof CardApiResponse];

    if (typeof value === 'number') {
      return `+${value}%`;
    }

    return String(value);
  }

  getDotClass(type: 'success' | 'warning' | 'neutral' | undefined): string {
    if (type === 'success') return 'bg-green-500';
    if (type === 'warning') return 'bg-yellow-500';
    return 'bg-gray-400';
  }
  // ===================

  private init(): void {
    this.columns().forEach((col) => this.load(col));
  }

  onScroll(container: Element, column: ColumnState): void {
    if (!(container instanceof HTMLElement)) return;

    const threshold = 80;

    const isNearBottom =
      container.scrollTop + container.clientHeight >= container.scrollHeight - threshold;

    if (isNearBottom) {
      this.load(column);
    }
  }

  load(column: ColumnState): void {
    console.log('LOAD CALLED', column.config.status_key);

    if (column.loading || !column.hasMore) return;

    column.loading = true;

    this.service.fetch(column.config.status_key, column.page, this.PAGE_SIZE).subscribe({
      next: (res) => {
        console.log('API RESPONSE', res);

        column.items = [...column.items, ...res.content];
        column.page = res.page + 1;
        column.total = res.totalElements;

        column.hasMore = res.hasNext;

        column.loading = false;

        this.columns.update((c) => [...c]);
      },
    });
  }

  total(): number {
    return this.columns().reduce((acc, c) => acc + c.items.length, 0);
  }

  // ====================

  marketTitle: string = DASHBOARD_CONFIG.marketTitle;
  vaultTitle: string = DASHBOARD_CONFIG.vaultTitle;

  marketData: MarketUI[] = [];
  vaultData: VaultUI[] = [];

  /* ================= LOAD DATA ================= */

  loadData(): void {
    // Handled unified via getDashboardFull() in loadDashboardData()
  }

  /* ================= MAPPER LOGIC (INSIDE TS) ================= */

  private mapMarket(data: MarketApiItem[]): MarketUI[] {
    return data.map((item) => ({
      label: item.type + ' / ' + item.unit,
      value: '₹' + item.rate.toLocaleString('en-IN'),
      change: (item.changePercent > 0 ? '+' : '') + item.changePercent + '%',
      trend: item.changePercent >= 0 ? 'up' : 'down',
    }));
  }

  private mapVault(data: VaultApiItem[]): VaultUI[] {
    return data.map((item) => ({
      title: item.event,
      time: this.formatTime(item.timestamp) + ' • ' + item.meta,
      color: this.getColor(item.status),
    }));
  }

  private formatTime(date: string): string {
    const d = new Date(date);
    return d.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  private getColor(status: 'SUCCESS' | 'WARNING' | 'INFO'): string {
    if (status === 'SUCCESS') return 'bg-green-500';
    if (status === 'WARNING') return 'bg-yellow-500';
    return 'bg-gray-400';
  }

  /* ================= UI HELPERS ================= */

  trackByIndex(index: number): number {
    return index;
  }

  getTrendColor(trend: 'up' | 'down'): string {
    return trend === 'up' ? 'text-green-600' : 'text-red-600';
  }

  getLineColor(trend: 'up' | 'down'): string {
    return trend === 'up' ? 'stroke-green-500' : 'stroke-red-500';
  }

  tableColumns: TableColumn<AppraisalDashboardApplication>[] = [
    {
      key: 'appId',
      label: 'APPLICATION ID',
      sortable: true,
      template: 'appIdTpl',
      headerClass: ' text-left ',
    },

    {
      key: 'customerName',
      label: 'CLIENT NAME',
      sortable: true,
      template: 'customerTpl',
      headerClass: ' text-left ',
    },

    {
      key: 'goldWeight',
      label: 'GOLD WEIGHT',
      sortable: false,
      template: 'goldTpl',
      headerClass: ' text-left ',
    },
    {
      key: 'status',
      label: 'STATUS',
      sortable: true,
      template: 'statusTpl',
      headerClass: ' text-left ',
    },

    //  { key: 'assignedStaff', label: 'ASSIGNED STAFF', sortable: true, template: 'staffTpl' },

    //  { key: 'loanAmount', label: 'LOAN AMOUNT', sortable: true, template: 'amountTpl' },

    {
      key: 'lastUpdated',
      label: 'LAST UPDATED',
      sortable: true,
      template: 'updatedTpl',
      headerClass: ' text-left ',
    },

    {
      key: 'actions',
      label: 'ACTIONS',
      sortable: false,
      template: 'actionsTpl',
      headerClass: ' text-left ',
    },
  ];

  recentApplications$ = new BehaviorSubject<AppraisalDashboardApplication[]>([]);

  onAdd() {
    this.router.navigate(['../gold-appraiser-form'], { relativeTo: this.route });
  }

  onSettings() {
    this.loadDashboardData();
  }

  resumeAppraisal(id: string) {
    if (id) {
      this.service.latestAppraisalCode.set(id);
    }
    this.router.navigate(['../gold-appraiser-form'], { relativeTo: this.route });
  }

  goToReview(id: string) {
    if (id) {
      this.service.latestAppraisalCode.set(id);
    }
    this.router.navigate(['../gold-appraiser-review'], { relativeTo: this.route });
  }

  toggleButtons() {
    this.showButtons = !this.showButtons;
  }

  onCardClick(item: AppraisalItem) {
    if (item.status !== 'PENDING') return;
    this.service.latestAppraisalCode.set(item.id);
    this.router.navigate(['../gold-appraiser-form'], {
      relativeTo: this.route,
    });
  }
}
