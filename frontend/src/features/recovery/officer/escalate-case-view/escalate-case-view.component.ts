import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { IMAGES } from '../../../../utils/images.constants';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { Router } from '@angular/router';
import {
  CaseInformation,
  CaseState,
  CaseSummaryData,
  CaseSummaryState,
  EscalationConfig,
  EscalationPayload,
  PriorityOption,
  PriorityType,
} from '../module/escalate-case-view.model';
import { RecoveryApiService } from '../../services/recovery-api.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { CiFormatPipe } from '../../../../shared/pipes/ci-format-pipe';
import { CaseInfoComponent } from '../case-info/case-info.component';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  RadiobuttonComponent,
  RadioOption,
} from '../../../../shared/components/atomic/radiobutton/radiobutton.component';
import { DropdownComponent } from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { UploadinputComponent } from '../../../../shared/components/atomic/uploadinput/uploadinput.component';

@Component({
  selector: 'app-escalate-case-view',
  imports: [
    CardComponent,
    CiFormatPipe,
    CaseInfoComponent,
    IconComponent,
    ButtonComponent,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DropdownComponent,
    UploadinputComponent,
    RadiobuttonComponent,
  ],
  templateUrl: './escalate-case-view.component.html',
  styleUrl: './escalate-case-view.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EscalateCaseViewComponent implements OnInit {
  img = IMAGES;
  readonly isLoading = signal<boolean>(true);
  readonly errorMessage = signal<string | null>(null);
  escalationForm!: FormGroup;
  //    constructor(
  //   private readonly fb: FormBuilder,
  // ) {
  //   this.initForm();
  // }
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private recoveryApi = inject(RecoveryApiService);
  private toastService = inject(ToastService);

  selectedReason = 'CUSTOMER_NOT_REACHABLE';
  selectedNextAction = 'ESCALATE_CASE';
  escalationRemarks = '';

  caseInfostate = signal<CaseState>({ data: null, loading: true, error: null });
  readonly caseState = this.caseInfostate.asReadonly();

  fetchCaseDetails(caseId: string): void {
    this.caseInfostate.set({ data: null, loading: true, error: null });
    this.state.set({ data: null, loading: true, error: null });

    this.recoveryApi.getCaseDetail(caseId).subscribe({
      next: (res: any) => {
        const c = res?.caseData;
        if (c) {
          this.recoveryApi.selectedCaseCode.set(c.id || caseId);
          const principal = Number(c?.outstanding?.principal || 0);
          const interest = Number(c?.outstanding?.interest || 0);
          const penalties = Number(c?.outstanding?.penalties || 0);
          const totalOut = principal + interest + penalties;
          const dpd = parseInt(String(c?.loanDetails?.overdueDays || '0'), 10) || 0;
          const comms = Array.isArray(c.communications) ? c.communications : [];
          const info: CaseInformation = {
            caseId: c.loanDetails?.loanId || c.id || caseId,
            borrowerName: c.borrowerName || '-',
            borrowerProfileUrl: '',
            outstandingAmount: totalOut,
            currencyCode: 'INR',
            daysPastDue: dpd,
            lastFollowUpDate: comms[0]?.date || c.loanDetails?.dueDate || '-',
            caseStatus: c.status || 'Active',
            isActive: true,
          };
          this.caseInfostate.set({ data: info, loading: false, error: null });

          const paymentHist = Array.isArray(c.paymentHistory) ? c.paymentHistory : [];
          const failedPayments = paymentHist
            .filter((p: any) => p.status === 'Failed')
            .map((p: any) => ({
              date: String(p.date || '-'),
              amount: Number(String(p.amount || '0').replace(/[^0-9.]/g, '')) || 0,
            }));
          const lastSuccess = paymentHist.find((p: any) => p.status === 'Successful');
          const summary: CaseSummaryData = {
            totalFollowUps: comms.length,
            lastPaymentAmount: Number(String(lastSuccess?.amount || '0').replace(/[^0-9.]/g, '')) || 0,
            lastPaymentDaysAgo: dpd,
            missedPayments: failedPayments,
            lastContactedDaysAgo: comms.length > 0 ? 1 : dpd,
            lastContactedMethod: String(comms[0]?.type || 'phone call').toLowerCase(),
            contactOutcome: comms[0]?.details || c.remarks?.[0]?.note || '-',
            outstanding: { principal, interest, penalties },
          };
          this.state.set({ data: summary, loading: false, error: null });
        } else {
          this.caseInfostate.set({ data: null, loading: false, error: 'Case not found.' });
          this.state.set({ data: null, loading: false, error: 'Case not found.' });
        }
      },
      error: () => {
        this.caseInfostate.set({ data: null, loading: false, error: 'Unable to load case details.' });
        this.state.set({ data: null, loading: false, error: 'Unable to load case summary.' });
      },
    });
  }

  public state = signal<CaseSummaryState>({
    data: null,
    loading: true,
    error: null,
  });

  ngOnInit(): void {
    this.initForm();
    this.loadBackendConfiguration();
    const targetCaseId = this.recoveryApi.selectedCaseCode() || 'LATEST';
    this.fetchCaseDetails(targetCaseId);
  }

  public loadCaseSummary(): void {
    const targetCaseId = this.recoveryApi.selectedCaseCode() || 'LATEST';
    this.fetchCaseDetails(targetCaseId);
  }

  public handleViewHistory(): void {
    this.router.navigate(['/officer-follow-up-activity-log']);
  }

  public submitEscalation(isDraft: boolean): void {
    const targetCaseId = this.recoveryApi.selectedCaseCode() || this.caseInfostate().data?.caseId || 'LATEST';
    if (!isDraft && !this.escalationRemarks.trim()) {
      this.toastService.warning('Please enter detailed escalation remarks.');
      return;
    }
    this.recoveryApi
      .executeAction(targetCaseId, {
        action: isDraft ? 'ADD_REMARK' : 'ESCALATE',
        reason: this.selectedReason,
        nextAction: this.selectedNextAction,
        priority: this.escalationForm.get('priority')?.value || 'HIGH',
        note: this.escalationRemarks.trim() || `Escalated (${this.selectedReason})`,
      })
      .subscribe({
        next: () => {
          this.toastService.success(
            isDraft ? 'Escalation draft saved.' : 'Case escalated to Recovery Manager.',
          );
          if (!isDraft) {
            this.router.navigate(['/officer-my-Escalations']);
          }
        },
        error: () => this.toastService.error('Failed to submit escalation.'),
      });
  }

  public goBack(): void {
    this.router.navigate(['/officer-rec-cases']);
  }

  totalOutstanding = computed(() => {
    const data = this.state().data?.outstanding;
    if (!data) return 0;
    return data.principal + data.interest + data.penalties;
  });

  readonly priorityOptions: RadioOption[] = [
    { value: 'HIGH', label: 'High Priority' },
    { value: 'MEDIUM', label: 'Medium Priority' },
    { value: 'LOW', label: 'Low Priority' },
  ];

  initForm(): void {
    this.escalationForm = this.fb.group({
      priority: ['HIGH', [Validators.required]],
      timestamp: [new Date().toISOString(), [Validators.required]],
    });
  }

  private loadBackendConfiguration(): void {
    this.isLoading.set(true);
    this.escalationForm.patchValue({
      priority: 'HIGH' as PriorityType,
      timestamp: new Date().toISOString(),
    });
    this.isLoading.set(false);
  }

  public getFormPayload(): EscalationPayload | null {
    if (this.escalationForm.invalid) {
      this.errorMessage.set('Please clear validation restrictions before proceeding.');
      return null;
    }
    return this.escalationForm.value as EscalationPayload;
  }

  escalationReasonOptions = [
    {
      label: 'Customer Not Reachable',
      value: 'CUSTOMER_NOT_REACHABLE',
    },
    {
      label: 'Repeated Payment Default',
      value: 'REPEATED_PAYMENT_DEFAULT',
    },
    {
      label: 'Broken Promise to Pay',
      value: 'BROKEN_PROMISE_TO_PAY',
    },
    {
      label: 'Customer Refusing to Pay',
      value: 'CUSTOMER_REFUSING_TO_PAY',
    },
    {
      label: 'Dispute Raised by Customer',
      value: 'DISPUTE_RAISED',
    },
    {
      label: 'High Outstanding Amount',
      value: 'HIGH_OUTSTANDING_AMOUNT',
    },
    {
      label: 'Fraud Suspected',
      value: 'FRAUD_SUSPECTED',
    },
    {
      label: 'Legal Action Required',
      value: 'LEGAL_ACTION_REQUIRED',
    },
    {
      label: 'Address Not Traceable',
      value: 'ADDRESS_NOT_TRACEABLE',
    },
    {
      label: 'Customer Deceased',
      value: 'CUSTOMER_DECEASED',
    },
    {
      label: 'Asset Repossession Required',
      value: 'ASSET_REPOSSESSION_REQUIRED',
    },
    {
      label: 'Management Approval Required',
      value: 'MANAGEMENT_APPROVAL_REQUIRED',
    },
    {
      label: 'Settlement Approval Required',
      value: 'SETTLEMENT_APPROVAL_REQUIRED',
    },
    {
      label: 'Other',
      value: 'OTHER',
    },
  ];

  lastFollowUpLogOptions = [
    {
      label: '15 Jan 2024 | Call | Promise to Pay | John Mitchell',
      value: '1',
    },
    {
      label: '13 Jan 2024 | Visit | No Response | John Mitchell',
      value: '2',
    },
    {
      label: '10 Jan 2024 | Call | Partially Paid | John Mitchell',
      value: '3',
    },
    {
      label: '08 Jan 2024 | Email | Contacted | John Mitchell',
      value: '4',
    },
  ];

  suggestedNextActionOptions = [
    { label: 'Follow-Up Call', value: 'FOLLOW_UP_CALL' },
    { label: 'Field Visit', value: 'FIELD_VISIT' },
    { label: 'Send Reminder', value: 'SEND_REMINDER' },
    { label: 'Escalate Case', value: 'ESCALATE_CASE' },
    { label: 'Legal Action', value: 'LEGAL_ACTION' },
    { label: 'Settlement Discussion', value: 'SETTLEMENT_DISCUSSION' },
    { label: 'Monitor Account', value: 'MONITOR_ACCOUNT' },
    { label: 'Close Case', value: 'CLOSE_CASE' },
  ];
}
