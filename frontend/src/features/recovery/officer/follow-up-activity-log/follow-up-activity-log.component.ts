import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import {
  CaseActivityLog,
  FollowUpHistory,
  NotificationAlert,
} from '../module/follow-up-activity-log.models';
import { CommonModule } from '@angular/common';
import {
  TableColumn,
  TableConfig,
} from '../../../../shared/components/common-interfaces/table-config';
import { BehaviorSubject, Observable } from 'rxjs';
import { Router } from '@angular/router';
import { RecoveryApiService } from '../../services/recovery-api.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { InputboxComponent } from '../../../../shared/components/atomic/inputbox/inputbox.component';
import { IMAGES } from '../../../../utils/images.constants';
import { CiTableComponent } from '../../../../shared/components/molecules/ci-table/ci-table.component';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { DropdownComponent } from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { DateinputComponent } from '../../../../shared/components/atomic/dateinput/dateinput.component';
import { UploadinputComponent } from '../../../../shared/components/atomic/uploadinput/uploadinput.component';
import { CheckboxComponent } from '../../../../shared/components/atomic/checkbox/checkbox.component';

@Component({
  selector: 'app-follow-up-activity-log',
  standalone: true,
  imports: [
    CommonModule,
    ButtonComponent,
    CardComponent,
    InputboxComponent,
    CiTableComponent,
    IconComponent,
    DropdownComponent,
    DateinputComponent,
    UploadinputComponent,
    CheckboxComponent,
  ],
  templateUrl: './follow-up-activity-log.component.html',
  styleUrl: './follow-up-activity-log.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FollowUpActivityLogComponent implements OnInit {
  private router = inject(Router);
  private recoveryApi = inject(RecoveryApiService);
  private toastService = inject(ToastService);
  readonly caseData = signal<CaseActivityLog | null>(null);
  readonly alerts = signal<NotificationAlert[]>([]);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  img = IMAGES;

  // --- TRANSFORMATION PROCESSORS (COMPUTED STREAMS) ---
  readonly formattedAmount = computed(() => {
    const rawVal = this.caseData()?.pendingAmount;
    if (rawVal === undefined || rawVal === null) return '—';

    // Performance optimized native currency string parser
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(rawVal);
  });

  ngOnInit(): void {
    this.fetchLogData();
    this.fetchAlertsData();
  }

  private fetchLogData(): void {
    this.loading.set(true);
    this.error.set(null);
    const code = this.recoveryApi.selectedCaseCode() || 'LATEST';

    this.recoveryApi.getCaseDetail(code).subscribe({
      next: (res: any) => {
        const c = res?.caseData;
        if (c) {
          const comms = Array.isArray(c.communications) ? c.communications : [];
          const pendingAmt =
            Number(c?.outstanding?.principal || 0) +
            Number(c?.outstanding?.interest || 0) +
            Number(c?.outstanding?.penalties || 0);
          this.caseData.set({
            caseId: c.loanDetails?.loanId || c.id || code,
            borrowerName: c.borrowerName || '-',
            status: c.status || 'Active',
            pendingAmount: pendingAmt,
            daysPastDue: parseInt(String(c.loanDetails?.overdueDays || '0'), 10) || 0,
            metrics: {
              totalCalls: comms.filter((x: any) => String(x.type).toLowerCase().includes('call')).length,
              fieldVisits: comms.filter((x: any) => String(x.type).toLowerCase().includes('visit')).length,
              promisesToPay: comms.filter((x: any) => String(x.details || x.status).toLowerCase().includes('promise')).length,
              emailsSent: comms.filter((x: any) => String(x.type).toLowerCase().includes('email')).length,
            },
          });
          this.recoveryApi.selectedCaseCode.set(c.id || code);
          this.fetchAlertsData(c);
        }
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Unable to load case activity log.');
        this.loading.set(false);
      },
    });

    this.recoveryApi.listFollowUps(code === 'LATEST' ? undefined : code).subscribe({
      next: (res: any) => {
        const list = Array.isArray(res?.followUps) ? res.followUps : [];
        const history: FollowUpHistory[] = list.map((f: any, idx: number) => ({
          id: idx + 1,
          date: f.scheduledAt ? String(f.scheduledAt).slice(0, 10) : '-',
          time: f.scheduledAt ? String(f.scheduledAt).slice(11, 16) : '-',
          type: (f.type || 'Call') as FollowUpHistory['type'],
          remarks: f.remarks || f.purpose || '-',
          outcome: f.outcome || f.status || 'Contacted',
          amount: Number(f.amount || 0),
          createdBy: f.officerName || 'Recovery Officer',
          designation: 'Officer',
          avatar: '',
          highlighted: String(f.outcome || '').toLowerCase().includes('partial'),
        }));
        this.followUpHistorySubject.next(history);
      },
    });
  }

  // --- COMPONENT EVENT BINDINGS ---
  goBack(): void {
    this.router.navigate(['/officer-rec-cases']);
  }

  onEscalate(): void {
    const id = this.recoveryApi.selectedCaseCode() || this.caseData()?.caseId || 'LATEST';
    this.recoveryApi.selectedCaseCode.set(id);
    this.router.navigate(['/officer-escalate-case']);
  }
  followUpTypes = [
    { label: 'Phone Call', value: 'PHONE_CALL' },
    { label: 'Field Visit', value: 'FIELD_VISIT' },
    { label: 'Email', value: 'EMAIL' },
    { label: 'SMS', value: 'SMS' },
    { label: 'WhatsApp', value: 'WHATSAPP' },
    { label: 'Reminder Notice', value: 'REMINDER_NOTICE' },
    { label: 'Demand Notice', value: 'DEMAND_NOTICE' },
    { label: 'Legal Notice', value: 'LEGAL_NOTICE' },
    { label: 'Settlement Discussion', value: 'SETTLEMENT_DISCUSSION' },
    { label: 'Payment Follow-Up', value: 'PAYMENT_FOLLOW_UP' },
    { label: 'Promise To Pay', value: 'PROMISE_TO_PAY' },
    { label: 'Skip Trace Activity', value: 'SKIP_TRACE' },
    { label: 'Escalation', value: 'ESCALATION' },
    { label: 'Other', value: 'OTHER' },
  ];

  followUpOutcomes = [
    { label: 'Promise to Pay', value: 'PROMISE_TO_PAY' },
    { label: 'Partially Paid', value: 'PARTIALLY_PAID' },
    { label: 'Paid', value: 'PAID' },
    { label: 'No Response', value: 'NO_RESPONSE' },
    { label: 'Wrong Number', value: 'WRONG_NUMBER' },
    { label: 'Contacted', value: 'CONTACTED' },
    { label: 'Settlement Requested', value: 'SETTLEMENT_REQUESTED' },
    { label: 'Legal Action Required', value: 'LEGAL_ACTION_REQUIRED' },
  ];

  tableColumns: TableColumn<FollowUpHistory>[] = [
    {
      key: 'date',
      label: 'DATE & TIME',
      template: 'dateTpl',
      headerClass: 'text-left',
    },
    {
      key: 'type',
      label: 'TYPE',
      template: 'typeTpl',
      headerClass: 'text-left',
    },
    {
      key: 'remarks',
      label: 'REMARKS',
      template: 'remarksTpl',
      headerClass: 'text-left',
    },
    {
      key: 'outcome',
      label: 'OUTCOME',
      template: 'outcomeTpl',
      headerClass: 'text-left',
    },
    {
      key: 'amount',
      label: 'AMOUNT',
      template: 'amountTpl',
      headerClass: 'text-left',
    },
    {
      key: 'createdBy',
      label: 'CREATED BY',
      template: 'createdByTpl',
      headerClass: 'text-left',
    },
    {
      key: 'actions',
      label: 'ACTIONS',
      template: 'actionsTpl',
      headerClass: 'text-left',
    },
  ];

  private followUpHistorySubject = new BehaviorSubject<FollowUpHistory[]>([]);
  followUpHistory$: Observable<FollowUpHistory[]> = this.followUpHistorySubject.asObservable();

  private fetchAlertsData(caseObj?: any): void {
    const dpd = parseInt(String(caseObj?.loanDetails?.overdueDays || '0'), 10) || 0;
    const builtAlerts: NotificationAlert[] = [];
    if (dpd > 0) {
      builtAlerts.push({
        id: 'alert-dpd',
        type: dpd >= 60 ? 'error' : 'warning',
        title: dpd >= 60 ? 'Escalation Threshold Reached' : 'Follow-up Due Today',
        description: `Case ${caseObj?.id || ''} is ${dpd} days past due for ${caseObj?.borrowerName || 'borrower'}.`,
        hasAction: true,
        actionText: 'Log Activity',
      });
    }
    this.alerts.set(builtAlerts);
  }

  /**
   * Clears an alert item reactively from local state or sends an action update.
   */
  dismissAlert(id: string): void {
    this.alerts.update((current) => current.filter((item) => item.id !== id));
    // For NgRx migration: this.store.dispatch(AlertActions.dismissAlert({ id }));
  }

  /**
   * Processes custom action triggers inside dynamic alerts.
   */
  handleAction(id: string): void {
    this.toastService.show({ title: `Opening follow-up logger (${id}).`, type: 'info' });
    this.router.navigate(['/officer-case-details']);
  }
  public followUpTableConfig: TableConfig<FollowUpHistory> = {
    stickyHeader: true,
    rowClass: (row: FollowUpHistory): string => {
      // Direct conditional match validation check
      const isPaid = row.outcome === 'Partially Paid';

      // Injecting soft accessible design canvas green layout tokens
      return isPaid ? 'bg-[#F0FDF4] hover:bg-emerald-100/70' : 'hover:bg-gray-50/50';
    },
  };
}
