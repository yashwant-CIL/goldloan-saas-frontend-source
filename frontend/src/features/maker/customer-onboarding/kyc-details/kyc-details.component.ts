import { Component, inject, OnInit, ViewChild, Input, Output, EventEmitter } from '@angular/core';
import {
  InfoBoxComponent,
  InfoItem,
} from '../../../../shared/components/molecules/info-box/info-box.component';
import { IdentityVerificationComponent } from '../kyc-components/identity-verification/identity-verification.component';
import { BiometricVerificationComponent } from '../kyc-components/biometric-verification/biometric-verification.component';
import { SuportingDocumentsComponent } from '../kyc-components/suporting-documents/suporting-documents.component';
import { DataSharingPreferencesComponent } from '../kyc-components/data-sharing-preferences/data-sharing-preferences';
import {
  ControlContainer,
  FormGroup,
  FormGroupDirective,
  ReactiveFormsModule,
} from '@angular/forms';
import { KycService } from './kyc-service';
import { OnboardingFormService } from '../onboarding-form-service';
import { FocusInvalidDirective } from '../../../../utils/focus-invalid.directive';
import { NgClass } from '@angular/common';
import { IMAGES } from '../../../../utils/images.constants';
import {
  AadhaarData,
  IdentityVerificationType,
  KycData,
  KycResponse,
  PANData,
} from '../onboarding-model';
import { ActivatedRoute, Router } from '@angular/router';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { CustomerOnboardingFormStateService } from '../customer-onboarding-form-state-service';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import { CustomerService } from '../../../../shared/services/customer.service';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  selector: 'app-kyc-details',
  standalone: true,
  imports: [
    InfoBoxComponent,
    NgClass,
    IdentityVerificationComponent,
    BiometricVerificationComponent,
    SuportingDocumentsComponent,
    // DataSharingPreferencesComponent,
    ReactiveFormsModule,
    FocusInvalidDirective,
    CardComponent,
    ButtonComponent,
  ],
  templateUrl: './kyc-details.component.html',
  styleUrl: './kyc-details.component.css',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
})
export class KycDetailsComponent implements OnInit {
  @Input() isStepperMode = false;
  @Input() isEmbedded = false;
  @Input() group?: FormGroup;
  @Input() formGroupKey?: string;
  @Input() mode: 'create' | 'edit' | 'view' = 'create';
  applicationId: string | null | number = null;
  isReady: boolean = false;

  // showButton = true;
  private formStateService = inject(CustomerOnboardingFormStateService);
  @Output() prevStep = new EventEmitter<void>();
  photoStatus: 'NOT_CAPTURED' | 'CAPTURED' = 'NOT_CAPTURED';
  signatureStatus: 'NOT_PROVIDED' | 'PROVIDED' = 'NOT_PROVIDED';
  img = IMAGES;
  completionPercent = 0;
  private router = inject(Router);
  private customerService = inject(CustomerService);
  private route = inject(ActivatedRoute, { optional: true });
  private controlContainer = inject(ControlContainer, { optional: true, skipSelf: true });
  private toastService = inject(ToastService);

  @ViewChild(FocusInvalidDirective)
  focusInvalid!: FocusInvalidDirective;
  instructions: InfoItem[] = [
    {
      text: 'Ensure all documents are clear and readable',
    },
    {
      text: 'Use valid government-issued ID numbers',
    },
    {
      text: 'Upload files in JPG, PNG, or PDF format',
    },
    {
      text: 'Maximum file size: 5MB per document',
    },
  ];

  termsList: InfoItem[] = [
    {
      text: 'Providing false information may result in rejection of this application',
    },
    {
      text: 'My data will be processed according to the ',
      link: {
        label: 'Privacy Policy',
        url: '#',
      },
    },
    {
      text: 'I consent to verification of the documents provided',
    },
    {
      text: 'I agree to the ',
      link: {
        label: 'Terms and Conditions',
        url: '#',
      },
      suffix: ' of this service',
    },
    {
      text: 'My biometric data will be stored securely and used only for verification purposes',
    },
  ];

  submissionGuidelines: InfoItem[] = [
    { text: 'Ensure all required fields are filled accurately' },
    { text: 'Double-check that uploaded documents are clear and readable' },
    { text: 'Verify that your photo and signature are properly captured' },
    { text: 'Review your contact information for accuracy' },
  ];

  VarficationTips = [
    {
      text: 'Please complete all mandatory sections before submitting your verification application.',
    },
  ];

  form!: FormGroup;
  constructor() {
    // private formService: OnboardingFormService,
    // private KycApiService: KycService
  }
  private OnboardingFormService = inject(OnboardingFormService);
  private KycApiService = inject(KycService);
  private CustomerOnboardingFormStateService = inject(CustomerOnboardingFormStateService);

  ngOnInit() {
    if (!this.group) {
      this.initForm();
    } else {
      this.form = this.group;
    }
    const ctx = this.formStateService.context();
    if (ctx.id && ctx.mode !== 'create') {
      this.applicationId = ctx.id;
      this.mode = ctx.mode;

      //  IMPORTANT: avoid reloading
      if (!this.isEmbedded) {
        console.log('.....calling customer');
        this.loadIdentityData(this.applicationId);
      }
    }
    if (this.applicationId === null && this.mode === 'create') {
      const customerData = this.formStateService.getKyc();
      if (customerData) {
        console.log(' create state customer data');
        if (customerData?.identityVerification) {
          this.patchIdentityData(customerData?.identityVerification);
        }
      }
    }
  }

  // initForm() {
  //   this.form = this.OnboardingFormService.createidentityVerificationForm();
  // }

  private initForm(): void {
    const parent = this.controlContainer?.control as FormGroup;
    // 1. Direct FormGroup input
    if (this.group) {
      this.form = this.group;
      return;
    }

    // 2. Parent + formGroupKey
    if (this.formGroupKey && parent) {
      if (parent.contains(this.formGroupKey)) {
        this.form = parent.get(this.formGroupKey) as FormGroup;
      } else {
        //  auto-create like getter fallback
        const newGroup = this.OnboardingFormService.createidentityVerificationForm();
        parent.addControl(this.formGroupKey, newGroup);
        this.form = newGroup;
      }
      return;
    }

    // 3. Standalone fallback
    this.form = this.OnboardingFormService.createidentityVerificationForm();
  }

  loadIdentityData(applicationId: string | null | number) {
    this.customerService.getCustomer(applicationId).subscribe({
      next: (res) => {
        console.log('KYC Data:', res);

        if (!res[0].identityVerification) {
          return;
        } else this.patchIdentityData(res[0].identityVerification);
        //  patch into state
        this.formStateService.patchKyc(res[0]);
      },

      error: (err: unknown) => {
        console.error('KYC API error', err);
      },
    });
  }

  private patchIdentityData(data: IdentityVerificationType) {
    const saved = this.formStateService.getKyc();
    console.log(',,,,,,,,,,,saved kyc detail component ', saved);
    if (saved) {
      this.form.patchValue(saved);
    }
  }

  //  get form(): FormGroup {
  //   return this.OnboardingFormService.createIdentityVerificationForm;
  // }

  get identityForm(): FormGroup {
    return this.form.get('identityVerification') as FormGroup;
  }

  // onAadhaarVerify() {
  //   console.log('.......verifying Aadhar');
  //   const aadhaar = this.identityForm.get('aadhaar') as FormGroup;
  //   const number = aadhaar.get('number')?.value;

  //   if (aadhaar.invalid) {
  //     aadhaar.markAllAsTouched();
  //     return;
  //   }

  //   //  CALL API
  //   this.KycApiService.verifyAadhaar(number).subscribe((res: KycResponse<AadhaarData>) => {
  //     console.log('........res', res);
  //     if (res.success) {
  //       //  PATCH DATA ONLY AFTER VERIFIED
  //       aadhaar.patchValue({
  //         verified: true,
  //         holderName: res.data.name, // <-- from API
  //       });

  //       const currentIdentity = this.formStateService.getKyc()?.identityVerification;

  //       this.formStateService.patchKyc({
  //         identityVerification: {
  //           aadhaar: {
  //             number: number,
  //             holderName: res.data.name,
  //             verified: true,
  //           },
  //           pan: {
  //             number: currentIdentity?.pan?.number ?? '',
  //             holderName: currentIdentity?.pan?.holderName ?? '',
  //             verified: currentIdentity?.pan?.verified ?? false,
  //           },
  //         },
  //       });

  //       //  LOCK AADHAAR NUMBER
  //       aadhaar.get('number')?.disable();

  //       //  ENABLE PAN FORM
  //       const pan = this.identityForm.get('pan') as FormGroup;
  //       pan.enable();
  //     }
  //   });
  // }

  onProfileVerify(feild: string) {
    console.log('.........feild', feild);
    let number;
    if (feild === 'pan') {
      const pan = this.identityForm.get('pan') as FormGroup;
      number = pan.get('number')?.value;
      if (pan.invalid) {
        pan.markAllAsTouched();
        return;
      }
    }

    // ..........
    if (feild === 'aadhaar') {
      const aadhaar = this.identityForm.get('aadhaar') as FormGroup;
      number = aadhaar.get('number')?.value;
      if (aadhaar.invalid) {
        aadhaar.markAllAsTouched();
        return;
      }
    }
    if (!number) {
      console.warn('Number is empty');
      return;
    }
    this.customerService.verifyProfile(number, feild).subscribe({
      next: (res) => {
        if (!Array.isArray(res) || res.length === 0) {
          this.showErrorToast();
          return;
        }

        const profile = res[0];
        if (!profile) {
          this.showErrorToast();
          return;
        }

        // this.patchVerifiedProfile(profile);

        //  patch state (correct keys)
        this.showSuccessToast();
        this.formStateService.patchKyc({
          ...profile,
        });
      },

      error: (err) => {
        console.error('Verification API failed', err);
        this.showErrorToast();
      },
    });
  }

  // onPanVerify() {
  //   const pan = this.identityForm.get('pan') as FormGroup;
  //   const number = pan.get('number')?.value;
  //   if (pan.invalid) {
  //     pan.markAllAsTouched();
  //     return;
  //   }

  //   this.KycApiService.verifyPan(number).subscribe((res: KycResponse<PANData>) => {
  //     if (res.success) {
  //       pan.patchValue({
  //         verified: true,
  //         holderName: res.data.name,
  //       });

  //       const currentIdentity = this.formStateService.getKyc()?.identityVerification;

  //       this.formStateService.patchKyc({
  //         identityVerification: {
  //           aadhaar: {
  //             number: currentIdentity?.aadhaar?.number ?? '',
  //             holderName: currentIdentity?.aadhaar?.holderName ?? '',
  //             verified: currentIdentity?.aadhaar?.verified ?? false,
  //           },
  //           pan: {
  //             number: number,
  //             holderName: res.data.name,
  //             verified: true,
  //           },
  //         },
  //       });
  //       pan.get('number')?.disable();
  //     }
  //   });
  // }

  // private setupDependencyLogic() {
  //   const aadhaarVerified = this.identityForm.get('aadhaar.verified');

  //   aadhaarVerified?.valueChanges.subscribe((verified) => {
  //     const pan = this.identityForm.get('pan') as FormGroup;
  //     verified ? pan.enable() : pan.disable();
  //   });
  // }

  // private patchFromBackend() {
  //   // Simulated backend KYC draft
  //   const backendData = {
  //     aadhaar: {
  //       number: '123412341234',
  //       verified: true,
  //       holderName: 'Rajesh Kumar Sharma',
  //     },
  //   };

  //   const aadhaar = this.identityForm.get('aadhaar') as FormGroup;
  //   aadhaar.patchValue(backendData.aadhaar, { emitEvent: false });
  //   aadhaar.get('number')?.disable();
  // }

  showConfirmDialog = false;

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.focusInvalid.focusFirstInvalid();
      return;
    }

    // Get the current form values
    const payload = this.form.getRawValue();

    // Get existing KYC from state
    const currentKyc = this.formStateService.getKyc() ?? {};

    // Merge: keep everything from state, only overwrite identityVerification if it changed
    const updatedKyc = {
      ...currentKyc,
      identityVerification: payload.identityVerification ?? currentKyc.identityVerification,
    };

    // Patch the state with updated KYC
    this.formStateService.patchKyc(updatedKyc);

    console.log('FINAL PAYLOAD (state updated safely):', updatedKyc);

    this.showConfirmDialog = true;
  }

  showSuccessToast() {
    this.toastService.success('Verified successfully!', {
      description: 'Your changes have been saved.',
    });
  }

  showErrorToast() {
    this.toastService.error('Profile Verification Failed', {
      description: 'Please try again later.',
    });
  }

  onConfirmYes() {
    this.showConfirmDialog = false;
    if (this.route?.parent) {
      this.router.navigate(['customer-onboarding-form'], {
        relativeTo: this.route.parent,
      });
    } else {
      this.router.navigate(['/maker/customer-onboarding-form']);
    }
  }

  onConfirmNo() {
    this.showConfirmDialog = false;

    if (this.route?.parent) {
      this.router.navigate(['customer-onboarding-form'], {
        relativeTo: this.route.parent,
      });
    } else {
      this.router.navigate(['/maker/customer-onboarding-form']);
    }
  }

  kycStatus = {
    aadhaar: 'PENDING' as 'PENDING' | 'VERIFIED' | 'REJECTED',
    pan: 'REJECTED' as 'PENDING' | 'VERIFIED' | 'REJECTED',
    documentsUploaded: 1,
    totalDocuments: 3,
  };

  captureStatus = {
    photo: 'NOT_CAPTURED' as 'NOT_CAPTURED' | 'CAPTURED',
    signature: 'NOT_PROVIDED' as 'NOT_PROVIDED' | 'PROVIDED',
    completion: 0,
  };

  backTo() {
    const savedKyc = this.formStateService.getKyc();
    if (savedKyc) {
      this.form.patchValue(savedKyc); // prefill form before rendering
    }
    //  works in runtime + does NOT fail in tests
    if (this.route?.parent) {
      this.router.navigate(['customer-onboarding-dashboard'], {
        relativeTo: this.route.parent,
      });
    } else {
      // fallback for unit tests
      this.router.navigate(['/maker/customer-onboarding-dashboard']);
    }
  }
}
