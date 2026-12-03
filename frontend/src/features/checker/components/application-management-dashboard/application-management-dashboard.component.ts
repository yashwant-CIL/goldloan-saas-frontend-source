import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject, catchError, of } from 'rxjs';
import {
  DropdownComponent,
  DropdownOption,
} from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { InputboxComponent } from '../../../../shared/components/atomic/inputbox/inputbox.component';
import { TableColumn } from '../../../../shared/components/common-interfaces/table-config';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { CiTableComponent } from '../../../../shared/components/molecules/ci-table/ci-table.component';
import { DateinputComponent } from '../../../../shared/components/atomic/dateinput/dateinput.component';
import { ApplicationStateService } from '../../../../shared/services/application-state.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { IMAGES } from '../../../../utils/images.constants';
import { CheckerApiService } from '../../services/checker-api.service';

interface StatCard {
  type: string;
  status?: string;
  title: string;
  count: number;
  subtext: string;
}

interface Application {
  id: string;
  appId: string;
  customerName: string;
  customerImg?: string;
  customerPhone: string;
  submissionDate: string;
  status: string;
  assignedStaff: string;
  loanAmount: string;
  priority: string;
  select?: unknown;
  actions?: unknown;
}

@Component({
  selector: 'app-application-management-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    CardComponent,
    CiTableComponent,
    DropdownComponent,
    InputboxComponent,
    DateinputComponent,
    FormsModule,
  ],
  templateUrl: './application-management-dashboard.component.html',
  styleUrl: './application-management-dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApplicationManagementDashboardComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute, { optional: true });
  private checkerApi = inject(CheckerApiService);
  private appStateService = inject(ApplicationStateService);
  private toastService = inject(ToastService);
  img = IMAGES;

  selectAll = false;
  selectedCount = 0;
  totalApplications = 0;
  selectedRows = new Set<string>();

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
    { type: 'total', status: 'pending', title: 'Total Pending', count: 0, subtext: 'Awaiting decision' },
    { type: 'slaBreach', status: 'urgent', title: 'SLA Breach', count: 0, subtext: '> 24h pending' },
    { type: 'highValue', status: 'high', title: 'High Value', count: 0, subtext: '>₹5 Lakhs' },
    { type: 'myQueue', status: 'assigned', title: 'My Queue', count: 0, subtext: 'Assigned to checker' },
    { type: 'completionRate', status: 'good', title: 'Completion Rate', count: 0, subtext: 'Live %, overall' },
  ]);

  tableColumns: TableColumn<Application>[] = [
    { key: 'select', label: '', template: 'selectTpl' },
    { key: 'appId', label: 'APPLICATION ID', sortable: true, template: 'appIdTpl' },
    { key: 'customerName', label: 'CUSTOMER NAME', sortable: true, template: 'customerTpl' },
    { key: 'submissionDate', label: 'SUBMISSION DATE', sortable: true, template: 'dateTpl' },
    { key: 'status', label: 'STATUS', sortable: true, template: 'statusTpl' },
    { key: 'assignedStaff', label: 'ASSIGNED STAFF', sortable: true, template: 'staffTpl' },
    { key: 'loanAmount', label: 'LOAN AMOUNT', sortable: true, template: 'amountTpl' },
    { key: 'priority', label: 'PRIORITY', sortable: true, template: 'priorityTpl' },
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

  ngOnInit(): void {
    this.loadApplications();
  }

  loadApplications(): void {
    this.checkerApi
      .getDashboard()
      .pipe(catchError(() => of({})))
      .subscribe((res) => {
        const s = res?.summary ?? {};
        const total = Number(s.total || 0);
        const approved = Number(s.approved || 0);
        const rate = total > 0 ? Math.round((approved * 100) / total) : 0;

        this.statsCards$.next([
          { type: 'total', status: 'pending', title: 'Total Pending', count: Number(s.totalPending || 0), subtext: `${total} total applications` },
          { type: 'slaBreach', status: 'urgent', title: 'SLA Breach', count: Number(s.slaBreach || 0), subtext: 'Urgent attention' },
          { type: 'highValue', status: 'high', title: 'High Value', count: Number(s.highValue || 0), subtext: '>₹5 Lakhs' },
          { type: 'myQueue', status: 'assigned', title: 'My Queue', count: Number(s.pendingReview || 0) + Number(s.inReview || 0), subtext: 'Assigned to checker' },
          { type: 'completionRate', status: 'good', title: 'Completion Rate', count: rate, subtext: '% decided' },
        ]);

        const apps = (Array.isArray(res?.applications) ? res.applications : []).map((a: any) => ({
          id: a.id || a.appId,
          appId: a.appId,
          customerName: a.customerName,
          customerImg: '',
          customerPhone: a.customerPhone || '-',
          submissionDate: a.submissionDate,
          status: a.displayStatus || a.status || 'Pending Review',
          assignedStaff: a.assignedStaff || 'Maker',
          loanAmount: a.loanAmount || '₹0',
          priority: a.priority || 'Medium',
        }));
        this.totalApplications = apps.length;
        this.recentApplications$.next(apps);
      });
  }

  toggleRow(id: string) {
    if (this.selectedRows.has(id)) {
      this.selectedRows.delete(id);
    } else {
      this.selectedRows.add(id);
    }
  }

  toggleSelectAll() {
    this.selectedCount = this.selectAll ? this.totalApplications : 0;
  }

  goToReview(id: string) {
    if (!id) return;
    this.appStateService.setCurrentApplicationId(id);
    this.router.navigate(['/checker-application-management']);
  }

  assignSelectedToMe() {
    const first = Array.from(this.selectedRows)[0] || this.recentApplications$.value[0]?.appId;
    if (!first) {
      this.toastService.warning('No applications selected.');
      return;
    }
    this.checkerApi
      .updateVerification(first, { checkKind: 'CHECKLIST', title: 'Assigned to Checker', status: 'In Review', color: 'blue' })
      .subscribe({
        next: () => {
          this.toastService.success('Application Assigned', { description: `${first} claimed to your work tray.` });
          this.loadApplications();
        },
      });
  }

  markSelectedDocsPending() {
    const first = Array.from(this.selectedRows)[0] || this.recentApplications$.value[0]?.appId;
    if (!first) {
      this.toastService.warning('No applications selected.');
      return;
    }
    this.checkerApi
      .updateVerification(first, { checkKind: 'CHECKLIST', title: 'Documents Pending Verification', status: 'Pending', color: 'yellow' })
      .subscribe({
        next: () => {
          this.toastService.warning('Marked Docs Pending', { description: `Flagged ${first} for document clarification.` });
          this.loadApplications();
        },
      });
  }

  exportApplicationsCsv(formatLabel: string = 'csv') {
    const rows = this.recentApplications$.value;
    const header = 'Application ID,Customer Name,Phone,Submission Date,Status,Staff,Amount,Priority';
    const csv = [
      header,
      ...rows.map((r) =>
        `"${r.appId}","${r.customerName}","${r.customerPhone}","${r.submissionDate}","${r.status}","${r.assignedStaff}","${r.loanAmount}","${r.priority}"`,
      ),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `checker-queue-${formatLabel}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
