import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { ToastService } from '../../../../shared/services/toast.service';
import {
  DashboardMetricCardComponent,
  MetricCardConfig,
} from '../dashboard-metric-card/dashboard-metric-card.component';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';

import { IMAGES } from '../../../../utils/images.constants';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import {
  PieChartComponent,
  PieChartData,
} from '../../../../shared/components/molecules/pie-chart/pie-chart.component';
import { InputboxComponent } from '../../../../shared/components/atomic/inputbox/inputbox.component';
import { TableColumn } from '../../../../shared/components/common-interfaces/table-config';

import { BehaviorSubject } from 'rxjs';
import { RecoveryApiService } from '../../services/recovery-api.service';
import { CiTableComponent } from '../../../../shared/components/molecules/ci-table/ci-table.component';
import { Application } from '../escalated-recovery-cases/escalated-recovery-cases.component';
import { CommonModule } from '@angular/common';
import { DateinputComponent } from '../../../../shared/components/atomic/dateinput/dateinput.component';
import { ActivatedRoute, Router } from '@angular/router';
import Chart from 'chart.js/auto';
// import { ChartOptions } from '../../collection-recovery-dashboard/collection-recovery-dashboard-interface';
export interface OfficerPerformance {
  id?: string;
  officerName: string;
  officerId: string;
  region: string;
  recovered: string;
  progress: number;
  lastContact: string;
  escalated: number;
  amount: string;
  status: string;
  customerImg?: string;
  actions?: unknown;
}
@Component({
  selector: 'app-rec-officer-performance-dashboard',
  imports: [
    DashboardMetricCardComponent,
    IconComponent,
    CardComponent,
    BaseChartDirective,
    PieChartComponent,
    InputboxComponent,
    ButtonComponent,
    CiTableComponent,
    CommonModule,
    DateinputComponent,
  ],
  templateUrl: './rec-officer-performance-dashboard.component.html',
  styleUrl: './rec-officer-performance-dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecOfficerPerformanceDashboardComponent implements OnInit {
  img = IMAGES;

  private router = inject(Router);
  private route = inject(ActivatedRoute, { optional: true });
  private recoveryApi = inject(RecoveryApiService);
  private toastService = inject(ToastService);
  private allOfficers: OfficerPerformance[] = [];
  private searchTerm = '';
  private statusFilterCycle = 0;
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

  public lineChartData: ChartConfiguration<'line'>['data'] = {
    labels: ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'],
    datasets: [
      {
        data: [12, 25, 18, 40, 42, 45, 60],
        label: 'Recovery Amount',
        borderColor: '#00685F',
        backgroundColor: (context) => {
          const chart = context.chart;
          const { ctx, chartArea } = chart;

          // Return fallback before chart initializes
          if (!chartArea) {
            return 'rgba(15, 157, 138, 0.15)';
          }

          const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);

          gradient.addColorStop(0, 'rgba(15, 157, 138, 0.25)');
          gradient.addColorStop(1, 'rgba(15, 157, 138, 0.03)');

          return gradient;
        },

        fill: {
          target: 'origin',
        },

        pointBackgroundColor: '#00685F',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,

        borderWidth: 6,
        tension: 0,
      },
      {
        data: [30, 42, 38, 45, 52, 48, 65, 70],
        label: 'Recovered',
        borderColor: '#565E74', // Tailwind amber-500
        backgroundColor: '#565E74',
        pointBackgroundColor: '#565E74',
        pointStyle: 'rectRot', // Diamond shape
        pointRadius: 5,
        borderDash: [5, 5], // Creates the dashed effect
        tension: 0,
      },
    ],
  };

  public lineChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        align: 'end',
        labels: { usePointStyle: true, padding: 20, boxWidth: 10, boxHeight: 10 },
      },
    },
    scales: {
      y: {
        min: 0,
        max: 60,
        ticks: { stepSize: 20, callback: (value) => `${value}K` },
        title: { display: true, text: 'Amount Recovered', color: '#6b7280' },
        grid: { color: '#E5E7EB' },
      },
      x: {
        grid: { display: false },
      },
    },
  };

  reviewStatusData = signal<PieChartData[]>([
    {
      label: 'Active Cases',
      value: 62,
      color: '#2196F3',
    },
    {
      label: 'Escalated Cases',
      value: 40,
      color: '#4CAF50',
    },
    {
      label: 'Legal Cases',
      value: 2,
      color: '#FFC107',
    },
    {
      label: 'Resolve  Cases',
      value: 4,
      color: '#F44336',
    },
  ]);

  tableColumns: TableColumn<OfficerPerformance>[] = [
    {
      key: 'officerName',
      label: 'OFFICER NAME',
      template: 'officerTpl',
      sortable: true,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-left',
    },
    {
      key: 'region',
      label: 'REGION',
      sortable: true,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-left',
    },
    {
      key: 'recovered',
      label: 'RECOVERED / TOTAL',
      template: 'recoveredTpl',
      sortable: true,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-left',
    },
    {
      key: 'lastContact',
      label: 'LAST CONTACT',
      sortable: true,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-left',
    },
    {
      key: 'escalated',
      label: 'ESCALATED',
      template: 'escalatedTpl',
      sortable: true,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-left',
    },
    {
      key: 'amount',
      label: 'AMOUNT',
      template: 'amountTpl',
      sortable: true,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-left',
    },
    {
      key: 'status',
      label: 'STATUS',
      template: 'statusTpl',
      sortable: true,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-left',
    },
    {
      key: 'actions',
      label: 'ACTIONS',
      template: 'actionsTpl',
      sortable: false,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-left',
    },
  ];

  officerList$ = new BehaviorSubject<OfficerPerformance[]>([]);

  ngOnInit(): void {
    this.recoveryApi.getDashboard('MANAGER').subscribe((res) => {
      const officers = Array.isArray(res?.officers) ? res.officers : [];
      this.allOfficers = officers.map((o: any, idx: number) => ({
        id: String(o.id || 1000 + idx),
        officerName: o.name || 'Officer',
        officerId: String(1000 + idx),
        region: o.region || 'Main',
        recovered: `${Math.round(o.recovered || 0)}/${o.cases || 0}`,
        progress: Number(o.successRate || 0),
        lastContact: 'Today',
        escalated: Number(o.escalated || 0),
        amount: `₹${Number(o.recovered || 0).toLocaleString('en-IN')}`,
        status: Number(o.successRate || 0) >= 70 ? 'In-Progress' : 'Partial',
      }));
      this.officerList$.next(this.allOfficers);
    });
  }

  onSearchOfficers(term: string): void {
    this.searchTerm = (term || '').trim().toLowerCase();
    this.applyOfficerFilter('ALL');
  }

  onFilterOfficers(): void {
    const modes = ['ALL', 'In-Progress', 'Partial'];
    this.statusFilterCycle = (this.statusFilterCycle + 1) % modes.length;
    const mode = modes[this.statusFilterCycle];
    this.toastService.info(`Officer filter: ${mode === 'ALL' ? 'All Officers' : mode}`);
    this.applyOfficerFilter(mode);
  }

  private applyOfficerFilter(statusMode: string): void {
    const q = this.searchTerm;
    const rows = this.allOfficers.filter((o) => {
      const matchStatus = statusMode === 'ALL' || o.status === statusMode;
      const matchQuery =
        !q ||
        o.officerName.toLowerCase().includes(q) ||
        o.officerId.toLowerCase().includes(q) ||
        o.region.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
    this.officerList$.next(rows);
  }

  exportOfficersCsv(): void {
    if (typeof window === 'undefined') return;
    const rows = this.officerList$.getValue();
    const header = ['Officer ID', 'Officer Name', 'Region', 'Recovered/Total', 'Progress %', 'Escalated', 'Amount', 'Status'];
    const lines = [
      header.join(','),
      ...rows.map((r) =>
        [r.officerId, r.officerName, r.region, r.recovered, r.progress, r.escalated, r.amount, r.status]
          .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
          .join(','),
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'recovery-officers-performance.csv';
    link.click();
    URL.revokeObjectURL(url);
    this.toastService.success('Officer performance exported');
  }

  viewApplication(id: string = '1000') {
    this.router.navigate(['/officer-performance-recovery-dashboard'], {
      queryParams: id ? { officerId: id } : undefined,
    });
  }

  deleteApplication(id: string) {
    this.allOfficers = this.allOfficers.filter((o) => (o.id || o.officerId) !== id);
    this.officerList$.next(this.allOfficers);
    this.toastService.info('Officer removed from view', { description: `Officer #${id}` });
  }

  editApplication(id: string) {
    this.toastService.info('Opening officer performance details', { description: `Officer #${id}` });
    this.router.navigate(['/officer-performance-recovery-dashboard'], {
      queryParams: id ? { officerId: id, mode: 'edit' } : undefined,
    });
  }
}
