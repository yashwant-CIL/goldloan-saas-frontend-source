import { CommonModule } from '@angular/common';
import { Component, ViewChild, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject, catchError, of } from 'rxjs';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import {
  DropdownComponent,
  DropdownOption,
} from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { InputboxComponent } from '../../../../shared/components/atomic/inputbox/inputbox.component';
import { TableColumn } from '../../../../shared/components/common-interfaces/table-config';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { CiTableComponent } from '../../../../shared/components/molecules/ci-table/ci-table.component';
import { NewAppModalComponent } from '../../../../shared/components/organisms/new-app-modal/new-app-modal.component';
import { Customer, CustomerDashboardSummary, CustomerService } from '../../../../shared/services/customer.service';
import { IMAGES } from '../../../../utils/images.constants';
import { CustomerOnboardingFormStateService } from '../customer-onboarding-form-state-service';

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

interface Application {
  id: string;
  appId: string;
  customerName: string;
  customerImg: string;
  customerPhone: string;
  submissionDate: string;
  status: string;
  assignedStaff: string;
  assignedRole: string;
  loanAmount: string;
  priority: string;
  actions: string[];
}

@Component({
  standalone: true,
  imports: [
    CommonModule,
    CardComponent,
    CiTableComponent,
    DropdownComponent,
    InputboxComponent,
    ButtonComponent,
    NewAppModalComponent,
  ],
  selector: 'app-customer-onboarding-dashboard',
  templateUrl: './customer-onboarding-dashboard.component.html',
  styleUrl: './customer-onboarding-dashboard.component.css',
})
export class CustomerOnboardingDashboardComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute, { optional: true });
  private customerState = inject(CustomerOnboardingFormStateService);
  private customerService = inject(CustomerService);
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

  statsCards$ = new BehaviorSubject<StatCard[]>(this.buildStatCards({ total: 0, pendingReview: 0, inReview: 0, approved: 0, rejected: 0 }));
  recentApplications$ = new BehaviorSubject<Application[]>([]);

  tableColumns: TableColumn<Application>[] = [
    { key: 'appId', label: 'APPLICATION ID', sortable: true, template: 'appIdTpl' },
    { key: 'customerName', label: 'CUSTOMER NAME', sortable: true, template: 'customerTpl' },
    { key: 'submissionDate', label: 'SUBMISSION DATE', sortable: true, template: 'dateTpl' },
    { key: 'status', label: 'STATUS', sortable: true, template: 'statusTpl' },
    { key: 'assignedStaff', label: 'ASSIGNED STAFF', sortable: true, template: 'staffTpl' },
    { key: 'loanAmount', label: 'LOAN AMOUNT', sortable: true, template: 'amountTpl' },
    { key: 'priority', label: 'PRIORITY', sortable: true, template: 'priorityTpl' },
    { key: 'actions', label: 'ACTIONS', sortable: false, template: 'actionsTpl' },
  ];

  statusOptions: DropdownOption[] = [
    { label: 'All Statuses', value: 'all' },
    { label: 'Pending Review', value: 'PENDING_REVIEW' },
    { label: 'In Review', value: 'IN_REVIEW' },
    { label: 'Approved', value: 'APPROVED' },
    { label: 'Rejected', value: 'REJECTED' },
  ];

  staffOptions: DropdownOption[] = [
    { label: 'All Staff', value: 'all' },
  ];

  customerTypeOptions: DropdownOption[] = [
    { label: 'All Types', value: 'all' },
    { label: 'Existing', value: 'Existing' },
    { label: 'New', value: 'New' },
  ];

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(status?: string, search?: string): void {
    this.customerService
      .listCustomers({ status, search })
      .pipe(catchError(() => of({ customers: [], summary: { total: 0, pendingReview: 0, inReview: 0, approved: 0, rejected: 0 } })))
      .subscribe((res) => {
        this.statsCards$.next(this.buildStatCards(res.summary));
        this.recentApplications$.next((res.customers || []).map((c) => this.mapCustomerToRow(c)));
      });
  }

  private buildStatCards(summary: CustomerDashboardSummary): StatCard[] {
    const total = Math.max(summary.total || 0, 1);
    return [
      {
        title: 'Pending Review',
        count: summary.pendingReview || 0,
        subtext: 'Awaiting verification',
        trend: '',
        icon: 'assets/SVG/clock-pending.svg',
        iconBg: 'bg-yellow-100',
        iconColor: 'text-yellow-600',
        progress: Math.round(((summary.pendingReview || 0) * 100) / total),
        progressColor: 'bg-yellow-500',
      },
      {
        title: 'In Review',
        count: summary.inReview || 0,
        subtext: 'Under assessment',
        trend: '',
        icon: 'assets/SVG/searchBlue.svg',
        iconBg: 'bg-blue-100',
        iconColor: 'text-blue-600',
        progress: Math.round(((summary.inReview || 0) * 100) / total),
        progressColor: 'bg-blue-500',
      },
      {
        title: 'Approved',
        count: summary.approved || 0,
        subtext: 'Ready for disbursement',
        trend: '',
        icon: 'assets/SVG/right-round-tick.svg',
        iconBg: 'bg-green-100',
        iconColor: 'text-green-600',
        progress: Math.round(((summary.approved || 0) * 100) / total),
        progressColor: 'bg-green-500',
      },
      {
        title: 'Rejected',
        count: summary.rejected || 0,
        subtext: 'Did not meet criteria',
        trend: '',
        icon: 'assets/SVG/rejectRed.svg',
        iconBg: 'bg-red-100',
        iconColor: 'text-red-600',
        progress: Math.round(((summary.rejected || 0) * 100) / total),
        progressColor: 'bg-red-500',
      },
    ];
  }

  private mapCustomerToRow(c: Customer): Application {
    const statusLabel =
      c['kycStatus'] === 'APPROVED'
        ? 'Approved'
        : c['kycStatus'] === 'IN_REVIEW'
          ? 'In Review'
          : c['kycStatus'] === 'REJECTED'
            ? 'Rejected'
            : 'Pending Review';
    const rawAmount = Number(c['requestedAmount'] ?? c['loanRequestDetails']?.requestedAmount ?? 0);
    const createdAt = c['createdAt'] ? new Date(String(c['createdAt'])).toLocaleDateString('en-IN') : '-';
    return {
      id: String(c.id || c.customerId),
      appId: String(c.customerId || c.id),
      customerName: String(c['name'] || 'Customer'),
      customerImg: '',
      customerPhone: String(c['contactInformation']?.mobileNumber || '-'),
      submissionDate: createdAt,
      status: statusLabel,
      assignedStaff: String(c['assignedStaffName'] || 'Branch Maker'),
      assignedRole: String(c['assignedStaffRole'] || 'Maker'),
      loanAmount: rawAmount > 0 ? `₹${rawAmount.toLocaleString('en-IN')}` : '₹0',
      priority: String(c['priority'] || 'Medium'),
      actions: ['view', 'edit', 'download'],
    };
  }

  navigateToonBoardCustomer() {
    if (this.route?.parent) {
      this.router.navigate(['customer-onboarding-form'], {
        relativeTo: this.route.parent,
      });
    } else {
      this.router.navigate(['/maker/customer-onboarding-form']);
    }
  }

  openNewAppModal() {
    this.newAppModal.open();
  }

  goToReview(id: string | number) {
    if (!id) return;
    this.customerState.setContext({
      id: String(id),
      mode: 'view',
      applicationType: 'customer-onboarding',
    });
    this.router.navigate(['/maker/customer-onboarding-form']);
  }

  editCustomer(id: string | number) {
    if (!id) return;
    this.customerState.setContext({
      id: String(id),
      mode: 'edit',
      applicationType: 'customer-onboarding',
    });
    this.router.navigate(['/maker/customer-onboarding-form']);
  }

  downloadCustomer(row: Application) {
    const csv = `Customer ID,Name,Phone,Submission Date,Status,Amount,Priority\n"${row.appId}","${row.customerName}","${row.customerPhone}","${row.submissionDate}","${row.status}","${row.loanAmount}","${row.priority}"`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `customer-${row.appId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  clearFilters() {
    this.loadDashboard();
  }
}
