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
  getSuccessCategory,
  HighRiskCase,
  IMMIDIATE_UI_CONFIG,
  Officer,
  PRIORITY_STYLE,
  RegionPerformance,
  RISK_STYLE,
  SUCCESS_RATE_STYLE,
  TIMELINE_STYLE,
  TimelineItem,
} from './collection-recovery-dashboard-interface';
import {
  PieChartComponent,
  PieChartData,
} from '../../../../shared/components/molecules/pie-chart/pie-chart.component';
import {
  BarChartSeries,
  VerticalBarChartComponent,
} from '../../../../shared/components/molecules/vertical-bar-chart/vertical-bar-chart.component';
import { InputboxComponent } from '../../../../shared/components/atomic/inputbox/inputbox.component';
import { DropdownComponent } from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { ChartConfiguration, ChartOptions as chartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { Router } from '@angular/router';
import { ToastService } from '../../../../shared/services/toast.service';
import { RecoveryApiService } from '../../services/recovery-api.service';
// dashboard.model.ts

export type LegendPosition = 'top' | 'bottom' | 'left' | 'right';

@Component({
  selector: 'app-collection-recovery-dashboard',
  imports: [
    CommonModule,
    CardComponent,
    ButtonComponent,
    IconComponent,
    PieChartComponent,
    VerticalBarChartComponent,
    InputboxComponent,
    DropdownComponent,
    BaseChartDirective,
  ],
  templateUrl: './collection-recovery-dashboard.component.html',
  styleUrl: './collection-recovery-dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollectionRecoveryDashboardComponent implements OnInit {
  img = IMAGES;

  pageSizeOptions = [
    { label: '5 ', value: 5 },
    { label: '10 per page', value: 10 },
    { label: '20 per page', value: 20 },
    { label: '50 per page', value: 50 },
    { label: '100 per page', value: 100 },
  ];
  dashboardData: CardData = {
    totalCases: 2847,
    totalCasesChange: 12,

    overdueCases: 1482,
    overdueCasesChange: -5,

    outstanding: 425000,
    outstandingChange: -8,

    recoveryRate: 76,
    recoveryRateChange: 3,

    activeOfficers: 24,
    activeOfficersChange: 0,

    escalatedCases: 127,
    escalatedCasesChange: 15,

    legalForwarded: 23,
    legalForwardedChange: 4,
  };
  private platformId = inject(PLATFORM_ID);
  private recoveryApi = inject(RecoveryApiService);
  private router = inject(Router);
  private toastService = inject(ToastService);
  private allTableData: CaseRecord[] = [];
  private searchTerm = '';
  private statusCycleIdx = 0;
  readonly showCompactColumns = signal(false);
  pageSize = 20;
  //  Config (NO business data here)
  cardConfig: CardConfig<keyof CardData>[] = [
    { key: 'totalCases', changeKey: 'totalCasesChange', label: 'Total Cases', type: 'number' },
    {
      key: 'overdueCases',
      changeKey: 'overdueCasesChange',
      label: 'Overdue Cases',
      type: 'number',
    },
    { key: 'outstanding', changeKey: 'outstandingChange', label: 'Outstanding', type: 'currency' },
    {
      key: 'recoveryRate',
      changeKey: 'recoveryRateChange',
      label: 'Recovery Rate',
      type: 'percentage',
    },
    {
      key: 'activeOfficers',
      changeKey: 'activeOfficersChange',
      label: 'Active Officers',
      type: 'number',
    },
    {
      key: 'escalatedCases',
      changeKey: 'escalatedCasesChange',
      label: 'Escalated Cases',
      type: 'number',
    },
    {
      key: 'legalForwarded',
      changeKey: 'legalForwardedChange',
      label: 'Legal Forwarded',
      type: 'number',
    },
  ];

  cards: CardViewModel[] = [];

  ngOnInit(): void {
    this.mapCards();
    this.allTableData = [...this.tableData()];
    this.recoveryApi.getDashboard('MANAGER').subscribe((res) => {
      const c = res?.cards ?? {};
      this.dashboardData = {
        ...this.dashboardData,
        totalCases: Number(c.totalCases || 0),
        overdueCases: Number(c.overdueCases || 0),
        outstanding: Number(c.outstanding || 0),
        recoveryRate: Number(c.recoveryRate || 0),
        activeOfficers: Array.isArray(res?.officers) ? res.officers.length : 0,
        escalatedCases: Number(c.escalatedCases || 0),
        legalForwarded: Number(c.escalatedCases || 0),
      };
      this.mapCards();
      if (Array.isArray(res?.highRiskCases)) {
        (this as any).cases?.set?.(
          res.highRiskCases.map((hr: any, i: number) => ({
            id: String(i + 1),
            caseId: hr.id,
            amount: hr.amount,
            overdueDays: hr.daysOverdue || 0,
            risk: hr.riskLevel === 'Critical' ? 'CRITICAL' : hr.riskLevel === 'High' ? 'HIGH' : 'MEDIUM',
            actionText: hr.status || 'Follow-up required',
          })),
        );
        (this as any).totalCount?.set?.(res.highRiskCases.length);
      }
      if (Array.isArray(res?.timeline)) {
        (this as any).timeline?.set?.(
          res.timeline.map((t: any) => ({
            id: t.id,
            title: t.title,
            subtitle: t.description,
            time: t.time,
            type: t.type === 'escalation' ? 'ESCALATION' : 'SUCCESS',
          })),
        );
      }
      if (Array.isArray(res?.officers) && res.officers.length > 0) {
        (this as any).officers?.set?.(
          res.officers.map((o: any, i: number) => ({
            id: String(i + 1),
            name: o.name,
            role: 'Recovery Officer',
            avatar: '',
            cases: o.cases || 0,
            successRate: o.successRate || 0,
          })),
        );
      }
      if (Array.isArray(res?.regions) && res.regions.length > 0) {
        this.performances = res.regions.map((r: any, idx: number) => ({
          region: r.region,
          status: r.rate >= 70 ? 'Best Performer' : 'Needs Improvement',
          recoveryRate: Number(r.rate || 0),
          color: idx % 2 === 0 ? 'bg-white' : 'bg-green-50',
        }));
      }
    });
    this.recoveryApi.listCases().subscribe((res) => {
      const casesList = Array.isArray(res?.cases) ? res.cases : [];
      if (casesList.length > 0) {
        this.allTableData = casesList.map((r: any): CaseRecord => ({
          caseId: r.appId || r.id,
          borrowerName: r.borrowerName || 'Customer',
          branch: r.loanType || 'Main Branch',
          amount: Number(String(r.overdueAmount || '0').replace(/[^0-9.]/g, '')) || 0,
          dueDays: Number(r.daysOverdue || 0),
          status: (r.status || 'Follow-up') as CaseStatus,
          assignedTo: r.officerAssigned || null,
        }));
        this.applyTableFilter();
      }
    });
  }

  private mapCards(): void {
    this.cards = this.cardConfig.map((config) => {
      const value = this.dashboardData[config.key] as number;
      const changeValue = this.dashboardData[config.changeKey] as number;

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
  getColorClass(type: ChangeType): string {
    if (type === 'positive') {
      return 'text-green-600';
    }
    if (type === 'negative') {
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

  // using Chart js chart ->line chart

  public lineChartData: ChartConfiguration<'line'>['data'] = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        data: [35, 42, 38, 45, 52, 48],
        label: 'Recovery Amount',
        borderColor: '#3b82f6', // Tailwind blue-500
        backgroundColor: '#3b82f6',
        pointBackgroundColor: '#3b82f6',
        pointRadius: 6,
        tension: 0,
      },
      {
        data: [32, 35, 38, 40, 42, 45],
        label: 'Recovery Target',
        borderColor: '#f59e0b', // Tailwind amber-500
        backgroundColor: '#f59e0b',
        pointBackgroundColor: '#f59e0b',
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

  readonly response = signal<DashboardResponse>({
    sectionCode: 'IMMEDIATE_ATTENTION',
    totalCount: 5,
    items: [
      { code: 'REMINDER_DUE', count: 3, priority: 'HIGH' },
      { code: 'ESCALATION_BREACH', count: 2, priority: 'MEDIUM' },
      { code: 'PENDING_ASSIGNMENT', count: 5, priority: 'LOW' },
    ],
  });

  // X Axis labels
  categories = signal<string[]>(['30 Days', '60 Days', '90+ Days']);

  // Chart Data
  series = signal<BarChartSeries[]>([
    {
      name: 'Overdue Ammount',
      color: '#FFC107',
      data: [18, 25, 45],
    },
  ]);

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
  branchCategories = signal<string[]>([
    'Mumbai Central',
    'Delhi North',
    'Bangalore South',
    'Pune East',
    'Hyderabad West',
    'Kolkata East',
  ]);
  branchSeries = signal<BarChartSeries[]>([
    {
      name: 'Recovery Rate',
      color: '#4CAF50',
      data: [85, 80, 75, 95, 60, 67],
    },
  ]);
  //  DB Config
  readonly config = signal(IMMIDIATE_UI_CONFIG);

  //  Current Section Config
  readonly section = computed(() => {
    return this.config()[this.response().sectionCode];
  });

  getCardConfig(code: string) {
    const section = this.section();
    return section ? section.cards[code] : undefined;
  }

  // Style Getter
  getStyle(priority: keyof typeof PRIORITY_STYLE) {
    return PRIORITY_STYLE[priority];
  }

  //  Template Formatter
  format(template: string, count: number): string {
    return template.replace('{count}', String(count));
  }

  columns = signal<ColumnConfig<CaseRecord>[]>([
    { field: 'caseId', header: 'CASE ID', sortable: true },
    { field: 'borrowerName', header: 'BORROWER NAME', sortable: true },
    { field: 'branch', header: 'BRANCH', sortable: true },
    { field: 'amount', header: 'AMOUNT', sortable: true },
    { field: 'dueDays', header: 'DUE SINCE DAYS', sortable: true },
    { field: 'status', header: 'STATUS' },
    { field: 'assignedTo', header: 'ASSIGNED OFFICER' },
    { field: 'actions', header: 'ACTIONS' },
  ]);

  // Dummy data (same as image)
  tableData = signal<CaseRecord[]>([
    {
      caseId: 'CR-2024-001',
      borrowerName: 'Rajesh Sharma',
      branch: 'Mumbai Central',
      amount: 245000,
      dueDays: 95,
      status: 'Escalated',
      assignedTo: 'Priya Patel',
    },
    {
      caseId: 'CR-2024-002',
      borrowerName: 'Anita Desai',
      branch: 'Delhi North',
      amount: 185500,
      dueDays: 67,
      status: 'Follow-up',
      assignedTo: 'Amit Singh',
    },
    {
      caseId: 'CR-2024-003',
      borrowerName: 'Vikram Gupta',
      branch: 'Bangalore South',
      amount: 320000,
      dueDays: 112,
      status: 'Legal',
      assignedTo: null,
    },
    {
      caseId: 'CR-2024-004',
      borrowerName: 'Meera Joshi',
      branch: 'Pune East',
      amount: 165000,
      dueDays: 45,
      status: 'Active',
      assignedTo: 'Ravi Kumar',
    },
    {
      caseId: 'CR-2024-005',
      borrowerName: 'Suresh Reddy',
      branch: 'Hyderabad West',
      amount: 290000,
      dueDays: 78,
      status: 'Escalated',
      assignedTo: 'Kavita Sharma',
    },
  ]);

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

  readonly officers = signal<Officer[]>([
    {
      id: '1',
      name: 'Priya Patel',
      role: 'Senior Recovery Officer',
      avatar: 'https://i.pravatar.cc/100?img=1',
      cases: 47,
      successRate: 85,
    },
    {
      id: '2',
      name: 'Amit Singh',
      role: 'Recovery Officer',
      avatar: 'https://i.pravatar.cc/100?img=2',
      cases: 52,
      successRate: 78,
    },
    {
      id: '3',
      name: 'Ravi Kumar',
      role: 'Junior Recovery Officer',
      avatar: 'https://i.pravatar.cc/100?img=3',
      cases: 38,
      successRate: 65,
    },
  ]);

  getRateClass(rate: number): string {
    const category = getSuccessCategory(rate);
    return SUCCESS_RATE_STYLE[category].text;
  }

  readonly timeline = signal<TimelineItem[]>([
    {
      id: '1',
      title: 'Case CR-2024-089 successfully recovered',
      subtitle: '₹1,85,000 recovered by Priya Patel',
      time: '2 hours ago',
      type: 'SUCCESS',
    },
    {
      id: '2',
      title: 'Case CR-2024-067 escalated to legal',
      subtitle: 'Escalated by Amit Singh',
      time: '4 hours ago',
      type: 'ESCALATION',
    },
    {
      id: '3',
      title: 'New case CR-2024-090 assigned',
      subtitle: 'Assigned to Kavita Sharma',
      time: '6 hours ago',
      type: 'ASSIGNMENT',
    },
    {
      id: '4',
      title: 'Monthly report generated',
      subtitle: 'System generated',
      time: '8 hours ago',
      type: 'SYSTEM',
    },
  ]);

  getSeparatorClass(type: TimelineItem['type']): string {
    return TIMELINE_STYLE[type].separator;
  }
  readonly totalCount = signal<number>(23);

  readonly cases = signal<HighRiskCase[]>([
    {
      id: '1',
      caseId: 'CR-2024-045',
      amount: '₹4,50,000',
      overdueDays: 125,
      risk: 'CRITICAL',
      actionText: 'Legal action required',
    },
    {
      id: '2',
      caseId: 'CR-2024-052',
      amount: '₹3,20,000',
      overdueDays: 98,
      risk: 'HIGH',
      actionText: 'Escalation needed',
    },
    {
      id: '3',
      caseId: 'CR-2024-067',
      amount: '₹2,85,000',
      overdueDays: 87,
      risk: 'MEDIUM',
      actionText: 'Follow-up required',
    },
  ]);

  getRiskStyle(level: HighRiskCase['risk']) {
    return RISK_STYLE[level];
  }

  stats: CommunicationStat[] = [
    { icon: 'phone', color: 'bg-green-50', label: 'Calls Made Today', value: 347 },
    { icon: 'envelope', color: 'bg-green-50', label: 'Emails Sent', value: 89 },
    { icon: 'chat', color: 'bg-gray-50', label: 'SMS Delivered', value: 156 },
  ];

  documents: DocumentItem[] = [
    { id: 1, name: 'Legal Notice Template', type: 'pdf', updated: '2 days ago', sizeKb: 245 },
    { id: 2, name: 'Monthly Recovery Report', type: 'excel', updated: 'Today', sizeKb: 1200 },
    { id: 3, name: 'Settlement Agreement Form', type: 'word', updated: 'Last week', sizeKb: 156 },
  ];

  performances: RegionPerformance[] = [
    { region: 'Mumbai Central', status: 'Best Performer', recoveryRate: 92, color: 'bg-white ' },
    { region: 'Delhi North', status: 'Second Best', recoveryRate: 87, color: 'bg-green-50' },
    {
      region: 'Bangalore South',
      status: 'Needs Improvement',
      recoveryRate: 74,
      color: 'bg-yellow-50',
    },
    { region: 'Kolkata East', status: 'Critical', recoveryRate: 58, color: 'bg-green-50' },
  ];

  complianceAlert = '5 legal documents require officer signatures';

  uploadDocument(file: File): void {
    if (!file) return;
    const ext = file.name.toLowerCase();
    const docType: DocumentItem['type'] = ext.endsWith('.xlsx') || ext.endsWith('.csv')
      ? 'excel'
      : ext.endsWith('.doc') || ext.endsWith('.docx')
        ? 'word'
        : 'pdf';
    this.documents = [
      {
        id: Date.now(),
        name: file.name,
        type: docType,
        updated: 'Just now',
        sizeKb: Math.max(1, Math.round(file.size / 1024)),
      },
      ...this.documents,
    ];
    this.toastService.success('Document added', { description: `${file.name} ready for case attachment` });
  }

  downloadDocument(doc: DocumentItem): void {
    if (typeof window === 'undefined') return;
    const content = `Mulyank Recovery Document Template\nName: ${doc.name}\nType: ${doc.type.toUpperCase()}\nUpdated: ${doc.updated}\nSize: ${doc.sizeKb} KB\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${doc.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    this.toastService.info('Template downloaded', { description: doc.name });
  }

  navigateTo(route: string, caseId?: string): void {
    if (caseId) {
      this.recoveryApi.selectedCaseCode.set(caseId);
      this.router.navigate([route, caseId]);
      return;
    }
    this.router.navigate([route]);
  }

  onImmediateAction(code: string): void {
    if (code === 'REMINDER_DUE') {
      this.router.navigate(['/officer-follow-up-manager']);
      return;
    }
    if (code === 'ESCALATION_BREACH') {
      this.router.navigate(['/recovery-cases/escalated-cases']);
      return;
    }
    if (code === 'PENDING_ASSIGNMENT') {
      this.router.navigate(['/recovery-cases/pending-cases']);
      return;
    }
    this.router.navigate(['/recovery-cases/all-cases']);
  }

  onCreateNewCase(): void {
    this.router.navigate(['/recovery-cases/pending-cases']);
  }

  onBulkCaseUpload(): void {
    this.toastService.info('Opening All Recovery Cases queue for batch assignment');
    this.router.navigate(['/recovery-cases/all-cases']);
  }

  onGenerateReport(): void {
    this.exportPendingCasesCsv();
    this.router.navigate(['/reports']);
  }

  onEmergencyClosure(): void {
    this.router.navigate(['/recovery-cases/escalated-cases']);
  }

  onTableSearch(term: string): void {
    this.searchTerm = (term || '').trim().toLowerCase();
    this.applyTableFilter();
  }

  onPageSizeChange(value: unknown): void {
    const size = Number(value);
    if (Number.isFinite(size) && size > 0) {
      this.pageSize = size;
      this.applyTableFilter();
    }
  }

  onFilterTable(): void {
    const statuses = ['ALL', 'Escalated', 'Follow-up', 'Legal'];
    this.statusCycleIdx = (this.statusCycleIdx + 1) % statuses.length;
    const active = statuses[this.statusCycleIdx];
    this.toastService.info(`Filter: ${active === 'ALL' ? 'All Cases' : active}`);
    this.applyTableFilter(active);
  }

  onToggleColumns(): void {
    const next = !this.showCompactColumns();
    this.showCompactColumns.set(next);
    if (next) {
      this.columns.set([
        { field: 'caseId', header: 'CASE ID', sortable: true },
        { field: 'borrowerName', header: 'BORROWER NAME', sortable: true },
        { field: 'amount', header: 'AMOUNT', sortable: true },
        { field: 'status', header: 'STATUS' },
        { field: 'actions', header: 'ACTIONS' },
      ]);
    } else {
      this.columns.set([
        { field: 'caseId', header: 'CASE ID', sortable: true },
        { field: 'borrowerName', header: 'BORROWER NAME', sortable: true },
        { field: 'branch', header: 'BRANCH', sortable: true },
        { field: 'amount', header: 'AMOUNT', sortable: true },
        { field: 'dueDays', header: 'DUE SINCE DAYS', sortable: true },
        { field: 'status', header: 'STATUS' },
        { field: 'assignedTo', header: 'ASSIGNED OFFICER' },
        { field: 'actions', header: 'ACTIONS' },
      ]);
    }
  }

  exportPendingCasesCsv(): void {
    if (typeof window === 'undefined') return;
    const rows = this.tableData();
    const header = ['Case ID', 'Borrower Name', 'Branch', 'Amount', 'Due Days', 'Status', 'Assigned Officer'];
    const lines = [
      header.join(','),
      ...rows.map((r) =>
        [r.caseId, r.borrowerName, r.branch, r.amount, r.dueDays, r.status, r.assignedTo || 'Unassigned']
          .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
          .join(','),
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'recovery-cases-report.csv';
    link.click();
    URL.revokeObjectURL(url);
    this.toastService.success('Recovery report exported');
  }

  assignCase(row: CaseRecord): void {
    if (!row?.caseId) return;
    this.recoveryApi.selectedCaseCode.set(row.caseId);
    this.router.navigate(['/recovery-case-review', row.caseId]);
  }

  private applyTableFilter(statusFilter?: string): void {
    const filter = statusFilter ?? 'ALL';
    const q = this.searchTerm;
    const filtered = this.allTableData.filter((r) => {
      const matchesStatus = filter === 'ALL' || String(r.status).toLowerCase() === filter.toLowerCase();
      const matchesQuery =
        !q ||
        r.caseId.toLowerCase().includes(q) ||
        r.borrowerName.toLowerCase().includes(q) ||
        r.branch.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
    this.tableData.set(filtered.slice(0, this.pageSize));
  }
}
