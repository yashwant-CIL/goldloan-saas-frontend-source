import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import {
  DropdownOption,
  DropdownComponent,
} from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { TableColumn } from '../../../../shared/components/common-interfaces/table-config';
import {
  CardConfig,
  CardData,
  CardType,
  CardViewModel,
  ChangeType,
} from '../../components/collection-recovery-dashboard/collection-recovery-dashboard-interface';
import { Application } from '../../components/escalated-recovery-cases/escalated-recovery-cases.component';
import { BehaviorSubject, Observable } from 'rxjs';
import { RecoveryApiService } from '../../services/recovery-api.service';

import { IMAGES } from '../../../../utils/images.constants';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import { InputboxComponent } from '../../../../shared/components/atomic/inputbox/inputbox.component';
import { CiTableComponent } from '../../../../shared/components/molecules/ci-table/ci-table.component';
import { DateinputComponent } from '../../../../shared/components/atomic/dateinput/dateinput.component';
import { Router } from '@angular/router';
import {
  RecoveryCardConfig,
  RecSummuryCardComponent,
} from '../rec-summury-card/rec-summury-card.component';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
export interface LoanCase {
  id: string;

  loanId: string;

  borrower: string;
  borrowerInitials: string;

  contact: string;

  loanAmount: string;

  pendingAmount: string;
  pendingType: 'high' | 'medium' | 'low' | 'closed';

  dpd: number;

  lastFollowUp: string;

  nextDue: string;

  status: 'Overdue' | 'Active' | 'Escalated' | 'Partially Paid' | 'Closed';

  priority: 'High' | 'Medium' | 'Low' | '-';
  select?: boolean;
  actions?: unknown;
}

@Component({
  selector: 'app-recovery-cases',
  imports: [
    CommonModule,
    DropdownComponent,
    CardComponent,
    ButtonComponent,
    InputboxComponent,
    CiTableComponent,
    DateinputComponent,
    RecSummuryCardComponent,
    IconComponent,
  ],
  templateUrl: './recovery-cases.component.html',
  styleUrl: './recovery-cases.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecoveryCasesComponent implements OnInit {
  totalApplications = 0;
  selectedCount = 0;
  selectAll = false;

  private router = inject(Router);
  private recoveryApi = inject(RecoveryApiService);
  img = IMAGES;
  // customerOnboard:any

  // cardData: CardData = {
  //   totalCases: 1482,
  //   totalCasesChange: 12,

  //   overdueCases: 130,
  //   overdueCasesChange: -5,

  //   outstanding: 9,
  //   outstandingChange: -8,

  //   recoveryRate: 76,
  //   recoveryRateChange: 3,

  //   activeOfficers: 24,
  //   activeOfficersChange: 0,

  //   escalatedCases: 127,
  //   escalatedCasesChange: 15,
  // };

  //  Config (NO business data here)
  // parent component example

  protected readonly cards: RecoveryCardConfig[] = [
    {
      id: '1',

      title: 'Un-Attempted Cases',
      value: 12,
      subtitle: 'No updates in last 7 days',

      variant: 'warning',

      // LEFT ICON (near heading)
      titleIcon: this.img.ERROR,
      titleIconColor: '#D97706',
      // titleIconBgColor: '#FEF3C7',

      // RIGHT ICON
      icon: this.img.FILL_CLOCK,
      iconColor: '#D97706',
      iconBgColor: '#FEF3C7',

      // optional custom classes
      customCardClass: 'hover:scale-[1.01]',
      titleClass: '',
      valueClass: 'text-yellow-700',
      subtitleClass: '',
      iconWrapperClass: '',
    },

    {
      id: '2',

      title: 'Upcoming Follow-Ups',
      value: 28,
      subtitle: 'Due within next 3 days',

      variant: 'primary',

      // LEFT ICON (near heading)
      titleIcon: this.img.CALENDER_TICK_FILL,
      titleIconColor: '#2563EB',
      // titleIconBgColor: '#DBEAFE',

      // RIGHT ICON
      icon: this.img.LANDLINE_FILL_WHITE,
      iconColor: '#2563EB',
      iconBgColor: '#DBEAFE',

      // optional custom classes
      customCardClass: '',
      titleClass: '',
      valueClass: 'text-blue-700',
      subtitleClass: '',
      iconWrapperClass: '',
    },

    {
      id: '3',

      title: 'Escalation Eligible',
      value: 5,
      subtitle: 'Reaching threshold soon',

      variant: 'rejected',

      // LEFT ICON (near heading)
      titleIcon: this.img.ORANGE_TRADE_ARROW,
      titleIconColor: '#DC2626',
      // titleIconBgColor: '#FEE2E2',

      // RIGHT ICON
      icon: this.img.FILL_TRIANGLE_INFO,
      iconColor: '#DC2626',
      iconBgColor: '#FEE2E2',

      // optional custom classes
      customCardClass: '',
      titleClass: '',
      valueClass: 'text-red-700',
      subtitleClass: '',
      iconWrapperClass: '',
    },
  ];

  tableColumns: TableColumn<LoanCase>[] = [
    {
      key: 'select',
      label: 'SELECT',
      template: 'selectTpl',
    },

    {
      key: 'loanId',
      label: 'LOAN ID',
      sortable: true,
      template: 'loanIdTpl',
    },

    {
      key: 'borrower',
      label: 'BORROWER',
      sortable: true,
      template: 'borrowerTpl',
    },

    {
      key: 'contact',
      label: 'CONTACT',
      sortable: true,
      template: 'contactTpl',
    },

    {
      key: 'loanAmount',
      label: 'LOAN AMOUNT',
      sortable: true,
      template: 'loanAmountTpl',
    },

    {
      key: 'pendingAmount',
      label: 'PENDING',
      sortable: true,
      template: 'pendingTpl',
    },

    {
      key: 'dpd',
      label: 'DPD',
      sortable: true,
      template: 'dpdTpl',
    },

    {
      key: 'lastFollowUp',
      label: 'LAST FOLLOW-UP',
      sortable: true,
      template: 'lastFollowUpTpl',
    },

    {
      key: 'nextDue',
      label: 'NEXT DUE',
      sortable: true,
      template: 'nextDueTpl',
    },

    {
      key: 'status',
      label: 'STATUS',
      sortable: true,
      template: 'statusTpl',
    },

    {
      key: 'priority',
      label: 'PRIORITY',
      sortable: true,
      template: 'priorityTpl',
    },
    {
      key: 'actions',
      label: 'ACTIONS',
      sortable: false,
      template: 'actionsTpl',
    },
  ];

  private recentApplicationsSubject = new BehaviorSubject<LoanCase[]>([]);
  recentApplications$: Observable<LoanCase[]> = this.recentApplicationsSubject.asObservable();

  ngOnInit(): void {
    this.recoveryApi.listCases().subscribe({
      next: (res: any) => {
        const list = Array.isArray(res?.cases) ? res.cases : [];
        this.totalApplications = list.length;
        const mapped: LoanCase[] = list.map((c: any) => {
          const name = String(c.borrowerName || 'Customer');
          const initials = name
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((p: string) => p[0].toUpperCase())
            .join('');
          const rawStatus = String(c.status || 'Active');
          const status: LoanCase['status'] =
            rawStatus === 'Escalated' || rawStatus === 'Legal'
              ? 'Escalated'
              : rawStatus === 'Closed'
                ? 'Closed'
                : 'Overdue';
          const priority: LoanCase['priority'] =
            c.priority === 'Critical' || c.priority === 'High'
              ? 'High'
              : c.priority === 'Low'
                ? 'Low'
                : 'Medium';
          return {
            id: String(c.appId || c.id),
            loanId: String(c.loanNumber || c.appId || c.id),
            borrower: name,
            borrowerInitials: initials || 'NA',
            contact: String(c.borrowerPhone || '-'),
            loanAmount: String(c.overdueAmount || '₹0'),
            pendingAmount: String(c.overdueAmount || '₹0'),
            pendingType: priority === 'High' ? 'high' : priority === 'Low' ? 'low' : 'medium',
            dpd: Number(c.daysOverdue || 0),
            lastFollowUp: String(c.lastContact || '-'),
            nextDue: String(c.caseCreationDate || '-'),
            status,
            priority,
          };
        });
        this.recentApplicationsSubject.next(mapped);
      },
    });
  }
  statusOptions: DropdownOption[] = [
    { label: 'All Statuses', value: 'all' },
    { label: 'Pending Review', value: 'pending' },
    { label: 'In Review', value: 'review' },
    { label: 'Approved', value: 'approved' },
    { label: 'Rejected', value: 'rejected' },
  ];

  staffOptions: DropdownOption[] = [
    { label: 'All Staff', value: 'all' },
    { label: 'John Doe', value: 'john' },
    { label: 'Jane Smith', value: 'jane' },
    { label: 'Mike Chen', value: 'mike' },
    { label: 'Sarah Johnson', value: 'sarah' },
  ];

  customerTypeOptions: DropdownOption[] = [
    { label: 'All Types', value: 'all' },
    { label: 'Existing', value: 'existing' },
    { label: 'New', value: 'new' },
  ];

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
    this.router.navigate(['/officer-case-details']);
  }
}
