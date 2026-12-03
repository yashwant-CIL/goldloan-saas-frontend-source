import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import {
  DropdownOption,
  DropdownComponent,
} from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { TableColumn } from '../../../../shared/components/common-interfaces/table-config';
import { BehaviorSubject } from 'rxjs';
import { RecoveryApiService } from '../../services/recovery-api.service';
import { IMAGES } from '../../../../utils/images.constants';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CiTableComponent } from '../../../../shared/components/molecules/ci-table/ci-table.component';
import { ToastService } from '../../../../shared/services/toast.service';
import { InputboxComponent } from '../../../../shared/components/atomic/inputbox/inputbox.component';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { DateinputComponent } from '../../../../shared/components/atomic/dateinput/dateinput.component';
import {
  CardConfig,
  CardData,
  CardType,
  CardViewModel,
  ChangeType,
} from '../collection-recovery-dashboard/collection-recovery-dashboard-interface';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';

export interface Application extends Record<string, unknown> {
  id: string;
  appId: string;

  borrowerName: string;
  borrowerImg?: string;
  borrowerPhone: string;

  loanType: string;
  loanNumber: string;

  overdueAmount: string;
  daysOverdue: number;

  status: 'Assigned' | 'Unassigned' | 'In-Progress' | 'Legal' | 'Failed';

  officerAssigned: string;
  officerImg?: string;

  priority: 'High' | 'Medium' | 'Low' | 'Critical';

  submissionDate?: string;
  lastUpdated?: string;
  caseCreationDate?: string;
  actions?: unknown;
}
@Component({
  selector: 'app-all-recovery',
  imports: [
    CommonModule,
    FormsModule,
    CiTableComponent,
    InputboxComponent,
    DropdownComponent,
    CardComponent,
    DateinputComponent,
    ButtonComponent,
  ],
  templateUrl: './all-recovery.component.html',
  styleUrl: './all-recovery.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AllRecoveryComponent implements OnInit {
  totalApplications = 147;
  selectedCount = 3;
  selectAll = false;

  private router = inject(Router);
  private recoveryApi = inject(RecoveryApiService);
  private toastService = inject(ToastService);
  private allRows: Application[] = [];
  searchTerm = '';
  selectedStatus = 'all';
  selectedBucket = 'all';
  selectedBranch = 'all';
  selectedOfficer = 'all';
  img = IMAGES;
  // customerOnboard:any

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
    { key: 'totalCases', changeKey: 'totalCasesChange', label: 'Total Cases', type: 'number' },
    {
      key: 'overdueCases',
      changeKey: 'overdueCasesChange',
      label: 'Active Cases',
      type: 'number',
    },
    { key: 'outstanding', changeKey: 'outstandingChange', label: 'Pending Cases', type: 'number' },
    {
      key: 'recoveryRate',
      changeKey: 'recoveryRateChange',
      label: 'Recovered Cases',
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
      label: 'Auctioned Cases',
      type: 'number',
    },
    {
      key: 'legalForwarded',
      changeKey: 'legalForwardedChange',
      label: 'Avg. recovery Days',
      type: 'number',
    },
  ];

  cards: CardViewModel[] = [];

  private route = inject(ActivatedRoute, { optional: true });

  ngOnInit(): void {
    this.mapCards();
    this.loadCases();
  }

  loadCases(): void {
    const queuePath = this.route?.snapshot?.routeConfig?.path || 'all-cases';
    this.recoveryApi.listCases().subscribe((res) => {
      const raw = Array.isArray(res?.cases) ? res.cases : [];
      const list = raw.filter((c: any) => {
        const st = String(c.status || '').toLowerCase();
        if (queuePath === 'pending-cases') {
          return st === 'unassigned' || st === 'failed' || st.includes('pending');
        }
        if (queuePath === 'assigned-cases') {
          return st === 'assigned' || st === 'in-progress' || st.includes('follow');
        }
        if (queuePath === 'closed-cases') {
          return st === 'closed' || st === 'recovered';
        }
        return true;
      });
      this.allRows = list;
      this.applyFilters();
      if (res?.cards) {
        this.cardData = { ...this.cardData, ...res.cards, totalCases: raw.length };
        this.mapCards();
      }
    });
  }

  applyFilters(): void {
    const q = this.searchTerm.trim().toLowerCase();
    const filtered = this.allRows.filter((row) => {
      if (q) {
        const hay = `${row.appId} ${row.borrowerName} ${row.loanNumber} ${row.officerAssigned}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (this.selectedStatus && this.selectedStatus !== 'all') {
        const st = String(row.status || '').toLowerCase();
        if (!st.includes(this.selectedStatus.toLowerCase())) return false;
      }
      if (this.selectedBucket && this.selectedBucket !== 'all') {
        const days = Number(row.daysOverdue || 0);
        if (this.selectedBucket === '30' && days > 30) return false;
        if (this.selectedBucket === '60' && (days <= 30 || days > 90)) return false;
        if (this.selectedBucket === '90+' && days <= 90) return false;
      }
      if (this.selectedOfficer && this.selectedOfficer !== 'all') {
        if (!String(row.officerAssigned || '').toLowerCase().includes(this.selectedOfficer.toLowerCase())) {
          return false;
        }
      }
      return true;
    });
    this.recentApplications$.next(filtered);
    this.totalApplications = filtered.length;
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedStatus = 'all';
    this.selectedBucket = 'all';
    this.selectedBranch = 'all';
    this.selectedOfficer = 'all';
    this.applyFilters();
    this.toastService.info('Filters cleared');
  }

  onSearchChange(term: string): void {
    this.searchTerm = term || '';
    this.applyFilters();
  }

  refreshCases(): void {
    this.loadCases();
    this.toastService.success('Recovery cases refreshed');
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
    if (type === 'negative' || label === 'Pending cases') {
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
      key: 'select',
      label: '',
      template: 'selectTpl',
    },

    {
      key: 'appId',
      label: 'CASE ID',
      sortable: true,
      template: 'caseIdTpl',
    },

    {
      key: 'borrowerName',
      label: 'BORROWER NAME',
      sortable: true,
      template: 'borrowerTpl',
    },

    {
      key: 'loanType',
      label: 'LOAN DETAILS',
      sortable: true,
      template: 'loanTpl',
    },

    {
      key: 'overdueAmount',
      label: 'OVERDUE AMOUNT',
      sortable: true,
      template: 'amountTpl',
    },

    {
      key: 'daysOverdue',
      label: 'DAYS OVERDUE',
      sortable: true,
      template: 'daysTpl',
    },

    {
      key: 'status',
      label: 'STATUS',
      sortable: true,
      template: 'statusTpl',
    },

    {
      key: 'officerAssigned',
      label: 'OFFICER ASSIGNED',
      sortable: true,
      template: 'officerTpl',
    },

    {
      key: 'priority',
      label: 'PRIORITY',
      sortable: true,
      template: 'priorityTpl',
    },
    {
      key: 'caseCreationDate',
      label: 'CASE CREATION DATE',
      sortable: true,
      template: 'dateTpl',
    },

    {
      key: 'actions',
      label: 'ACTIONS',
      sortable: false,
      template: 'actionsTpl',
    },
  ];

  recentApplications$ = new BehaviorSubject<Application[]>([]);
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
    if (!id) {
      return;
    }
    this.router.navigate(['/recovery-case-review', id]);
  }
}
