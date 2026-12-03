import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injectable,
  Signal,
  signal,
  viewChildren,
  OnInit,
  OnDestroy,
} from '@angular/core';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { InputboxComponent } from '../../../../shared/components/atomic/inputbox/inputbox.component';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import { CiTableComponent } from '../../../../shared/components/molecules/ci-table/ci-table.component';
import { CommonModule } from '@angular/common';
import { IMAGES } from '../../../../utils/images.constants';
import { BehaviorSubject, catchError, map, Observable, of } from 'rxjs';
import { Application } from '../escalated-recovery-cases/escalated-recovery-cases.component';
import { RecoveryApiService } from '../../services/recovery-api.service';
import { TableColumn } from '../../../../shared/components/common-interfaces/table-config';
import {
  CardConfig,
  CardData,
  CardType,
  CardViewModel,
  ChangeType,
} from '../collection-recovery-dashboard/collection-recovery-dashboard-interface';
import { Router } from '@angular/router';
import {
  PieChartComponent,
  PieChartData,
} from '../../../../shared/components/molecules/pie-chart/pie-chart.component';
import {
  BarChartSeries,
  VerticalBarChartComponent,
} from '../../../../shared/components/molecules/vertical-bar-chart/vertical-bar-chart.component';
import {
  DashboardCardConfig,
  MetricData,
  PerformanceInsightComponent,
} from '../performance-insight/performance-insight.component';
// officer.model.ts
export interface Officer {
  name: string;
  role: string;
  id: string;
  phone: string;
  joined: string;
  region: string;
  status: string;
  lastUpdated: string;
  avatarUrl: string;
}

import { Chart, registerables, ChartConfiguration } from 'chart.js';
import { toSignal } from '@angular/core/rxjs-interop';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';

Chart.register(...registerables);

// --- 1. STRICT MODELS ---

// export type ChartKey = 'CASES_RATIO' | 'RECOVERY_DAYS';

export interface ChartLayout {
  key: string;
  title: string;
}

export interface chartMetricData {
  key: string;
  labels: string[];
  datasets: { label: string; data: number[]; color: string }[];
}

@Injectable({ providedIn: 'root' })
export class PerformanceService {
  private recoveryApi = inject(RecoveryApiService);

  getLayoutConfigs(): Observable<ChartLayout[]> {
    const layout: ChartLayout[] = [
      { key: 'CASES_RATIO', title: 'Cases Closed vs Escalated Ratio' },
      { key: 'RECOVERY_DAYS', title: 'Average Recovery Days per Case' },
    ];
    return of(layout);
  }

  getMetricData(): Observable<chartMetricData[]> {
    return this.recoveryApi.getDashboard('MANAGER').pipe(
      map((res: any) => {
        const recovered = Number(res?.kpis?.recoveredAmount || 0) > 0 ? 12 : 4;
        const escalated = Number(res?.kpis?.escalatedCases || 0);
        const total = Number(res?.kpis?.totalCases || 0);
        const closed = Math.max(0, total - Number(res?.kpis?.overdueCases || 0));
        return [
          {
            key: 'CASES_RATIO',
            labels: ['Jan', 'Feb', 'March', 'April', 'May', 'Current'],
            datasets: [
              { label: 'Recovered', data: [4, 6, 5, 8, 7, closed || recovered], color: '#10b981' },
              { label: 'Escalated', data: [2, 1, 3, 2, 1, escalated], color: '#ef4444' },
            ],
          },
          {
            key: 'RECOVERY_DAYS',
            labels: ['Jan', 'Feb', 'March', 'April', 'May', 'Current'],
            datasets: [{ label: 'Avg Days', data: [20, 22, 19, 25, 18, Number(res?.kpis?.avgDaysOverdue || 18)], color: '#0ea5e9' }],
          },
        ];
      }),
      catchError(() => of([])),
    );
  }
}

@Component({
  selector: 'app-rec-officer-performance-dtails',
  imports: [
    CardComponent,
    InputboxComponent,
    ButtonComponent,
    CiTableComponent,
    CommonModule,
    PieChartComponent,
    VerticalBarChartComponent,
    PerformanceInsightComponent,
    IconComponent,
  ],
  templateUrl: './rec-officer-performance-dtails.component.html',
  styleUrl: './rec-officer-performance-dtails.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecOfficerPerformanceDtailsComponent implements OnInit, OnDestroy {
  img = IMAGES;
  totalApplications = 147;
  selectedCount = 3;
  selectAll = false;

  private router = inject(Router);
  private recoveryApi = inject(RecoveryApiService);
  // customerOnboard:any
  // parent.component.ts
  officer: Officer = {
    name: 'Rahul Sharma',
    role: 'Recovery Officer',
    id: 'RO-2024-089',
    phone: '+91 98765 43210',
    joined: 'January 2022',
    region: 'Pune Region',
    status: 'Active',
    lastUpdated: '2 hours ago',
    avatarUrl: 'https://via.placeholder.com/150', // replace with actual profile image
  };

  getStatusClass(status: string): string {
    switch (status) {
      case 'Active':
        return 'bg-green-100 text-green-800 border border-green-200';
      case 'Inactive':
        return 'bg-red-100 text-red-800 border border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  }

  cardData: CardData = {
    totalCases: 1482,
    totalCasesChange: 12,

    overdueCases: 130,
    overdueCasesChange: -5,

    outstanding: 9,
    outstandingChange: -8,

    recoveryRate: 72,
    recoveryRateChange: 3,

    escalatedCases: 18,
    escalatedCasesChange: 15,

    activeOfficers: 3,
    activeOfficersChange: 0,

    legalForwarded: 12,
    legalForwardedChange: 4,
  };

  //  Config (NO business data here)
  cardConfig: CardConfig<keyof CardData>[] = [
    {
      key: 'totalCases',
      changeKey: 'totalCasesChange',
      label: 'Total Assigned Cases',
      type: 'number',
    },
    {
      key: 'overdueCases',
      changeKey: 'overdueCasesChange',
      label: 'Active Cases',
      type: 'number',
    },
    {
      key: 'recoveryRate',
      changeKey: 'recoveryRateChange',
      label: 'Closed Cases',
      type: 'number',
    },

    {
      key: 'escalatedCases',
      changeKey: 'escalatedCasesChange',
      label: 'Escalated Cases',
      type: 'number',
    },

    {
      key: 'activeOfficers',
      changeKey: 'activeOfficersChange',
      label: 'Pending Cases',
      type: 'number',
    },
    {
      key: 'legalForwarded',
      changeKey: 'legalForwardedChange',
      label: 'Success Rate',
      type: 'percentage',
    },
  ];

  cards: CardViewModel[] = [];

  ngOnInit(): void {
    this.mapCards();
    this.loadPerformanceDetails();
  }

  private loadPerformanceDetails(): void {
    this.recoveryApi.getDashboard('MANAGER').subscribe({
      next: (res: any) => {
        if (res?.kpis) {
          this.cardData = {
            ...this.cardData,
            totalCases: Number(res.kpis.totalCases || 0),
            overdueCases: Number(res.kpis.overdueCases || 0),
            escalatedCases: Number(res.kpis.escalatedCases || 0),
            recoveryRate: Number(res.kpis.closedCases || 0),
            activeOfficers: Number(res.kpis.pendingCases || res.kpis.overdueCases || 0),
            legalForwarded: Number(res.kpis.recoveryRate || 0),
          };
          this.mapCards();
        }
      },
    });
    this.recoveryApi.listCases().subscribe({
      next: (res: any) => {
        const list = Array.isArray(res?.cases) ? res.cases : [];
        this.totalApplications = list.length;
        this.recentApplicationsSubject.next(list);
      },
    });
  }

  private mapCards(): void {
    this.cards = this.cardConfig.map((config) => {
      const value = this.cardData[config.key] as number;
      const changeValue = this.cardData[config.changeKey] as number;

      return {
        key: config.key,
        label: config.label,
        value: this.formatValue(value, config.type),
        change: this.formatChange(changeValue),
        changeType: this.getChangeType(changeValue),
      };
    });
  }

  private formatValue(value: number, type: CardType): string {
    switch (type) {
      case 'currency':
        return `₹${value.toLocaleString()}`;
      case 'percentage':
        return `${value}%`;
      default:
        return value.toLocaleString();
    }
  }

  private formatChange(val: number): string {
    const sign = val > 0 ? '+' : '';
    return `${sign}${val}%`;
  }

  private getChangeType(val: number, key?: string): ChangeType {
    if (val > 0) return 'positive';
    if (val < 0) return 'negative';
    return 'neutral';
  }
  getColorClass(type: ChangeType, label?: string): string {
    if (type === 'positive') {
      return 'text-green-600';
    }
    if (type === 'negative' || type === 'activeOfficers') {
      return 'text-red-600';
    }

    if (type === 'warning' || type === 'escalatedCases') {
      return 'text-orange-500';
    } else return 'text-gray-500';
  }

  getArrow(type: ChangeType): string {
    if (type === 'positive') return '↑';
    if (type === 'negative') return '↓';
    if (type === 'warning') return '→';
    return '→';
  }

  tableColumns: TableColumn<Application>[] = [
    {
      key: 'appId',
      label: 'CASE ID',
      sortable: true,
      template: 'caseIdTpl',
      headerClass: 'text-gray-900 text-xs md:text-sm text-left  ',
    },
    {
      key: 'caseCreationDate',
      label: 'Assigned Date',
      sortable: true,
      template: 'dateTpl',
      headerClass: 'text-gray-900 text-xs md:text-sm text-left',
    },
    {
      key: 'borrowerName',
      label: 'Customer Name',
      sortable: true,
      template: 'borrowerTpl',
      headerClass: 'text-gray-900 text-xs md:text-sm text-left',
    },
    // {
    //   key:' lastContact',
    //   label:'Last Contact',
    //   template:'lastContactTpl',
    //   headerClass: 'text-gray-900 text-xs md:text-sm ',

    // },
    {
      key: 'lastContact',
      label: 'Last Contact',
      sortable: true,
      template: 'loanTpl',
      headerClass: 'text-gray-900 text-xs md:text-sm text-left',
    },
    {
      key: 'daysOverdue',
      label: 'Days Open',
      sortable: true,
      template: 'daysTpl',
      headerClass: 'text-gray-900 text-xs md:text-sm text-left ',
    },
    {
      key: 'overdueAmount',
      label: 'Ammount',
      sortable: true,
      template: 'amountTpl',
      headerClass: 'text-gray-900 text-xs md:text-sm text-left',
    },

    {
      key: 'status',
      label: 'Status',
      sortable: true,
      template: 'statusTpl',
      headerClass: 'text-gray-900 text-xs md:text-sm uppercase text-left',
    },

    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      template: 'actionsTpl',
      headerClass: 'text-gray-900 text-xs md:text-sm text-left',
    },
  ];

  private recentApplicationsSubject = new BehaviorSubject<Application[]>([]);
  recentApplications$: Observable<Application[]> = this.recentApplicationsSubject.asObservable();

  selectedRows = new Set<string>();

  toggleRow(id: string) {
    if (this.selectedRows.has(id)) {
      this.selectedRows.delete(id);
    } else {
      this.selectedRows.add(id);
    }
  }

  toggleSelectAll() {
    if (this.selectAll) {
      this.selectedCount = this.totalApplications;
    } else {
      this.selectedCount = 0;
    }
  }

  goToReview(id: string) {
    if (!id) {
      return;
    }
    this.recoveryApi.selectedCaseCode.set(id);
    this.router.navigate(['/recovery-case-review', id]);
  }

  // X Axis labels
  categories = signal<string[]>(['Week1', 'Week2', 'Week3', 'Week4', 'Week5', 'Week6']);

  // Chart Data
  series = signal<BarChartSeries[]>([
    {
      name: 'Pending: 27%',
      color: '#1D4ED8',
      data: [60, 65, 75, 80, 70, 85],
    },
    {
      name: 'Recovered',
      color: '#29D29A',
      data: [90, 89, 90, 92, 88, 91],
    },
    {
      name: 'Partially: 18%',
      color: '#F97316',
      data: [30, 35, 37, 40, 38, 42],
    },
    {
      name: 'Escalated',
      color: '#DC2626',
      data: [10, 14, 6, 8, 5, 12],
    },
  ]);

  // ================section 4 ================
  monthlyCategories = signal<string[]>(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'June', 'July']);

  // Chart Data
  monthlySeries = signal<BarChartSeries[]>([
    {
      name: 'Pending: 27%',
      color: '#1D4ED8',
      data: [60, 65, 75, 80, 70, 85],
    },
  ]);

  caseStatusDistributionData = signal<PieChartData[]>([
    {
      label: 'Recovered: 49%',
      value: 62,
      color: '#29D29A',
    },
    {
      label: 'Pending: 27%',
      value: 12,
      color: '#1D4ED8',
    },
    {
      label: 'Escalated: 6%',
      value: 4,
      color: '#DC2626',
    },
    {
      label: 'Partially: 18%',
      value: 22,
      color: '#F97316',
    },
  ]);

  performanceInsightsCardConfig = signal<DashboardCardConfig[]>([
    {
      key: 'RECOVERY_RATE',
      title: 'Recovery Rate',
      unit: 'percent',
      primaryLabel: 'Your rate',
      secondaryLabel: 'Team Avg',
      iconType: 'chart',
      colorClass: '#1E40AF', // Stored with tailwind classes
    },
    {
      key: 'AVG_RECOVERY_TIME',
      title: 'Avg. Recovery Time',
      unit: 'days',
      primaryLabel: 'Your Time',
      secondaryLabel: 'Team Avg',
      iconType: 'clock',
      colorClass: '#F59E0B',
    },
    {
      key: 'REGION_RANK',
      title: 'Region Rank',
      unit: 'rank',
      primaryLabel: 'Your Rank',
      secondaryLabel: 'Out of',
      iconType: 'trophy',
      colorClass: '#EFBF04',
    },
  ]);

  performanceInsightsCardData = signal<MetricData[]>([
    {
      key: 'RECOVERY_RATE',
      currentValue: 75,
      comparisonValue: 68,
      trend: 7,
    },
    {
      key: 'AVG_RECOVERY_TIME',
      currentValue: 24,
      comparisonValue: 28,
      trend: 4,
    },
    {
      key: 'REGION_RANK',
      currentValue: 2,
      comparisonValue: 12,
      badge: 'Top 20% performer',
    },
  ]);

  getMetricForKey(key: string) {
    return this.performanceInsightsCardData()?.find((d) => d.key === key);
  }
  // ============

  private chartInstances = new Map<string, Chart>();
  private service = inject(PerformanceService);
  pageLayouts = toSignal(this.service.getLayoutConfigs());
  apiMetrics = toSignal(this.service.getMetricData());
  canvasElements = viewChildren<ElementRef<HTMLCanvasElement>>('chartCanvas');
  private isBrowser = false;

  constructor() {
    /**
     * Moves chart rendering out of the critical paint path to boost Lighthouse score.
     */
    effect(() => {
      const els = this.canvasElements();
      const layouts = this.pageLayouts();
      const metrics = this.apiMetrics();

      if (this.isBrowser && els.length && layouts && metrics) {
        layouts.forEach((layout, index) => {
          const canvas = els[index]?.nativeElement;
          const series = metrics.find((m) => m.key === layout.key);
          if (canvas && series) this.initializeChart(layout, series, canvas);
        });
      }
    });

    afterNextRender(() => {
      this.isBrowser = true;
    });
  }

  initializeChart(layout: ChartLayout, data: chartMetricData, canvas: HTMLCanvasElement): void {
    if (this.chartInstances.has(layout.key)) {
      this.chartInstances.get(layout.key)?.destroy();
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // SEPARATE CONFIGURATION FACTORY
    const config: ChartConfiguration =
      layout.key === 'CASES_RATIO'
        ? this.buildRatioBarConfig(data)
        : this.buildRecoveryLineConfig(data);

    this.chartInstances.set(layout.key, new Chart(ctx, config));
  }

  /**
   * METHOD 1: Cases Ratio (Bar Specific)
   */
  buildRatioBarConfig(data: chartMetricData): ChartConfiguration<'bar'> {
    return {
      type: 'bar',
      data: {
        labels: data.labels,
        datasets: data.datasets.map((ds) => ({
          label: ds.label,
          data: ds.data,
          backgroundColor: ds.color,
          borderRadius: 4,
          barThickness: 32,
        })),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            align: 'start',
            labels: {
              usePointStyle: true,
              pointStyle: 'rect',
              boxWidth: 8,
              font: { weight: 'bold' },
            },
          },
        },
        scales: {
          x: {
            stacked: true,
            grid: { display: false },
            title: { display: true, text: 'Months', font: { size: 10, weight: 'bold' } },
          },
          y: {
            stacked: true,
            beginAtZero: true,
            max: 80,
            ticks: {
              stepSize: 20, // FIX: Sets scaling to 20, 40, 60...
              callback: (value) => value, // Ensures numbers display clearly
            },
            title: { display: true, text: 'No of Cases', font: { size: 10, weight: 'bold' } },
          },
        },
      },
    };
  }

  /**
   * METHOD 2: Recovery Days (Line Specific)
   */
  buildRecoveryLineConfig(data: chartMetricData): ChartConfiguration<'line'> {
    return {
      type: 'line',
      data: {
        labels: data.labels,
        datasets: data.datasets.map((ds) => ({
          label: ds.label,
          data: ds.data,
          borderColor: ds.color,
          backgroundColor: `${ds.color}15`,
          fill: true,
          tension: 0,
          pointRadius: 4,
          pointBackgroundColor: '#fff',
          pointBorderWidth: 2,
        })),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: {
            grid: { display: false },
            title: { display: true, text: 'Months', font: { size: 10, weight: 'bold' } },
          },
          y: {
            beginAtZero: true,
            stacked: true,
            max: 80,
            ticks: {
              stepSize: 20, // FIX: Sets scaling to 20, 40, 60...
              callback: (value) => value, // Ensures numbers display clearly
            },
            title: { display: true, text: 'Avg Days', font: { size: 10, weight: 'bold' } },
          },
        },
      },
    };
  }

  ngOnDestroy(): void {
    this.chartInstances.forEach((c) => c.destroy());
    this.chartInstances.clear();
  }
}
