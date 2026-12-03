import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { TableColumn } from '../../../../shared/components/common-interfaces/table-config';
import { IMAGES } from '../../../../utils/images.constants';
import {
  RecoveryCardConfig,
  RecSummuryCardComponent,
} from '../rec-summury-card/rec-summury-card.component';
import { Router } from '@angular/router';
import { RecoveryApiService } from '../../services/recovery-api.service';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import { InputboxComponent } from '../../../../shared/components/atomic/inputbox/inputbox.component';
import {
  DropdownComponent,
  DropdownOption,
} from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { CiTableComponent } from '../../../../shared/components/molecules/ci-table/ci-table.component';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import {
  PieChartComponent,
  PieChartData,
} from '../../../../shared/components/molecules/pie-chart/pie-chart.component';
export interface EscalatedCase {
  escalationId: string;
  caseLoanId: string;
  borrowerName: string;
  outstanding: string;
  dpd: number;
  reason: string;
  date: string;
  status: string;
  actions?: unknown;
}

@Component({
  selector: 'app-my-escalations',
  imports: [
    CommonModule,
    CardComponent,
    ButtonComponent,
    InputboxComponent,
    DropdownComponent,
    CiTableComponent,
    RecSummuryCardComponent,
    PieChartComponent,
  ],
  templateUrl: './my-escalations.component.html',
  styleUrl: './my-escalations.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyEscalationsComponent implements OnInit {
  totalApplications = 0;
  selectedCount = 0;
  selectAll = false;

  private router = inject(Router);
  private recoveryApi = inject(RecoveryApiService);
  img = IMAGES;

  cards: RecoveryCardConfig[] = [
    {
      id: 'pending-review',
      title: 'Pending Review',
      subtitle: 'Awaiting manager action',
      value: 24,

      icon: this.img.FILL_CLOCK,
      iconClass: 'w-4 h-4',
      iconWrapperClass: ' !bg-[#3B82F6] ',
      iconColor: '#FFFFFF',

      valuePosition: 'topright',
      iconPosition: 'topleft',
      variant: 'primary',
      customCardClass: `
      min-h-[120px]
      rounded-2xl
      px-5 py-4
    `,

      titleClass: `
      text-[#1E3A8A]
      text-[15px]
      font-semibold
    `,

      valueClass: `
      text-[#1D4ED8]
      text-[34px]
      leading-none
      font-bold
    `,

      subtitleClass: `
      text-[#2563EB]
      text-sm
      font-medium
    `,
    },

    {
      id: 'approved',
      title: 'Approved',
      subtitle: 'Manager reviewed',
      value: 156,

      variant: 'success',

      icon: this.img.Right_Round_Tick,
      iconClass: 'w-4 h-4',
      iconWrapperClass: '!bg-[#22C55E]',
      iconColor: '#FFFFFF',

      valuePosition: 'topright',
      iconPosition: 'topleft',

      customCardClass: `
      min-h-[120px]
      rounded-2xl
      px-5 py-4
    `,

      titleClass: `
      text-[#166534]
      text-[15px]
      font-semibold
    `,

      valueClass: `
      text-[#15803D]
      text-[34px]
      leading-none
      font-bold
    `,

      subtitleClass: `
      text-[#16A34A]
      text-sm
      font-medium
    `,
    },

    {
      id: 'returned',
      title: 'Returned',
      subtitle: 'Needs correction',
      value: 8,

      variant: 'rejected',

      icon: this.img.SINGLE_SIDE_REFRESH,
      iconClass: 'w-4 h-4',
      iconWrapperClass: ' !bg-[#EF4444] ',
      iconColor: '#FFFFFF',

      valuePosition: 'topright',
      iconPosition: 'topleft',

      customCardClass: `
      min-h-[120px]
      rounded-2xl
      px-5 py-4
    `,

      titleClass: `
      text-[#991B1B]
      text-[15px]
      font-semibold
    `,

      valueClass: `
      text-[#DC2626]
      text-[34px]
      leading-none
      font-bold
    `,

      subtitleClass: `
      text-[#EF4444]
      text-sm
      font-medium
    `,
    },

    {
      id: 'in-progress',
      title: 'In Progress',
      subtitle: 'Next phase processing',
      value: 12,

      variant: 'warning',

      icon: this.img.DOT_LOADER,
      iconClass: 'w-4 h-4',
      iconWrapperClass: ' !bg-[#F97316] ',
      iconColor: '#FFFFFF',

      valuePosition: 'topright',
      iconPosition: 'topleft',

      customCardClass: `
      min-h-[120px]
      rounded-2xl
      px-5 py-4
    `,

      titleClass: `
      text-[#9A3412]
      text-[15px]
      font-semibold
    `,

      valueClass: `
      text-[#C2410C]
      text-[34px]
      leading-none
      font-bold
    `,

      subtitleClass: `
      text-[#EA580C]
      text-sm
      font-medium
    `,
    },
  ];

  REVIEW_METRIC_CARDS: RecoveryCardConfig[] = [
    {
      id: 'avg-response-time',
      title: 'Avg Response Time',
      subtitle: 'Manager review duration',
      value: '4.2h',
      icon: this.img.FILL_CLOCK,
      iconClass: 'w-3.5 h-3.5',
      iconBgColor: 'bg-[#16A34A]',
      iconColor: '#3A9D6C',

      valuePosition: 'midcenter',
      iconPosition: 'topright',

      customCardClass: `
      min-h-[102px]
      rounded-2xl
      border border-gray-200
      bg-white
      px-5 py-4
      shadow-sm
    `,

      titleClass: `
      text-[#374151]
      text-[13px]
      font-semibold
    `,

      valueClass: `
      text-[#111827]
      text-[38px]
      leading-none
      font-bold
    `,

      subtitleClass: `
      text-[#6B7280]
      text-[12px]
      font-medium
    `,
    },

    {
      id: 'approval-rate',
      title: 'Approval Rate',
      subtitle: '156 of 200 approved',
      value: '78%',
      icon: this.img.PERCENTAGE,
      iconClass: 'w-3.5 h-3.5',
      iconColor: '#3A9D6C',
      valuePosition: 'midcenter',
      iconPosition: 'topright',
      customCardClass: `
      min-h-[102px]
      rounded-2xl
      border border-gray-200
      bg-white
      px-5 py-4
      shadow-sm
    `,

      titleClass: `
      text-[#374151]
      text-[13px]
      font-semibold
    `,

      valueClass: `
      text-[#111827]
      text-[38px]
      leading-none
      font-bold
    `,

      subtitleClass: `
      text-[#6B7280]
      text-[12px]
      font-medium
    `,
    },

    {
      id: 'overdue-reviews',
      title: 'Overdue Reviews',
      subtitle: 'Pending over 48 hours',
      value: 3,
      icon: this.img.FILL_TRIANGLE_INFO,
      iconClass: 'w-3.5 h-3.5',

      iconColor: '#EF4444',

      valuePosition: 'midcenter',
      iconPosition: 'topright',

      customCardClass: `
      min-h-[102px]
      rounded-2xl
      border border-gray-200
      bg-white
      px-5 py-4
      shadow-sm
    `,

      titleClass: `
      text-[#374151]
      text-[13px]
      font-semibold
    `,

      valueClass: `
      text-[#DC2626]
      text-[38px]
      leading-none
      font-bold
    `,

      subtitleClass: `
      text-[#6B7280]
      text-[12px]
      font-medium
    `,
    },

    {
      id: 'total-escalations',
      title: 'Total Escalations',
      subtitle: 'All time count',
      value: 200,
      icon: this.img.EXTERNAL_LINK,
      iconClass: 'w-3.5 h-3.5',

      iconColor: '#3A9D6C',

      valuePosition: 'midcenter',
      iconPosition: 'topright',

      customCardClass: `
      min-h-[102px]
      rounded-2xl
      border border-gray-200
      !bg-white
      px-5 py-4
      shadow-sm
    `,

      titleClass: `
      text-[#374151]
      text-[13px]
      font-semibold
    `,

      valueClass: `
      text-[#111827]
      text-[38px]
      leading-none
      font-bold
    `,

      subtitleClass: `
      text-[#6B7280]
      text-[12px]
      font-medium
    `,
    },
  ];

  // ngOnInit():void{
  //   this.cards
  //   this.REVIEW_METRIC_CARDS
  // }
  caseStatusDistributionData = signal<PieChartData[]>([
    {
      label: 'High Outstanding',
      value: 45,
      color: '#3A9D6C',
    },
    {
      label: 'Legal Action',
      value: 27,
      color: '#8DD3AD',
    },
    {
      label: 'Payment Default',
      value: 28,
      color: '#5BB889',
    },
  ]);

  tableColumns: TableColumn<EscalatedCase>[] = [
    {
      key: 'escalationId',
      label: 'ESCALATION ID',
      sortable: true,
      template: 'escalationIdTpl',
      headerClass: 'text-left',
    },

    {
      key: 'caseLoanId',
      label: 'CASE/LOAN ID',
      sortable: true,
      template: 'caseLoanIdTpl',
      headerClass: 'text-left',
    },

    {
      key: 'borrowerName',
      label: 'BORROWER NAME',
      sortable: true,
      template: 'borrowerNameTpl',
      headerClass: 'text-left',
    },

    {
      key: 'outstanding',
      label: 'OUTSTANDING',
      sortable: true,
      template: 'outstandingTpl',
      headerClass: 'text-left',
    },

    {
      key: 'dpd',
      label: 'DPD',
      sortable: true,
      template: 'dpdTpl',
      headerClass: 'text-left',
    },

    {
      key: 'reason',
      label: 'REASON',
      sortable: true,
      template: 'reasonTpl',
      headerClass: 'text-left',
    },

    {
      key: 'date',
      label: 'DATE',
      sortable: true,
      template: 'dateTpl',
      headerClass: 'text-left',
    },

    {
      key: 'status',
      label: 'STATUS',
      sortable: true,
      template: 'statusTpl',
      headerClass: 'text-left',
    },
    {
      key: 'actions',
      label: 'ACTIONS',
      template: 'actionsTpl',
      headerClass: 'text-left',
    },
  ];

  private recentApplicationsSubject = new BehaviorSubject<EscalatedCase[]>([]);
  recentApplications$: Observable<EscalatedCase[]> = this.recentApplicationsSubject.asObservable();

  ngOnInit(): void {
    this.recoveryApi.listCases({ escalatedOnly: true }).subscribe({
      next: (res: any) => {
        const list = Array.isArray(res?.cases) ? res.cases : [];
        this.totalApplications = list.length;
        const mapped: EscalatedCase[] = list.map((c: any) => ({
          escalationId: String(c.appId || c.id),
          caseLoanId: String(c.loanNumber || c.appId || c.id),
          borrowerName: String(c.borrowerName || '-'),
          outstanding: String(c.overdueAmount || '₹0'),
          dpd: Number(c.daysOverdue || 0),
          reason: String(c.escalationReason || 'Escalated Case'),
          date: String(c.caseCreationDate || '-'),
          status: String(c.status || 'Pending Review'),
        }));
        this.recentApplicationsSubject.next(mapped);
      },
    });
  }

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
    if (id) {
      this.recoveryApi.selectedCaseCode.set(id);
    }
    this.router.navigate(['/officer-escalate-case']);
  }

  statusOptions: DropdownOption[] = [
    { label: 'All Statuses', value: 'all' },
    { label: 'Pending Review', value: 'pending' },
    { label: 'In Review', value: 'review' },
    { label: 'Approved', value: 'approved' },
    { label: 'Rejected', value: 'rejected' },
  ];

  reasonOptions: DropdownOption[] = [
    { label: 'All Reasons', value: 'all' },
    { label: 'Incomplete Documents', value: 'incomplete_docs' },
    { label: 'Incorrect Information', value: 'incorrect_info' },
    { label: 'Duplicate Request', value: 'duplicate' },
    { label: 'Verification Pending', value: 'verification_pending' },
    { label: 'Customer Request', value: 'customer_request' },
    { label: 'Policy Violation', value: 'policy_violation' },
    { label: 'Technical Issue', value: 'technical_issue' },
    { label: 'Other', value: 'other' },
  ];
}
