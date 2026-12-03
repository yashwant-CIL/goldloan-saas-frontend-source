import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import {
  catchError,
  delay,
  finalize,
  Observable,
  of,
  Subject,
  takeUntil,
  tap,
  throwError,
} from 'rxjs';
import {
  CommunicationNotice,
  DebtorDashboardData,
  EscalationCase,
  FailureReportData,
  NoticeHistoryState,
} from './mgr-escalation-review-interface';
import { CommonModule, DatePipe } from '@angular/common';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import { IMAGES } from '../../../../utils/images.constants';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { InputboxComponent } from '../../../../shared/components/atomic/inputbox/inputbox.component';
import {
  RadiobuttonComponent,
  RadioOption,
} from '../../../../shared/components/atomic/radiobutton/radiobutton.component';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DropdownComponent } from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { Router } from '@angular/router';
import { DateinputComponent } from '../../../../shared/components/atomic/dateinput/dateinput.component';
import { RecoveryApiService } from '../../services/recovery-api.service';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  selector: 'app-mgr-escalation-review',
  imports: [
    CommonModule,
    ButtonComponent,
    IconComponent,
    CardComponent,
    RadiobuttonComponent,
    ReactiveFormsModule,
    DropdownComponent,
    InputboxComponent,
    FormsModule,
    DateinputComponent,
  ],
  providers: [DatePipe],
  standalone: true,
  templateUrl: './mgr-escalation-review.component.html',
  styleUrl: './mgr-escalation-review.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MgrEscalationReviewComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private recoveryApi = inject(RecoveryApiService);
  private toastService = inject(ToastService);
  public readonly dashboardData = signal<DebtorDashboardData | null>(null);
  public readonly loading = signal<boolean>(true);
  public readonly error = signal<string | null>(null);
  public reportData = signal<FailureReportData | null>(null);
  decisionControl = new FormControl('FORWARD_TO_LEGAL');
  internalDecisionNotes = '';
  selectedReassignOfficer = '';
  private datePipe = inject(DatePipe);
  forwardToleagal = false;

  decisionOptions: RadioOption[] = [
    {
      label: 'Forward to Legal',
      value: 'FORWARD_TO_LEGAL',
      description: 'Escalate for legal action',
    },
    {
      label: 'Reassign Officer',
      value: 'REASSIGN_OFFICER',
      description: 'Assign to another officer',
    },
    {
      label: 'NPA Case',
      value: 'NPA_CASE',
      description: 'Mark as uncollectible',
    },
  ];

  reAssignOfficerList = [
    {
      label: 'John Mitchell',
      value: 'OFF001',
    },
    {
      label: 'Ramesh Singh',
      value: 'OFF002',
    },
    {
      label: 'Priya Sharma',
      value: 'OFF003',
    },
    {
      label: 'Amit Verma',
      value: 'OFF004',
    },
    {
      label: 'Neha Patel',
      value: 'OFF005',
    },
    {
      label: 'Rahul Joshi',
      value: 'OFF006',
    },
    {
      label: 'Sneha Kulkarni',
      value: 'OFF007',
    },
    {
      label: 'Vikram Gupta',
      value: 'OFF008',
    },
  ];

  // decisionValue = this.decisionOptions.filter(v=>v.value=='FORWARD_TO_LEGAL');
  img = IMAGES;
  private readonly destroy$ = new Subject<void>();

  readonly backendDataMock = signal<EscalationCase | null>({
    caseId: this.recoveryApi.selectedCaseCode() || 'LATEST',
    failedAttempts: 0,
    timelineDays: 0,
    priority: 'High',
  });

  readonly caseData = computed(() => this.backendDataMock());

  ngOnInit(): void {
    this.connectToRealtimeBackendStream();
    this.loadCommunications();
    this.fetchFailureReportMetrics();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private fetchFailureReportMetrics(): void {
    this.loading.set(true);
    const code = this.recoveryApi.selectedCaseCode() || 'LATEST';
    this.recoveryApi.getCaseDetail(code).subscribe({
      next: (res) => {
        const c = res?.caseData;
        if (c) {
          this.backendDataMock.set({
            caseId: c.id || code,
            failedAttempts: Array.isArray(c.paymentHistory)
              ? c.paymentHistory.filter((p: any) => p.status === 'Failed').length
              : 0,
            timelineDays: parseInt(String(c.loanDetails?.overdueDays || '0'), 10) || 0,
            priority: c.priority || 'High',
          });
          this.reportData.set({
            reportId: c.id || code,
            submittedDate: c.appliedDate || '-',
            officer: { id: 'OFF', name: c.remarks?.[0]?.user || 'Recovery Officer', avatarUrl: '' },
            failedAttemptsCount: Array.isArray(c.communications) ? c.communications.length : 0,
            failureReason: c.escalationReason || 'Multiple unpaid EMIs & follow-up non-response',
            lastCommunicationDate: new Date(),
            recommendedNextStep: c.escalationReason || 'Escalation Review',
            escalationPriority: String(c.priority || 'high').toLowerCase() as 'low' | 'medium' | 'high',
            notes: c.remarks?.[0]?.note || 'Awaiting regional manager decision.',
            documents: (c.documents || []).map((d: any, i: number) => ({
              id: String(i + 1),
              name: d.name,
              size: d.size,
              type: String(d.type || 'pdf').toLowerCase(),
            })),
          });
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  // Action dispatches (Ready to map directly to NgRx Store definitions)
  public onViewDocument(documentId: string): void {
    console.log(`[NgRx Dispatch Link] Action Triggered For Document ID: ${documentId}`);
  }

  public onRetryHistoryView(): void {
    console.log('[NgRx Dispatch Link] Requesting complete historical iterative retry logs.');
  }

  public clearError(): void {
    this.error.set(null);
  }

  public connectToRealtimeBackendStream(): void {
    this.loading.set(true);
    this.error.set(null);

    this.fetchDataFromStream()
      .pipe(
        delay(400), // Simulate API transit time for performance profiles
        tap((data) => {
          this.dashboardData.set(data);
          this.loading.set(false);
        }),
        catchError((err) => {
          this.error.set(err.message || 'Stream processing failure');
          this.loading.set(false);
          return throwError(() => err);
        }),
        takeUntil(this.destroy$),
      )
      .subscribe();
  }

  public retryStream(): void {
    this.connectToRealtimeBackendStream();
  }

  private fetchDataFromStream(): Observable<DebtorDashboardData> {
    const code = this.recoveryApi.selectedCaseCode() || 'LATEST';
    return new Observable<DebtorDashboardData>((observer) => {
      this.recoveryApi.getCaseDetail(code).subscribe({
        next: (res) => {
          const c = res?.caseData;
          observer.next({
            caseSummary: {
              debtorName: c?.borrowerName || '-',
              loanId: c?.loanDetails?.loanId || code,
              caseId: c?.id || code,
              loanType: c?.loanDetails?.loanType || 'Gold Loan',
              principal: Number(c?.outstanding?.principal || 0),
              outstanding: Number(c?.outstanding?.principal || 0) + Number(c?.outstanding?.interest || 0),
              daysOverdue: parseInt(String(c?.loanDetails?.overdueDays || '0'), 10) || 0,
              assignedDate: c?.loanDetails?.caseCreationDate || '-',
              escalationDate: c?.appliedDate || '-',
              riskType: (c?.priority || 'HIGH').toUpperCase(),
            },
            systemStats: {
              daysSinceFirstContact: parseInt(String(c?.loanDetails?.overdueDays || '0'), 10) || 0,
              recoveryRate: 0,
            },
            engagementStats: {
              phoneAttempts: (c?.communications || []).filter((x: any) => x.type === 'Call').length,
              fieldVisits: 0,
              emailsSent: (c?.communications || []).filter((x: any) => x.type === 'Email').length,
              smsSent: (c?.communications || []).filter((x: any) => x.type === 'SMS').length,
            },
          });
          observer.complete();
        },
        error: () => observer.complete(),
      });
    });
  }

  public fetchHistoryRecords(): Observable<CommunicationNotice[]> {
    const code = this.recoveryApi.selectedCaseCode() || 'LATEST';
    return new Observable<CommunicationNotice[]>((observer) => {
      this.recoveryApi.getCaseDetail(code).subscribe({
        next: (res) => {
          const comms = Array.isArray(res?.caseData?.communications) ? res.caseData.communications : [];
          observer.next(
            comms.map((cm: any, idx: number) => ({
              id: String(idx + 1),
              type: String(cm.type || 'EMAIL').toUpperCase(),
              title: `${cm.type || 'Communication'} - ${res?.caseData?.id || code}`,
              timestamp: new Date().toISOString(),
              contentLabel: 'Details:',
              contentValue: cm.details || '-',
              status: cm.status || 'Delivered',
              openStatus: null,
              recipient: res?.caseData?.borrowerDetails?.email || res?.caseData?.borrowerDetails?.phone || '-',
            })),
          );
          observer.complete();
        },
        error: () => {
          observer.next([]);
          observer.complete();
        },
      });
    });
  }

  public readonly state = signal<NoticeHistoryState>({
    data: [],
    loading: true,
    error: null,
    showAll: false,
  });

  public readonly displayedNotices = computed(() => {
    const currentState = this.state();
    return currentState.showAll ? currentState.data : currentState.data.slice(0, 5);
  });

  // constructor(private readonly dataService: NoticeDataService) {}

  public loadCommunications(): void {
    this.state.update((s) => ({ ...s, loading: true, error: null }));

    this.fetchHistoryRecords()
      .pipe(
        catchError((err: Error) => {
          this.state.update((s) => ({
            ...s,
            error: err.message || 'System error loading records.',
          }));
          return of([]);
        }),
        finalize(() => this.state.update((s) => ({ ...s, loading: false }))),
      )
      .subscribe((records) => {
        this.state.update((s) => ({ ...s, data: records }));
      });
  }

  public toggleViewMode(): void {
    this.state.update((s) => ({ ...s, showAll: !s.showAll }));
  }

  public submitEscalationDecision(decisionType: string): void {
    const code = this.recoveryApi.selectedCaseCode() || this.caseData()?.caseId || 'LATEST';
    if (decisionType === 'REASSIGN_OFFICER' && !this.selectedReassignOfficer) {
      this.toastService.warning('Please select an officer to reassign this case.');
      return;
    }
    this.recoveryApi
      .executeAction(code, {
        action: 'MANAGER_DECISION',
        decision: decisionType,
        note: this.internalDecisionNotes.trim() || `Manager decision: ${decisionType}`,
        officerName: this.selectedReassignOfficer || undefined,
      })
      .subscribe({
        next: () => {
          this.toastService.success('Escalation decision saved successfully.');
          this.internalDecisionNotes = '';
          this.fetchFailureReportMetrics();
          this.connectToRealtimeBackendStream();
          this.loadCommunications();
        },
        error: () => {
          this.toastService.error('Failed to save escalation decision.');
        },
      });
  }

  goBack() {
    this.router.navigate(['/recovery-cases/escalated-cases']);
  }
}
