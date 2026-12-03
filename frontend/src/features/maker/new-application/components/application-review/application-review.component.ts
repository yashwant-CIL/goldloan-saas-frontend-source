import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  input,
  computed,
  inject,
} from '@angular/core';
// import { Component, Input, Output, EventEmitter, ViewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonComponent } from '../../../../../shared/components/atomic/buttons/button.component';
import { IMAGES } from '../../../../../utils/images.constants';
import { CiFormatPipe } from '../../../../../shared/pipes/ci-format-pipe';
import { LoanTypeData } from '../../../components/loan-type/loan-type.component';
import { Nominee } from '../nominee-details/nominee-details.component';
import { Guarantor } from '../guarantor-details/guarantor-details.component';
import {
  AddressDetails,
  bankDetails,
  ChannelInformation,
  ContactDetails,
  EmploymentInformation,
  FinanceInformation,
  IdentityVerificationType,
  KycData,
  Note,
  PersonalInformation,
} from '../../../customer-onboarding/onboarding-model';
import { CustomerService } from '../../../../../shared/services/customer.service';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { API_ENDPOINTS } from '../../../../../app/core/api/api.config';
import { RepaymentScheme } from '../loan-details/components/repayment-scheme-selection/repayment-scheme-selection.component';
import { ToastService } from '../../../../../shared/services/toast.service';
import { GoldArticle } from '../gold-articles-inventory/gold-articles-inventory.component';

export interface CustomerSummary {
  name: string;
  appId: string;
  mobile: string;
  email: string;
  dob: string;
  age: number;
  fatherName: string;
  address: string;
  maritalStatus: string;
  occupation: string;
  nationality: string;
  education: string;
}

export interface KycDetails {
  aadhaar: string;
  pan: string;
  kycVerified: boolean;
  altId: string;
  photoUploaded: boolean;
  digSign: boolean;
  cibilConsent: boolean;
  cibilScore: number;
  bankPassbookUploaded: boolean;
}

export interface BankingDetails {
  accountNo: string;
  ifsc: string;
  bankName: string;
  repaymentOption: string;
  tenure: string;
  disbursementMode: string;
}

export interface SecurityDetails {
  packetNo: string;
  lockerNo: string;
  storageLocation: string; // "Locker #14" in image, implies location name? Or is Locker #14 the location?
  appraiserName: string;
  employeeId: string;
  photoCount: number;
}

export interface ValuationSummary {
  totalArticles: number | string | null;
  totalNetWt: string | number | null;
  goldRate: string | number | null;
  marketValue: string | number | null;
  maxLoan: string | number | null;
  ltv: number;
  appliedLoan: string | number | null;
}

// export interface GoldArticleReview {
//   name: string;
//   design: string;
//   pieces?: number;
//   grossWt: string;
//   impurity: string;
//   netWt: string;
//   purity: string;
//   marketRate?: string;
//   value: string;
//   eligibleLoan?: string;
//   parsedValue?: number;
// }

export interface LoanPayload {
  id: string;
  customerId: number | null | string;

  // KYC fields directly at top level
  identityVerification?: IdentityVerificationType | null;
  personalInformation?: PersonalInformation | null;
  addressDetails?: AddressDetails | null;
  contactInformation?: ContactDetails | null;
  employmentInformation?: EmploymentInformation | null;
  financeInformation?: FinanceInformation | null;
  channelInformation?: ChannelInformation | null;
  note?: Note;

  // Loan-specific fields
  loanTypes?: LoanTypeData | null;
  loanDetails?: RepaymentScheme | null;
  bankDetails?: bankDetails | null;
  nominees?: Nominee[];
  guarantors?: Guarantor[];
}

// export interface LoanPayload {
//   id:string,
//   customerId:number| null | string ;
//   loanTypes?:LoanTypeData;
//   nominees?: Nominee;
//   guarantors?: Guarantor;
//   identityVerification?: IdentityVerificationType;
//   customer?: KycData | null;
//   // loanDetails?: LoanDet| unknown;
//   bankDetails?:null| unknown;
// };

@Component({
  selector: 'app-application-review',
  standalone: true,
  imports: [CommonModule, ButtonComponent, CiFormatPipe],
  templateUrl: './application-review.component.html',
  styleUrl: './application-review.component.scss',
})
export class ApplicationReviewComponent implements OnInit {
  @Input() customer?: CustomerSummary;
  // customer:unknown
  @Input() kyc?: KycDetails;
  @Input() banking?: BankingDetails;
  @Input() security?: SecurityDetails;
  @Input() goldArticles: GoldArticle[] = [];
  @Input() valuation?: ValuationSummary | null = null;
  @Input() reviewData: LoanPayload | null = null;
  private router = inject(Router);
  private route = inject(ActivatedRoute, { optional: true });
  private toastService = inject(ToastService);

  @Output() navigateBack = new EventEmitter<void>();
  img = IMAGES;
  private customerService = inject(CustomerService);
  private http = inject(HttpClient);
  // Actions

  ngOnInit(): void {
    // Review view initialized
  }

  get panNumber(): string | null {
    return this.reviewData?.identityVerification?.pan?.number ?? null;
  }
  onReject() {
    if (this.route?.parent) {
      this.router.navigate(['dashboard'], { relativeTo: this.route.parent });
    } else {
      this.router.navigate(['/maker/new-application/dashboard']);
    }
  }

  onApprove() {
    const payload = {
      ...this.reviewData,
    };

    this.http.post<any>(API_ENDPOINTS.LOAN_APPLICATIONS.BASE, payload).subscribe({
      next: (res) => {
        if (payload.id) {
          this.customerService.updateCustomer(String(payload.id), payload).subscribe({ error: () => {} });
        }
        this.showSuccessToast(
          'Application Submitted',
          `Loan Application ${res?.applicationId || ''} has been submitted successfully.`,
        );
        if (this.route?.parent) {
          this.router.navigate(['dashboard'], {
            relativeTo: this.route.parent,
          });
        } else {
          this.router.navigate(['/maker/new-application/dashboard']);
        }
      },
      error: (err) => {
        console.error('Failed to submit loan application', err);
        this.showErrorToast('Submission Failed', 'Unable to save the loan application. Please check all required fields.');
      },
    });
  }

  onBack() {
    console.log('Review Component: onBack emitted');
    this.navigateBack.emit();
  }

  //  private toastService = inject(ToastService);
  showSuccessToast(
    title: string = 'Success',
    description: string = 'Customer information saved successfully!',
  ) {
    this.toastService.success(title, {
      description: description,
    });
  }

  showErrorToast(
    title: string = 'Profile Verification Failed',
    description: string = 'Please try again later.',
  ) {
    this.toastService.error(title, {
      description: description,
    });
  }

  parseCurrency(value: string | number | undefined): number {
    if (!value) return 0;
    if (typeof value === 'number') return value;
    return parseInt(value.replace(/[^0-9]/g, ''), 10) || 0;
  }

  calculateEligibleLoan(value: string | number | undefined): number {
    return this.parseCurrency(value) * 0.75;
  }
}
