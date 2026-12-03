import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  PLATFORM_ID,
  signal,
  ViewChild,
  OnInit,
} from '@angular/core';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { CommonModule } from '@angular/common';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import { IMAGES } from '../../../../utils/images.constants';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import {
  CardConfig,
  CardData,
  CardType,
  CardViewModel,
  CaseRecord,
  CaseStatus,
  ChangeType,
  ChartData,
  ChartOptions,
  ColumnConfig,
  CommunicationStat,
  DashboardResponse,
  DocumentItem,
} from '../../components/collection-recovery-dashboard/collection-recovery-dashboard-interface';

import { InputboxComponent } from '../../../../shared/components/atomic/inputbox/inputbox.component';
import { ChartConfiguration, ChartOptions as chartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import {
  MetricCardConfig,
  DashboardMetricCardComponent,
} from '../dashboard-metric-card/dashboard-metric-card.component';
import { AlertsAutomationConfig } from '../module/alerts-automation.models';
import { AlertAutomationComponent } from '../alert-automation/alert-automation.component';
import { CiTableComponent } from '../../../../shared/components/molecules/ci-table/ci-table.component';
import { BehaviorSubject, Observable } from 'rxjs';
import { Router } from '@angular/router';
import { ToastService } from '../../../../shared/services/toast.service';
import { RecoveryApiService } from '../../services/recovery-api.service';
import { TableColumn } from '../../../../shared/components/common-interfaces/table-config';
import {
  RecoveryCardConfig,
  RecSummuryCardComponent,
} from '../rec-summury-card/rec-summury-card.component';
// dashboard.model.ts

export type LegendPosition = 'top' | 'bottom' | 'left' | 'right';
export interface RegionPerformance {
  region?: string;
  status: string;
  recoveryRate: number;
  color: string;
}

// todays-task-panel.models.ts

export type FollowUpActionType = 'call' | 'field_visit' | 'whatsapp';

export interface FollowUpTask {
  readonly id: string;
  readonly customerName: string;
  readonly caseId: string;
  readonly time: string;
  readonly actionType: FollowUpActionType;
  readonly actionLabel: string;
}

export interface AssignedCase {
  readonly id: string;
  readonly customerName: string;
  readonly caseId: string;
  readonly amount: number;
  readonly isNew: boolean;
}

export interface TaskPanelConfig {
  readonly title: string;
  readonly totalPending: number;
  readonly followUps: readonly FollowUpTask[];
  readonly assignedCases: readonly AssignedCase[];
  readonly viewAllFollowUpsLabel: string;
  readonly viewAllCasesLabel: string;
}
export interface PendingCase {
  caseId: string;
  borrower: string;
  phone: string;
  amountDue: string;
  daysOverdue: string;
  priority: 'High' | 'Medium' | 'Low' | 'Critical' | string;
  nextAction: string;
  actionTime: string;
  status: 'Follow-up' | 'Negotiation' | 'Escalated' | 'Legal' | string;
  customerImg: string;
  actions?: unknown;
  select?: unknown;
}

export const TODAYS_TASK_PANEL_CONFIG: TaskPanelConfig = {
  title: `Today's Task Panel`,
  totalPending: 12,

  followUps: [
    {
      id: 'FU-1001',
      customerName: 'Amit Sharma',
      caseId: 'RC2024-1234',
      time: '10:00 AM',
      actionType: 'call',
      actionLabel: 'Call',
    },
    {
      id: 'FU-1002',
      customerName: 'Priya Patel',
      caseId: 'RC2024-1567',
      time: '2:30 PM',
      actionType: 'field_visit',
      actionLabel: 'Field Visit',
    },
    {
      id: 'FU-1003',
      customerName: 'Vikram Singh',
      caseId: 'RC2024-1789',
      time: '4:00 PM',
      actionType: 'whatsapp',
      actionLabel: 'WhatsApp',
    },
  ],

  assignedCases: [
    {
      id: 'CASE-2001',
      customerName: 'Rahul Desai',
      caseId: 'RC2024-2001',
      amount: 45000,
      isNew: true,
    },
    {
      id: 'CASE-2002',
      customerName: 'Sneha Kulkarni',
      caseId: 'RC2024-2002',
      amount: 32000,
      isNew: true,
    },
  ],

  viewAllFollowUpsLabel: 'View all 12 follow-ups',
  viewAllCasesLabel: 'View all 8 new cases',
} as const;

@Component({
  selector: 'app-collection-recovery-dashboard',
  imports: [
    CommonModule,
    CardComponent,
    // ButtonComponent,
    IconComponent,
    // PieChartComponent,
    // VerticalBarChartComponent,
    InputboxComponent,
    // DropdownComponent,
    BaseChartDirective,
    DashboardMetricCardComponent,
    AlertAutomationComponent,
    CiTableComponent,
    RecSummuryCardComponent,
    ButtonComponent,
  ],
  templateUrl: './officer-dashboard.component.html',
  styleUrl: './officer-dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfficerDashboardComponent implements OnInit {
  img = IMAGES;
  selectedCount = 3;
  selectAll = false;
  private router = inject(Router);
  private recoveryApi = inject(RecoveryApiService);
  private toastService = inject(ToastService);
  private allPendingCases: PendingCase[] = [];
  private pendingSearchTerm = '';
  private pendingFilterIdx = 0;
  chartViewMode: 'Amount' | 'Count' = 'Amount';
  pageSizeOptions = [
    { label: '5 ', value: 5 },
    { label: '10 per page', value: 10 },
    { label: '20 per page', value: 20 },
    { label: '50 per page', value: 50 },
    { label: '100 per page', value: 100 },
  ];
  // dashboardData: CardData = {
  //   totalCases: 2847,
  //   totalCasesChange: 12,

  //   overdueCases: 1482,
  //   overdueCasesChange: -5,

  //   outstanding: 425000,
  //   outstandingChange: -8,

  //   recoveryRate: 76,
  //   recoveryRateChange: 3,

  //   activeOfficers: 24,
  //   activeOfficersChange: 0,

  //   escalatedCases: 127,
  //   escalatedCasesChange: 15,

  //   legalForwarded: 23,
  //   legalForwardedChange: 4,
  // };
  private platformId = inject(PLATFORM_ID);
  //  Config (NO business data here)

  protected readonly cards = signal<MetricCardConfig>({
    column: 5,
    metricCardConfigItem: [
      {
        id: '1',
        value: '127',
        badge: 'Active',
        tone: 'info',
        icon: this.img.FOLDER_SMALL,
        iconColor: '#2563EB',
        footer: {
          text: 'Total Assigned Cases',
        },
      },

      {
        id: '2',
        value: '68.5%',
        badge: 'Success',
        tone: 'success',
        icon: this.img.Right_Round_Tick,
        iconColor: '#00685F',
        footer: {
          text: 'Recovered/Closed Cases',
        },
      },

      {
        id: '3',
        value: '28',
        tone: 'warning',
        badge: 'Pending',
        icon: this.img.FILL_CLOCK,
        iconColor: '#D97706',
        footer: {
          text: 'Pending Follow-ups',
        },
      },

      {
        id: '4',
        value: '15',
        badge: 'Urgent',
        tone: 'danger',
        icon: this.img.FILL_TRIANGLE_INFO,
        iconColor: '#DC2626',
        footer: {
          text: 'Overdue Cases',
        },
      },
      {
        id: '2',
        value: '15',
        badge: 'Critical',
        tone: 'critical',
        icon: this.img.RIGHT_NEXT_ARROW,
        iconColor: '#9333EA',
        iconClass: '-rotate-90',
        footer: {
          text: 'Escalated Cases',
        },
      },
    ],
  });

  public lineChartData: ChartConfiguration<'line'>['data'] = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        data: [25, 32, 28, 35, 42, 38],
        label: 'Recovery Amount',
        borderColor: '#16A34A', // Tailwind blue-500
        backgroundColor: '#16A34A',
        pointBackgroundColor: '#16A34A',
        pointRadius: 6,
        tension: 0,
      },
      {
        data: [56, 56, 56, 56, 56, 56],
        label: 'Recovery Target',
        borderColor: '#DC2626', // Tailwind amber-500
        backgroundColor: '#DC2626',
        pointBackgroundColor: '#DC2626',
        pointStyle: 'rectRot', // Diamond shape
        pointRadius: 5,
        borderDash: [5, 5], // Creates the dashed effect
        tension: 0,
      },
    ],
  };

  public lineChartOptions: chartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { usePointStyle: true, padding: 20 },
      },
    },
    scales: {
      y: {
        min: 20,
        max: 60,
        ticks: { stepSize: 10 },
        title: { display: true, text: 'Amount Recovered (₹L)', color: '#6b7280' },
        grid: { color: '#f3f4f6' },
      },
      x: {
        grid: { display: false },
      },
    },
  };
  //========using chart js horizontal bar chat Top performers =======

  public barChartData: ChartConfiguration<'bar'>['data'] = {
    labels: ['Priya Patel', 'Amit Singh', 'Kavita Sharma', 'Ravi Kumar', 'Deepak Joshi'],
    datasets: [
      {
        data: [85, 78, 82, 65, 72],
        label: 'Recovery Rate',
        backgroundColor: '#3b82f6', // Tailwind blue-500
        borderRadius: 4, // Slightly rounded bar ends
        barThickness: 12, // Matches the thin bars in your image
      },
    ],
  };

  public barChartOptions: chartOptions<'bar'> = {
    indexAxis: 'y', // Makes the chart HORIZONTAL
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { usePointStyle: true, boxWidth: 10 },
      },
    },
    scales: {
      x: {
        min: 0,
        max: 100,
        ticks: { stepSize: 25 },
        title: { display: true, text: 'Recovery Rate (%)', color: '#9ca3af' },
        grid: { color: '#f3f4f6' },
      },
      y: {
        grid: { display: false }, // Hides horizontal lines behind bars
        ticks: { color: '#374151' },
      },
    },
  };

  //  Template Formatter
  format(template: string, count: number): string {
    return template.replace('{count}', String(count));
  }

  // Search
  search = signal<string>('');

  // filteredData = computed(() => {
  //   const term = this.search().toLowerCase();
  //   return this.data().filter(row =>
  //     row.borrowerName.toLowerCase().includes(term) ||
  //     row.caseId.toLowerCase().includes(term) ||
  //     row.branch.toLowerCase().includes(term)
  //   );
  // });

  // Formatters
  formatCurrency(value: number): string {
    return `₹${value.toLocaleString('en-IN')}`;
  }

  getStatusClass(status: CaseStatus): string {
    switch (status) {
      case 'Escalated':
        return 'bg-gray-200 text-gray-700';
      case 'Follow-up':
        return 'bg-yellow-100 text-yellow-700';
      case 'Legal':
        return 'bg-red-100 text-red-600';
      case 'Active':
        return 'bg-blue-100 text-blue-600';
    }
  }

  tableColumns: TableColumn<PendingCase>[] = [
    { key: 'select', label: 'SELECT', template: 'selectTpl' },
    {
      key: 'caseId',
      label: 'CASE ID',
      template: 'caseIdTpl',
      sortable: true,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-left',
    },
    {
      key: 'borrower',
      label: 'BORROWER NAME',
      template: 'borrowerTpl',
      sortable: true,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-left',
    },
    {
      key: 'amountDue',
      label: 'AMOUNT DUE',
      template: 'amountTpl',
      sortable: true,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-left',
    },
    {
      key: 'daysOverdue',
      label: 'DAYS OVERDUE',
      template: 'daysTpl',
      sortable: true,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-left',
    },
    {
      key: 'priority',
      label: 'PRIORITY',
      template: 'priorityTpl',
      sortable: true,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-left',
    },
    {
      key: 'nextAction',
      label: 'NEXT ACTION',
      template: 'nextActionTpl',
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

  private officerListSubject = new BehaviorSubject<PendingCase[]>([]);
  officerList$: Observable<PendingCase[]> = this.officerListSubject.asObservable();

  ngOnInit(): void {
    this.recoveryApi.getDashboard('OFFICER').subscribe({
      next: (res: any) => {
        const kpis = res?.kpis;
        if (kpis) {
          this.cards.update((prev) => ({
            ...prev,
            metricCardConfigItem: prev.metricCardConfigItem.map((item) => {
              if (item.id === '1') return { ...item, value: String(kpis.totalCases ?? 0) };
              if (item.id === '2') return { ...item, value: `${kpis.recoveryRate ?? 0}%` };
              if (item.id === '3') return { ...item, value: String(kpis.pendingFollowUps ?? kpis.overdueCases ?? 0) };
              if (item.id === '4') return { ...item, value: String(kpis.overdueCases ?? 0) };
              return { ...item, value: String(kpis.escalatedCases ?? 0) };
            }),
          }));
        }
      },
    });
    this.recoveryApi.listCases().subscribe({
      next: (res: any) => {
        const rows = Array.isArray(res?.cases) ? res.cases : [];
        this.allPendingCases = rows.map((r: any): PendingCase => ({
          caseId: r.appId || r.id,
          borrower: r.borrowerName,
          phone: r.borrowerPhone || '-',
          amountDue: r.overdueAmount || '₹0',
          daysOverdue: `${r.daysOverdue ?? 0} days`,
          priority: r.priority || 'Medium',
          nextAction: r.escalationReason ? 'Escalation Review' : 'Follow-up Call',
          actionTime: r.lastContact || 'Today',
          status: r.status || 'Follow-up',
          customerImg: r.borrowerImg || '',
        }));
        this.officerListSubject.next(this.allPendingCases);
      },
    });
  }

  documents: DocumentItem[] = [
    {
      id: 'RC-4521',
      userName: 'Amit Sharma',
      name: 'Payment proof',
      type: 'pdf',
      updated: '2 days ago',
      sizeKb: 245,
      status: 'pending',
    },
    {
      id: 'RC-4518',
      userName: 'Priya Patel',
      name: 'Settlement agreement',
      type: 'excel',
      updated: 'Today',
      sizeKb: 1200,
      status: 'in-progress',
    },
    {
      id: 'RC-4502',
      userName: 'Vikram Singh',
      name: 'Restructuring documents',
      type: 'word',
      updated: 'Last week',
      sizeKb: 156,
      status: 'completed',
    },
  ];

  // complianceAlert = '5 legal documents require officer signatures';

  // uploadDocument(file: File): void {
  //   console.log('Uploading file:', file.name);
  // }

  downloadDocument(doc: DocumentItem): void {
    if (typeof window === 'undefined') return;
    const text = `Recovery Officer Document\nCase: ${doc.id}\nBorrower: ${doc.userName}\nDocument: ${doc.name}\nStatus: ${doc.status}\n`;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${doc.id}-${doc.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    this.toastService.info('Document downloaded', { description: `${doc.id} - ${doc.name}` });
  }

  protected toggleChartView(): void {
    this.chartViewMode = this.chartViewMode === 'Amount' ? 'Count' : 'Amount';
    this.toastService.info(`Chart view: ${this.chartViewMode}`);
  }

  protected viewAllDocuments(): void {
    this.router.navigate(['/officer-rec-cases']);
  }

  protected onSearchPending(term: string): void {
    this.pendingSearchTerm = (term || '').trim().toLowerCase();
    this.applyPendingFilter('ALL');
  }

  protected onFilterPending(): void {
    const priorities = ['ALL', 'Critical', 'High', 'Medium'];
    this.pendingFilterIdx = (this.pendingFilterIdx + 1) % priorities.length;
    const p = priorities[this.pendingFilterIdx];
    this.toastService.info(`Pending filter: ${p === 'ALL' ? 'All Priorities' : p}`);
    this.applyPendingFilter(p);
  }

  private applyPendingFilter(priorityMode: string): void {
    const q = this.pendingSearchTerm;
    const filtered = this.allPendingCases.filter((c) => {
      const matchPriority =
        priorityMode === 'ALL' || String(c.priority).toLowerCase() === priorityMode.toLowerCase();
      const matchQuery =
        !q ||
        c.caseId.toLowerCase().includes(q) ||
        c.borrower.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q);
      return matchPriority && matchQuery;
    });
    this.officerListSubject.next(filtered);
  }

  protected exportPendingCases(): void {
    if (typeof window === 'undefined') return;
    const rows = this.officerListSubject.getValue();
    const header = ['Case ID', 'Borrower', 'Phone', 'Amount Due', 'Days Overdue', 'Priority', 'Next Action', 'Status'];
    const lines = [
      header.join(','),
      ...rows.map((r) =>
        [r.caseId, r.borrower, r.phone, r.amountDue, r.daysOverdue, r.priority, r.nextAction, r.status]
          .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
          .join(','),
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'officer-pending-cases.csv';
    link.click();
    URL.revokeObjectURL(url);
    this.toastService.success('Officer pending cases exported');
  }

  protected goToCaseDetails(caseId: string): void {
    if (!caseId) return;
    this.recoveryApi.selectedCaseCode.set(caseId);
    this.router.navigate(['/officer-case-details']);
  }

  // Task Panel Logic

  private readonly configSignal = signal<TaskPanelConfig>(TODAYS_TASK_PANEL_CONFIG);

  protected readonly taskconfig = computed(() => this.configSignal());

  protected readonly followUps = computed<readonly FollowUpTask[]>(
    () => this.taskconfig().followUps,
  );

  protected readonly assignedCases = computed<readonly AssignedCase[]>(
    () => this.taskconfig().assignedCases,
  );

  protected onFollowUpClick(task: FollowUpTask): void {
    this.recoveryApi.selectedCaseCode.set(task.caseId);
    this.router.navigate(['/officer-case-details']);
  }

  protected onAssignedCaseClick(caseItem: AssignedCase): void {
    this.recoveryApi.selectedCaseCode.set(caseItem.caseId);
    this.router.navigate(['/officer-case-details']);
  }

  protected onViewAllFollowUps(): void {
    this.router.navigate(['/officer-follow-up-manager']);
  }

  protected onViewAllCases(): void {
    this.router.navigate(['/officer-rec-cases']);
  }

  protected trackByFollowUp(_: number, task: FollowUpTask): string {
    return task.id;
  }

  protected trackByAssignedCase(_: number, caseItem: AssignedCase): string {
    return caseItem.id;
  }

  protected getActionIcon(action: FollowUpTask['actionType']): string {
    const iconMap: Record<FollowUpTask['actionType'], string> = {
      call: 'phone',
      field_visit: 'location',
      whatsapp: 'whatsapp',
    };

    return iconMap[action];
  }

  // Alert & Automation Logic
  // alerts-automation.constants.ts

  protected alertsAutomationConfig: AlertsAutomationConfig = {
    title: 'Alerts & Automation',

    newAlertCount: 5,

    systemAlertsTitle: 'System Alerts',

    reminderSummaryTitle: 'Auto Reminder Summary',

    managerInstructionsTitle: 'Manager Instructions',

    alerts: [
      {
        id: 'ALT-1001',
        title: 'Overdue Follow-ups Missed',
        description: '3 cases require immediate attention',
        timeAgo: '2 hours ago',
        severity: 'critical',
      },
      {
        id: 'ALT-1002',
        title: 'Borrower Non-Response',
        description: '5 cases with no response for 3+ days',
        timeAgo: '5 hours ago',
        severity: 'warning',
      },
    ],

    reminderSummary: [
      {
        id: 'REM-1001',
        channel: 'whatsapp',
        label: 'WhatsApp Sent',
        count: 45,
      },
      {
        id: 'REM-1002',
        channel: 'sms',
        label: 'SMS Sent',
        count: 32,
      },
      {
        id: 'REM-1003',
        channel: 'email',
        label: 'Email Sent',
        count: 18,
      },
    ],

    managerInstruction: {
      id: 'MGR-1001',
      title: 'Focus on high-value overdue cases',
      subtitle: 'Priority cases above ₹2L',
    },
  };

  protected escalationFeedback: AlertsAutomationConfig = {
    systemAlertsTitle: 'Escalation Feedback',
    icon: this.img.CHAT_OVEL_FIll_DOT,
    alerts: [
      {
        id: 'RC-4487',
        title: 'Legal Action Approved',
        description: 'Proceed with notice',
        timeAgo: '2 hours ago',
        severity: 'warning',
      },
      {
        id: 'RC-4521',
        title: 'Field Visit Required',
        description: 'Customer not responding',
        timeAgo: '1 hour ago',
        severity: 'warning',
      },
    ],
  };

  protected escalationAlertsData = {
    ...this.escalationFeedback,

    alerts: this.escalationFeedback?.alerts?.map((alert) => ({
      ...alert,
      description: `${alert.id} - ${alert.description}`,
    })),
  };

  protected summaryCards = signal<RecoveryCardConfig[]>([
    {
      id: 'monthly-target',
      title: 'Monthly Recovery Target',
      value: '₹2,50,000',
      variant: 'success',
      titleClass: 'text-sm text-gray-700',
    },

    {
      id: 'achieved',
      title: 'Achieved This Month',
      value: '74%',
      subtitle: '₹1,85,000 recovered',
      variant: 'primary',
      titleClass: 'text-sm text-gray-700',
    },

    {
      id: 'follow-up',
      title: 'Follow-up Effectiveness',
      value: '68%',
      subtitle: 'Conversion rate',
      variant: 'warning',
      titleClass: 'text-sm text-gray-700',
    },
  ]);
}
