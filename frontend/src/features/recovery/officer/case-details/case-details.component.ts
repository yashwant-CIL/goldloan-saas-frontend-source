import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
  OnInit,
  OnDestroy,
} from '@angular/core';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import {
  CasePriority,
  CaseStatus,
  DashboardData,
  EmiHistory,
  EscalationDetails,
  EscalationForm,
  FollowUpForm,
  FollowUpLog,
  LoanCase,
  LoanDetailDashboard,
  PaymentSummaryData,
  VerificationStatus,
} from '../module/case-details.module';
import {
  BehaviorSubject,
  Observable,
  Subscription,
  switchMap,
} from 'rxjs';
import { CaseDetails } from './case-details';
import { ToastService } from '../../../../shared/services/toast.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CiTableComponent } from '../../../../shared/components/molecules/ci-table/ci-table.component';
import { TableColumn } from '../../../../shared/components/common-interfaces/table-config';
import { IMAGES } from '../../../../utils/images.constants';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { HasPermissionDirective } from '../../../../shared/directives/has-permission.directive';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import { DropdownComponent } from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { DateinputComponent } from '../../../../shared/components/atomic/dateinput/dateinput.component';
import { InputboxComponent } from '../../../../shared/components/atomic/inputbox/inputbox.component';
import { AccessPermissionSetupComponent } from '../../../staff-management/access-permission-setup/access-permission-setup.component';
import { CiFormatPipe } from '../../../../shared/pipes/ci-format-pipe';

@Component({
  selector: 'app-case-details',
  imports: [
    CardComponent,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    CiTableComponent,
    IconComponent,
    ButtonComponent,
    DropdownComponent,
    DateinputComponent,
    InputboxComponent,
    CiFormatPipe,
  ],
  standalone: true,
  templateUrl: './case-details.component.html',
  styleUrl: './case-details.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CaseDetailsComponent implements OnInit, OnDestroy {
  private readonly caseService = inject(CaseDetails);
  img = IMAGES;
  private toastService = inject(ToastService);
  private router = inject(Router);
  public readonly cases$: Observable<LoanCase[]> = this.caseService.getLiveCases();
  private fb = inject(FormBuilder);

  scheduleVisitForm = this.fb.nonNullable.group({
    nextVisitDate: ['', Validators.required],
    nextVisitTime: ['00:00:00', Validators.required],
  });

  followUpForm = this.fb.nonNullable.group({
    activityType: ['', Validators.required],
    followUpDate: ['', Validators.required],
    priority: ['', Validators.required],
    notes: ['', [Validators.required, Validators.maxLength(500)]],
  });

  escalationForm = this.fb.nonNullable.group({
    escalationReason: ['', Validators.required],
    escalationNotes: ['', [Validators.required, Validators.maxLength(500)]],
  });

  // Strict structural design classes mapping
  public getPriorityClasses(priority: CasePriority): string {
    const base =
      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs md:text-sm font-medium ';
    switch (priority) {
      case 'High':
        return `${base} bg-red-100 text-red-700 `;
      case 'Medium':
        return `${base} bg-yellow-100 text-yellow-700 `;
      case 'Low':
        return `${base} bg-green-100 text-green-700 `;
    }
  }

  public getStatusClasses(status: CaseStatus): string {
    const base =
      'inline-flex items-center px-3 py-1 rounded-full text-xs md:text-sm font-semibold ';
    switch (status) {
      case 'In Progress':
        return `${base} bg-yellow-100 text-yellow-800`;
      case 'Pending':
        return `${base} bg-gray-100 text-gray-800`;
      case 'Completed':
        return `${base} bg-green-100 text-green-800`;
      case 'Escalated':
        return `${base} bg-red-100 text-red-800`;
    }
  }

  public readonly dashboardData$: Observable<LoanDetailDashboard> =
    this.caseService.getLiveDashboardDetails();

  // Explicit utility classes resolving dynamic KYC verification state status styles
  public getKycBadgeClasses(status: VerificationStatus): string {
    const base =
      'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold border ';
    switch (status) {
      case 'Verified':
        return `${base} bg-blue-50 text-emerald-700 border-emerald-200`;
      case 'Pending':
        return `${base} bg-amber-50 text-amber-600 border-amber-200`;
      case 'Failed':
        return `${base} bg-rose-50 text-rose-600 border-rose-200`;
    }
  }

  public dashboardData = signal<DashboardData | null>(null);
  public isLoading = signal<boolean>(true);
  public errorMessage = signal<string | null>(null);

  // Form State Bindings
  public nextVisitDate: string = '2024-02-23';
  public nextVisitTime: string = '10:00';

  ngOnInit(): void {
    this.fetchDashboardData();
    this.connectToRealTimeBackend();
  }

  public onExecuteAction(actionType: string): void {
    const caseId = this.dashboardData()?.caseId || 'LATEST';
    this.caseService
      .executeAction(caseId, {
        action: 'LOG_FOLLOWUP',
        type: actionType,
        purpose: `Quick action: ${actionType}`,
        outcome: 'Contacted',
        remarks: `Action triggered from Case Details: ${actionType}`,
      })
      .subscribe({
        next: () => {
          this.toastService.success(`${actionType} logged successfully.`);
          this.fetchDashboardData();
        },
        error: () => this.toastService.error(`Unable to log ${actionType}.`),
      });
  }

  // Schedule Action Handler
  // public onScheduleVisit(): void {
  //   const payload = {
  //     caseId: this.dashboardData()?.caseId,
  //     date: this.nextVisitDate,
  //     time: this.nextVisitTime,
  //   };
  //   console.log('Sending schedule payload to backend service:', payload);
  // }

  // Utility badge styles mapper
  public getTypeBadgeClasses(type: FollowUpLog['type']): string {
    const base = 'text-xs font-semibold px-2 py-0.5 rounded flex items-center gap-1 ';
    switch (type) {
      case 'Call':
        return base + 'text-green-700 ';
      case 'Visit':
        return base + 'text-blue-700 ';
      case 'Email':
        return base + 'text-purple-700 ';
      case 'SMS':
        return base + 'text-red-700 ';
      default:
        return base + 'text-gray-700 ';
    }
  }

  public accountData!: EscalationDetails;
  public isLoadingEsc: boolean = true;

  // UI Form States
  // public followUpPayload: FollowUpForm = {
  //   activityType: 'Phone Call',
  //   followUpDate: '',
  //   priority: 'High',
  //   notes: '',
  // };

  public escalationPayload: EscalationForm = {
    reason: 'No response from borrower',
    notes: '',
  };

  /**
   * Simulates real-time data fetching from a backend service API
   */
  private fetchDashboardData(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.caseService.getCaseDetailPayload().subscribe({
      next: (res: any) => {
        const c = res?.caseData;
        if (c) {
          const dpd = parseInt(String(c.loanDetails?.overdueDays || '0'), 10) || 0;
          const comms = Array.isArray(c.communications) ? c.communications : [];
          this.dashboardData.set({
            caseId: c.id || 'LATEST',
            alerts: {
              nextFollowUpDue: c.loanDetails?.dueDate || 'Today',
              isEscalationEligible: dpd >= 30,
              daysPastDue: dpd,
            },
            recentCommunications: comms.slice(0, 3).map((cm: any) => ({
              type: (String(cm.type).toLowerCase().includes('visit') ? 'Field Visit' : 'Call') as 'Call' | 'Field Visit',
              timeLabel: cm.status || '-',
              dateLabel: cm.date || '-',
            })),
            followUpTimeline: comms.map((cm: any, idx: number) => ({
              id: String(idx + 1),
              dateTime: cm.date || '-',
              type: (cm.type || 'Call') as FollowUpLog['type'],
              description: cm.details || '-',
              nextAction: cm.status || '-',
              updatedBy: cm.officer || 'Recovery Officer',
            })),
          });
          this.accountData = {
            lastFollowUpDate: comms[0]?.date ? new Date() : new Date(),
            lastFollowUpType: comms[0]?.type || 'Phone call',
            lastFollowUpTime: comms[0]?.date || '-',
            lastFollowUpNotes: comms[0]?.details || c.remarks?.[0]?.note || '-',
            nextFollowUpDate: new Date(),
            daysRemaining: dpd,
            alerts: [
              `DPD > ${dpd} days`,
              `Status: ${c.status || 'Active'}`,
            ],
            criteria: {
              dpdGreaterThan60Days: dpd > 60,
              dpd45To60Days: dpd >= 45 && dpd <= 60,
              multipleFailedContacts: comms.length >= 2,
              paymentCommitmentBroken: Array.isArray(c.paymentHistory)
                ? c.paymentHistory.some((p: any) => p.status === 'Failed')
                : false,
            },
            infoMessage:
              c.remarks?.[0]?.note ||
              'Monitor customer response closely and escalate if overdue threshold is crossed.',
          };
        }
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Failed to load case details.');
        this.isLoading.set(false);
      },
    });
  }

  public onUpdateFollowUpDate(): void {
    const caseId = this.dashboardData()?.caseId || 'LATEST';
    this.caseService
      .executeAction(caseId, {
        action: 'LOG_FOLLOWUP',
        type: 'Visit',
        purpose: 'Scheduled Visit Updated',
        scheduledAt: `${this.nextVisitDate} ${this.nextVisitTime}`,
        remarks: `Next visit updated to ${this.nextVisitDate} ${this.nextVisitTime}`,
      })
      .subscribe({
        next: () => {
          this.toastService.success('Follow-up date updated.');
          this.fetchDashboardData();
        },
        error: () => this.toastService.error('Failed to update follow-up date.'),
      });
  }

  readonly notesControl = this.followUpForm.controls.notes;

  public onSubmitFollowUp(): void {
    if (this.followUpForm.invalid) {
      this.followUpForm.markAllAsTouched();
      return;
    }

    const payload = this.followUpForm.getRawValue();
    const caseId = this.dashboardData()?.caseId || 'LATEST';
    this.caseService
      .executeAction(caseId, {
        action: 'LOG_FOLLOWUP',
        type: payload.activityType,
        scheduledAt: payload.followUpDate,
        priority: payload.priority,
        remarks: payload.notes,
        outcome: 'Contacted',
      })
      .subscribe({
        next: () => {
          this.toastService.success('Follow-up saved.');
          this.followUpForm.reset();
          this.fetchDashboardData();
        },
        error: () => this.toastService.error('Failed to log follow-up.'),
      });
  }

  public onEscalateCase(): void {
    const caseId = this.dashboardData()?.caseId || 'LATEST';
    this.caseService
      .executeAction(caseId, {
        action: 'ESCALATE',
        reason: this.escalationPayload.reason,
        note: this.escalationPayload.notes || this.escalationPayload.reason,
        priority: 'HIGH',
      })
      .subscribe({
        next: () => {
          this.toastService.success('Case escalated to Recovery Manager.');
          this.fetchDashboardData();
          this.router.navigate(['/officer-my-Escalations']);
        },
        error: () => this.toastService.error('Failed to escalate case.'),
      });
  }

  tableColumns: TableColumn<EmiHistory>[] = [
    {
      key: 'emiNo',
      label: 'EMI NO',
      sortable: false,
      template: 'emiNoTpl',
      headerClass: 'text-left',
    },

    {
      key: 'dueDate',
      label: 'DUE DATE',
      sortable: false,
      template: 'dueDateTpl',
      headerClass: 'text-left',
    },

    {
      key: 'amount',
      label: 'AMOUNT',
      sortable: false,
      template: 'amountTpl',
      headerClass: 'text-left',
    },

    {
      key: 'status',
      label: 'STATUS',
      sortable: false,
      template: 'statusTpl',
      headerClass: 'text-left',
    },

    {
      key: 'paidOn',
      label: 'PAID ON',
      sortable: false,
      template: 'paidOnTpl',
      headerClass: 'text-left',
    },

    {
      key: 'receipt',
      label: 'RECEIPT',
      sortable: false,
      template: 'receiptTpl',
      headerClass: 'text-center',
    },
  ];

  emiHistory$: Observable<EmiHistory[]> = this.caseService.getEmiHistory();

  private dataSubscription?: Subscription;

  public isLoading$ = new BehaviorSubject<boolean>(true);
  public errorMessage$ = new BehaviorSubject<string | null>(null);
  public paymentData$ = new BehaviorSubject<PaymentSummaryData | null>(null);

  private connectToRealTimeBackend(): void {
    this.dataSubscription = this.caseService.getLivePaymentSummary().subscribe({
      next: (data: PaymentSummaryData) => {
        this.paymentData$.next(data);
        this.isLoading$.next(false);
      },
      error: () => {
        this.errorMessage$.next('Failed to synchronize payment summary.');
        this.isLoading$.next(false);
      },
    });
  }

  ngOnDestroy(): void {
    // Guard against active subscriptions leaking memory
    this.dataSubscription?.unsubscribe();
  }

  activityTypeOptions = [
    {
      label: 'Phone Call',
      value: 'Phone Call',
    },

    {
      label: 'Email',
      value: 'Email',
    },

    {
      label: 'In-Person Meeting',
      value: 'In-Person Meeting',
    },

    {
      label: 'Video Call',
      value: 'Video Call',
    },

    {
      label: 'Site Visit',
      value: 'Site Visit',
    },
  ];

  priorityOptions = [
    {
      label: 'Low',
      value: 'Low',
    },

    {
      label: 'Medium',
      value: 'Medium',
    },

    {
      label: 'High',
      value: 'High',
    },
  ];

  readonly activityIconMap = {
    Call: { src: this.img.LANDLINE_FILL_WHITE, color: '#16A34A' },
    Visit: { src: this.img.LOCATION_FILL, color: '#2563EB' },
    Email: { src: this.img.ENVELOPE, color: '#9810FA' },
    SMS: { src: this.img.FILL_COMMENT, color: '#F44336' },
  };

  onScheduleVisit(): void {
    if (this.scheduleVisitForm.invalid) {
      this.scheduleVisitForm.markAllAsTouched();
      return;
    }

    const payload = this.scheduleVisitForm.getRawValue();
    const caseId = this.dashboardData()?.caseId || 'LATEST';
    this.caseService
      .executeAction(caseId, {
        action: 'LOG_FOLLOWUP',
        type: 'Visit',
        purpose: 'Field Visit Scheduled',
        scheduledAt: `${payload.nextVisitDate} ${payload.nextVisitTime}`,
        remarks: `Field visit scheduled for ${payload.nextVisitDate} at ${payload.nextVisitTime}`,
      })
      .subscribe({
        next: () => {
          this.toastService.success('Field visit scheduled successfully.');
          this.fetchDashboardData();
        },
        error: () => this.toastService.error('Failed to schedule field visit.'),
      });
  }
}
