import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject, catchError, of } from 'rxjs';
import {
  DropdownComponent,
  DropdownOption,
} from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { TableColumn } from '../../../../shared/components/common-interfaces/table-config';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { CiTableComponent } from '../../../../shared/components/molecules/ci-table/ci-table.component';
import {
  PieChartComponent,
  PieChartData,
} from '../../../../shared/components/molecules/pie-chart/pie-chart.component';
import {
  BarChartSeries,
  VerticalBarChartComponent,
} from '../../../../shared/components/molecules/vertical-bar-chart/vertical-bar-chart.component';
import { NewAppModalComponent } from '../../../../shared/components/organisms/new-app-modal/new-app-modal.component';
import { ApplicationStateService } from '../../../../shared/services/application-state.service';
import { IMAGES } from '../../../../utils/images.constants';
import { CheckerApiService } from '../../services/checker-api.service';

interface StatCard {
  title: string;
  count: number;
  subtext: string;
  trend: string;
  icon: string;
  iconBg: string;
  iconColor: string;
  progress: number;
  progressColor: string;
}

export interface Activity {
  id: number | string;
  applicationId: string;
  customer: string;
  loanAmount: number;
  actionBy: string;
  description: string;
  time: string;
  status: 'approved' | 'returned' | 'rejected' | 'priority';
}

export interface Application {
  appId: string;
  customerName: string;
  customerPhone: string;
  customerImg?: string;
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
  priority: 'High' | 'Medium' | 'Low';
  actions?: unknown;
}

@Component({
  selector: 'app-checker-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    CiTableComponent,
    CardComponent,
    VerticalBarChartComponent,
    PieChartComponent,
    DropdownComponent,
  ],
  templateUrl: './checker-dashboard.component.html',
  styleUrl: './checker-dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckerDashboardComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute, { optional: true });
  private checkerApi = inject(CheckerApiService);
  private appStateService = inject(ApplicationStateService);
  img = IMAGES;

  @ViewChild('newAppModal', { static: true }) newAppModal!: NewAppModalComponent;

  icons = {
    view: 'assets/SVG/eye.svg',
    edit: 'assets/SVG/edit-pencile.svg',
    download: 'assets/SVG/file.svg',
    search: 'assets/SVG/Vector (30).svg',
    newApp: 'assets/SVG/plus.svg',
    export: 'assets/SVG/sign-small.svg',
    filter: 'assets/SVG/Vector (26).svg',
    calendar: 'assets/SVG/Vector (27).svg',
  };

  statsCards$ = new BehaviorSubject<StatCard[]>([
    { title: 'Pending Review', count: 0, subtext: 'Awaiting checker action', trend: '', icon: 'assets/SVG/clock-pending.svg', iconBg: 'bg-yellow-100', iconColor: 'text-yellow-600', progress: 0, progressColor: 'bg-yellow-500' },
    { title: 'KYC Pending', count: 0, subtext: 'In verification', trend: '', icon: 'assets/SVG/searchBlue.svg', iconBg: 'bg-blue-100', iconColor: 'text-blue-600', progress: 0, progressColor: 'bg-blue-500' },
    { title: 'Approved', count: 0, subtext: 'Sanctioned loans', trend: '', icon: 'assets/SVG/right-round-tick.svg', iconBg: 'bg-green-100', iconColor: 'text-green-600', progress: 0, progressColor: 'bg-green-500' },
    { title: 'Disbursed', count: 0, subtext: 'Completed', trend: '', icon: 'assets/SVG/clock-pending.svg', iconBg: 'bg-yellow-100', iconColor: 'text-yellow-600', progress: 0, progressColor: 'bg-yellow-500' },
    { title: 'Rejected', count: 0, subtext: 'Declined cases', trend: '', icon: 'assets/SVG/rejectRed.svg', iconBg: 'bg-red-100', iconColor: 'text-red-600', progress: 0, progressColor: 'bg-red-500' },
  ]);

  tableColumns: TableColumn<Application>[] = [
    { key: 'appId', label: 'APPLICATION ID', sortable: true, template: 'appIdTpl' },
    { key: 'customerName', label: 'CUSTOMER NAME', sortable: true, template: 'customerTpl' },
    { key: 'status', label: 'STATUS', sortable: true, template: 'statusTpl' },
    { key: 'goldWeight', label: 'GOLD DETAILS', sortable: false, template: 'goldTpl' },
    { key: 'assignedStaff', label: 'ASSIGNED STAFF', sortable: true, template: 'staffTpl' },
    { key: 'loanAmount', label: 'LOAN AMOUNT', sortable: true, template: 'amountTpl' },
    { key: 'lastUpdated', label: 'LAST UPDATED', sortable: true, template: 'updatedTpl' },
    { key: 'actions', label: 'ACTIONS', sortable: false, template: 'actionsTpl' },
  ];

  recentApplications$ = new BehaviorSubject<Application[]>([]);

  statusOptions: DropdownOption[] = [
    { label: 'All Statuses', value: 'all' },
    { label: 'Pending Review', value: 'pending' },
    { label: 'In Review', value: 'review' },
    { label: 'Approved', value: 'approved' },
    { label: 'Rejected', value: 'rejected' },
  ];

  staffOptions: DropdownOption[] = [{ label: 'All Staff', value: 'all' }];
  customerTypeOptions: DropdownOption[] = [
    { label: 'All Types', value: 'all' },
    { label: 'Existing', value: 'existing' },
    { label: 'New', value: 'new' },
  ];

  activities = signal<Activity[]>([]);
  branches = signal<{ id: number; name: string; applications: number; status: string }[]>([]);
  followups = signal([
    { id: 1, title: 'Total Reviews', value: 0, progress: 100, status: 'success' },
    { id: 2, title: 'Pending Queue', value: 0, progress: 50, status: 'info' },
    { id: 3, title: 'Approved Loans', value: 0, progress: 50, status: 'purple' },
    { id: 4, title: 'Rejection Rate', value: 0, progress: 10, status: 'warning' },
  ]);

  categories = signal<string[]>(['Oct', 'Nov', 'Dec']);
  series = signal<BarChartSeries[]>([
    { name: 'Reviewed', color: '#4CAF50', data: [0, 0, 0] },
    { name: 'Approved', color: '#2196F3', data: [0, 0, 0] },
    { name: 'Rejected', color: '#F44336', data: [0, 0, 0] },
    { name: 'Returned', color: '#FFC107', data: [0, 0, 0] },
  ]);

  reviewStatusData = signal<PieChartData[]>([
    { label: 'Reviewed', value: 1, color: '#4CAF50' },
    { label: 'Approved', value: 0, color: '#2196F3' },
    { label: 'Rejected', value: 0, color: '#F44336' },
    { label: 'Returned', value: 0, color: '#FFC107' },
  ]);

  ngOnInit(): void {
    this.checkerApi
      .getDashboard()
      .pipe(catchError(() => of({})))
      .subscribe((res) => {
        const s = res?.summary ?? {};
        const total = Math.max(Number(s.total || 0), 1);
        const pending = Number(s.pendingReview || 0);
        const inReview = Number(s.inReview || 0);
        const approved = Number(s.approved || 0);
        const rejected = Number(s.rejected || 0);

        this.statsCards$.next([
          { title: 'Pending Review', count: pending, subtext: 'Awaiting checker action', trend: '', icon: 'assets/SVG/clock-pending.svg', iconBg: 'bg-yellow-100', iconColor: 'text-yellow-600', progress: Math.round((pending * 100) / total), progressColor: 'bg-yellow-500' },
          { title: 'KYC Pending', count: inReview, subtext: 'In verification', trend: '', icon: 'assets/SVG/searchBlue.svg', iconBg: 'bg-blue-100', iconColor: 'text-blue-600', progress: Math.round((inReview * 100) / total), progressColor: 'bg-blue-500' },
          { title: 'Approved', count: approved, subtext: 'Sanctioned loans', trend: '', icon: 'assets/SVG/right-round-tick.svg', iconBg: 'bg-green-100', iconColor: 'text-green-600', progress: Math.round((approved * 100) / total), progressColor: 'bg-green-500' },
          { title: 'Disbursed', count: approved, subtext: 'Ready / Completed', trend: '', icon: 'assets/SVG/clock-pending.svg', iconBg: 'bg-yellow-100', iconColor: 'text-yellow-600', progress: Math.round((approved * 100) / total), progressColor: 'bg-yellow-500' },
          { title: 'Rejected', count: rejected, subtext: 'Declined cases', trend: '', icon: 'assets/SVG/rejectRed.svg', iconBg: 'bg-red-100', iconColor: 'text-red-600', progress: Math.round((rejected * 100) / total), progressColor: 'bg-red-500' },
        ]);

        const apps = Array.isArray(res?.applications) ? res.applications : [];
        this.recentApplications$.next(
          apps.map((a: any) => ({
            ...a,
            status: a.displayStatus || a.status || 'Pending Review',
          })),
        );

        if (Array.isArray(res?.activities)) {
          this.activities.set(res.activities);
        }
        if (Array.isArray(res?.branches)) {
          this.branches.set(res.branches);
        }
        this.followups.set([
          { id: 1, title: 'Total Applications', value: s.total || 0, progress: 100, status: 'success' },
          { id: 2, title: 'Pending Queue', value: pending + inReview, progress: Math.round(((pending + inReview) * 100) / total), status: 'info' },
          { id: 3, title: 'Approved Loans', value: approved, progress: Math.round((approved * 100) / total), status: 'purple' },
          { id: 4, title: 'High Value (>=₹5L)', value: s.highValue || 0, progress: Math.round(((s.highValue || 0) * 100) / total), status: 'warning' },
        ]);
        this.series.set([
          { name: 'Reviewed', color: '#4CAF50', data: [0, 0, pending + approved] },
          { name: 'Approved', color: '#2196F3', data: [0, 0, approved] },
          { name: 'Rejected', color: '#F44336', data: [0, 0, rejected] },
          { name: 'Returned', color: '#FFC107', data: [0, 0, inReview] },
        ]);
        this.reviewStatusData.set([
          { label: 'Reviewed', value: pending, color: '#4CAF50' },
          { label: 'Approved', value: approved, color: '#2196F3' },
          { label: 'Rejected', value: rejected, color: '#F44336' },
          { label: 'Returned', value: inReview, color: '#FFC107' },
        ]);
      });
  }

  navigateToonBoardCustomer() {
    this.router.navigate(['/maker/kyc-detail-form']);
  }

  openNewAppModal() {
    this.newAppModal?.open();
  }

  goToReview(id: string) {
    if (!id) return;
    this.appStateService.setCurrentApplicationId(id);
    this.router.navigate(['/checker-application-management']);
  }

  goToVerification(id: string) {
    if (!id) return;
    this.appStateService.setCurrentApplicationId(id);
    this.router.navigate(['/checker-application-management/verification']);
  }

  goToApprovalsQueue() {
    this.router.navigate(['/application-management-dashboard']);
  }

  downloadApplicationSummary(row: Application) {
    const csv = `Application ID,Customer Name,Status,Staff,Loan Amount,Last Updated\n"${row.appId}","${row.customerName}","${row.status}","${row.assignedStaff}","${row.loanAmount}","${row.lastUpdated}"`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `checker-${row.appId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
