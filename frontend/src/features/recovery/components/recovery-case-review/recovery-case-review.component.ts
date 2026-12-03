import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RecoveryApiService } from '../../services/recovery-api.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { IMAGES } from '../../../../utils/images.constants';
import { ToggleswitchComponent } from '../../../../shared/components/atomic/toggleswitch/toggleswitch.component';

export interface BorrowerDetails {
  fullName: string;
  dob: string;
  email: string;
  phone: string;
  address: string;
  kycStatus: string;
  annualIncome: string;
  creditScore: string | number;
}

export interface LoanDetails {
  loanId: string;
  loanType: string;
  loanAmount: string;
  outstandingBalance: string;
  dueDate: string;
  overdueDays: string;
  caseCreationDate: string;
  branch: string;
}

export interface PaymentTransaction {
  transactionId: string;
  date: string;
  status: 'Successful' | 'Failed';
  type: string;
  amount: string;
}

export interface CommunicationLog {
  type: 'Call' | 'SMS' | 'Email';
  date: string;
  officer: string;
  details: string;
  status: string;
}

export interface DocumentInfo {
  name: string;
  type: string;
  size: string;
  uploadedAt: string;
  category: string;
}

export interface RemarkRecord {
  date: string;
  user: string;
  role: string;
  note: string;
}

export interface RecoveryCase {
  id: string;
  appId: string;
  borrowerName: string;
  borrowerImg?: string;
  appliedDate: string;
  status: string;
  borrowerDetails: BorrowerDetails;
  loanDetails: LoanDetails;
  paymentHistory: PaymentTransaction[];
  communications: CommunicationLog[];
  documents: DocumentInfo[];
  remarks: RemarkRecord[];
}

export interface AssignOfficer {
  name: string;
  role: string;
  workload: number;
  level: string;
  progressWidth: string;
  progressColor: string;
  avatar: string;
}

@Component({
  selector: 'app-recovery-case-review',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent, ToggleswitchComponent],
  templateUrl: './recovery-case-review.component.html',
  styleUrl: './recovery-case-review.component.scss',
  changeDetection: ChangeDetectionStrategy.Default, // Enable normal change detection for mock updates
})
export class RecoveryCaseReviewComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private recoveryApi = inject(RecoveryApiService);
  private toastService = inject(ToastService);

  img = IMAGES;
  activeTab = 'loan';
  caseId = '';
  isLoading = false;
  caseData: RecoveryCase | null = null;
  internalNotes = '';
  notesSavedSuccessfully = false;

  isAssignPopupOpen = false;
  autoAssignment = false;
  isDropdownOpen = false;
  selectedOfficer: AssignOfficer | null = null;
  assignRemarks = '';

  officers = [
    {
      name: 'Amelia Rogers',
      role: 'Senior Officer, Metro Branch',
      workload: 8,
      level: 'High',
      progressWidth: 'w-[85%]',
      progressColor: 'bg-blue-600',
      avatar: 'https://i.pravatar.cc/150?u=amelia',
    },
    {
      name: 'Jordon Smith',
      role: 'Junior Officer, East Branch',
      workload: 3,
      level: 'Low',
      progressWidth: 'w-[30%]',
      progressColor: 'bg-blue-500',
      avatar: 'https://i.pravatar.cc/150?u=jordon',
    },
    {
      name: 'Sophia Martinez',
      role: 'Recovery Specialist, West Branch',
      workload: 5,
      level: 'Medium',
      progressWidth: 'w-[55%]',
      progressColor: 'bg-blue-500',
      avatar: 'https://i.pravatar.cc/150?u=sophia',
    },
    {
      name: 'Liam Johnson',
      role: 'Senior Executive, City Center Branch',
      workload: 9,
      level: 'High',
      progressWidth: 'w-[95%]',
      progressColor: 'bg-blue-600',
      avatar: 'https://i.pravatar.cc/150?u=liam',
    },
  ];

  tabs = [
    { id: 'loan', label: 'Loan & Borrower Details' },
    { id: 'payment', label: 'Payment History' },
    { id: 'communication', label: 'Communication' },
    { id: 'documents', label: 'Documents' },
    { id: 'remarks', label: 'Remarks' },
  ];

  private emptyCase(id: string): RecoveryCase {
    return {
      id,
      appId: `#${id}`,
      borrowerName: '',
      borrowerImg: '',
      appliedDate: '',
      status: 'Pending Review',
      borrowerDetails: {
        fullName: '',
        dob: '',
        email: '',
        phone: '',
        address: '',
        kycStatus: 'Completed',
        annualIncome: '',
        creditScore: '',
      },
      loanDetails: {
        loanId: '',
        loanType: 'Gold Loan',
        loanAmount: '',
        outstandingBalance: '',
        dueDate: '',
        overdueDays: '',
        caseCreationDate: '',
        branch: '',
      },
      paymentHistory: [],
      communications: [],
      documents: [],
      remarks: [],
    };
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id') || 'LATEST';
      this.caseId = id;
      this.fetchCaseData(id);
    });
  }

  fetchCaseData(id: string): void {
    this.isLoading = true;
    this.recoveryApi.getCaseDetail(id).subscribe({
      next: (res: any) => {
        if (res && res.id) {
          this.caseData = res as RecoveryCase;
          this.caseId = res.id;
        } else {
          this.caseData = this.emptyCase(id);
        }
        this.isLoading = false;
      },
      error: () => {
        this.caseData = this.emptyCase(id);
        this.isLoading = false;
        this.toastService.error(`Unable to load recovery case ${id}.`);
      },
    });
  }

  setActiveTab(tabId: string): void {
    this.activeTab = tabId;
  }

  saveNotes(): void {
    const trimmedNote = this.internalNotes.trim();
    if (!trimmedNote || !this.caseData) return;

    this.recoveryApi
      .executeAction(this.caseId, {
        action: 'ADD_REMARK',
        note: trimmedNote,
      })
      .subscribe({
        next: () => {
          this.internalNotes = '';
          this.notesSavedSuccessfully = true;
          this.fetchCaseData(this.caseId);
          setTimeout(() => {
            this.notesSavedSuccessfully = false;
          }, 3000);
        },
        error: () => {
          this.toastService.error('Failed to save remark. Please retry.');
        },
      });
  }

  openAssignPopup(): void {
    this.isAssignPopupOpen = true;
    this.autoAssignment = false;
    this.isDropdownOpen = false;
    this.selectedOfficer = null;
    this.assignRemarks = '';
  }

  closeAssignPopup(): void {
    this.isAssignPopupOpen = false;
  }

  toggleAutoAssignment(checked: boolean): void {
    this.autoAssignment = checked;
    if (checked) {
      this.selectedOfficer = this.officers[0];
      this.isDropdownOpen = false;
    } else {
      this.selectedOfficer = null;
    }
  }

  selectOfficer(officer: AssignOfficer): void {
    this.selectedOfficer = officer;
    this.isDropdownOpen = false;
  }

  confirmAssignment(): void {
    if (!this.selectedOfficer) return;
    const officer = this.selectedOfficer;

    this.recoveryApi
      .executeAction(this.caseId, {
        action: 'ASSIGN_OFFICER',
        officerName: officer.name,
        officerRole: officer.role,
        remarks: this.assignRemarks.trim(),
      })
      .subscribe({
        next: () => {
          this.toastService.success('Officer Assigned', {
            description: `Case ${this.caseId} assigned to ${officer.name}.`,
          });
          this.fetchCaseData(this.caseId);
        },
        error: () => {
          this.toastService.error('Assignment Failed', { description: 'Could not assign officer.' });
        },
      });

    this.closeAssignPopup();
  }

  goBack(): void {
    this.router.navigate(['/recovery-cases/all-cases']);
  }
}
