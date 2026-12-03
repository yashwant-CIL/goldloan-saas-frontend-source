import { effect, inject, Injectable } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CustomValidators } from '../../../utils/common-validators.components';
import { CustomerOnboardingFormStateService } from './customer-onboarding-form-state-service';
import { Address, AddressType, bankDetails, KycData } from './onboarding-model';
import { delay, Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class OnboardingFormService {
  constructor() {}
  private fb = inject(FormBuilder);
  private state = inject(CustomerOnboardingFormStateService);

  readonly createCustOnboardingForm = this.createOnboardingForm();
  readonly createIdentityVerificationForm = this.createidentityVerificationForm();

  // effect runs in injection context
  private readonly persistEffect = effect(() => {
    const value = this.createCustOnboardingForm.getRawValue();
    const identityValue = this.createIdentityVerificationForm.getRawValue();

    this.state.patchKyc({ ...value, identityVerification: identityValue });
  });

  createOnboardingForm(): FormGroup {
    const form = this.fb.group({
      // identityVerification: this.createIdentityForm(),
      personalInformation: this.createPersonalInfoForm(),
      addressDetails: this.createAddressForm(),
      bankDetails: this.createbankDetailsForm(),
      contactInformation: this.createContactInfoForm(),
      employmentInformation: this.createEmploymentInfoForm(),
      financeInformation: this.createFinanceForm(),
      loanRequestDetails: this.createLoanRequestForm(),
      channelInformation: this.createChannelForm(),
      note: this.createNote(),
    });
    const saved = this.state.getKyc();

    //     if (saved) {
    //       this.form.patchValue({
    //         // Identity
    //         personalInformation: {
    //           first_name: saved.personalInformation?.first_name ?? '',
    //           sur_name: saved.personalInformation?.sur_name ?? '',
    //           fathers_name: saved.personalInformation?.fathers_name ?? '',
    //           mothers_name: saved.personalInformation?.mothers_name ?? '',
    //           gender: saved.personalInformation?.gender ?? '',
    //           dob: saved.personalInformation?.dob ?? '',
    //           age: saved.personalInformation?.age ?? '',
    //           marital_status: saved.personalInformation?.marital_status ?? '',
    //           occupation_type: saved.personalInformation?.occupation_type ?? '',
    //         },
    //         identityVerification: {
    //           aadhaar: {
    //             number: saved.identityVerification?.aadhaar?.number ?? '',
    //             verified: saved.identityVerification?.aadhaar?.verified ?? false,
    //             holderName: saved.identityVerification?.aadhaar?.holderName ?? '',
    //             document: null, // reset/upload placeholder
    //           },
    //           pan: {
    //             number: saved.identityVerification?.pan?.number ?? '',
    //             verified: saved.identityVerification?.pan?.verified ?? false,
    //             holderName: saved.identityVerification?.pan?.holderName ?? '',
    //             document: null,
    //           },
    //         },

    //          // Contact Information
    //     contactInformation: {
    //       mobileNumber: saved.contactDetails?.mobileNumber ?? '',
    //       alternateMobile: saved.contactDetails?.alternateMobile ?? '',
    //       email: saved.contactDetails?.email ?? '',
    //     },

    //         // Address Details
    //         addressDetails: {
    //           currentSameAsPermanent: saved.addressDetails?.currentSameAsPermanent ?? false,
    //           currentAddress: {
    //             type: saved.addressDetails?.currentAddress?.type ?? null,
    //             addressLine1: saved.addressDetails?.currentAddress?.addressLine1 ?? '',
    //             addressLine2: saved.addressDetails?.currentAddress?.addressLine2 ?? '',
    //             city: saved.addressDetails?.currentAddress?.city ?? '',
    //             district: saved.addressDetails?.currentAddress?.district ?? '',
    //             state: saved.addressDetails?.currentAddress?.state ?? '',
    //             country: saved.addressDetails?.currentAddress?.country ?? '',
    //             pincode: saved.addressDetails?.currentAddress?.pincode ?? '',
    //             landmark: saved.addressDetails?.currentAddress?.landmark ?? '',
    //           },
    //           permanentAddress: {
    //             type: saved.addressDetails?.permanentAddress?.type ?? null,
    //             addressLine1: saved.addressDetails?.permanentAddress?.addressLine1 ?? '',
    //             addressLine2: saved.addressDetails?.permanentAddress?.addressLine2 ?? '',
    //             city: saved.addressDetails?.permanentAddress?.city ?? '',
    //             district: saved.addressDetails?.permanentAddress?.district ?? '',
    //             state: saved.addressDetails?.permanentAddress?.state ?? '',
    //             country: saved.addressDetails?.permanentAddress?.country ?? '',
    //             pincode: saved.addressDetails?.permanentAddress?.pincode ?? '',
    //             landmark: saved.addressDetails?.permanentAddress?.landmark ?? '',
    //           },
    //           additionalAddresses: (saved.addressDetails?.additionalAddresses ?? []).map((addr: Address) => ({
    //             type: addr.type ?? null,
    //             addressLine1: addr.addressLine1 ?? '',
    //             addressLine2: addr.addressLine2 ?? '',
    //             city: addr.city ?? '',
    //             district: addr.district ?? '',
    //             state: addr.state ?? '',
    //             country: addr.country ?? '',
    //             pincode: addr.pincode ?? '',
    //             landmark: addr.landmark ?? '',
    //           })),
    //         },

    //         // Bank Details
    //         bankDetails: {
    //           primaryBank: {
    //             type: saved.bankDetails?.primaryBank?.type ?? null,
    //             bank_account_number: saved.bankDetails?.primaryBank?.bank_account_number ?? '',
    //             ifsc_code: saved.bankDetails?.primaryBank?.ifsc_code ?? '',
    //             bank_name: saved.bankDetails?.primaryBank?.bank_name ?? '',
    //             branch_name: saved.bankDetails?.primaryBank?.branch_name ?? '',
    //             account_holder_name: saved.bankDetails?.primaryBank?.account_holder_name ?? '',
    //             account_type: saved.bankDetails?.primaryBank?.account_type ?? '',
    //           },
    //           // additionalBanks: [], // populate if you have multiple banks
    //         },

    //          employmentInformation: {
    //           occupation_type: saved.personalInformation?.occupation_type ?? '',
    //           occupation: saved.employmentInformation?.occupation ?? '',
    //           company_name: saved.employmentInformation?.company_name ?? '',
    //           designation: saved.employmentInformation?.designation ?? '',
    //           total_experience: saved.employmentInformation?.total_experience ?? '',
    //           education_qualification: saved.employmentInformation?.education_qualification ?? '',
    //         },

    //         channelInformation: {
    //   source: saved.channelInformation?.source ?? null,
    //   branch: saved.channelInformation?.branch ?? null,
    // }

    //       });
    //     }
    return form;
  }

  createidentityVerificationForm(): FormGroup {
    const form = this.fb.group({
      identityVerification: this.createIdentityForm(),
    });
    return form;
  }

  createIdentityForm(): FormGroup {
    return this.fb.group({
      aadhaar: this.fb.group({
        number: ['', CustomValidators.aadhaar()],
        verified: [false],
        holderName: [{ value: '', disabled: true }],
        document: [null], // For file uploads
      }),
      pan: this.fb.group({
        number: ['', CustomValidators.pan()],
        verified: [false],
        holderName: [{ value: '', disabled: true }],
        document: [null], // For file uploads
      }),
    });
  }

  private createPersonalInfoForm(): FormGroup {
    return this.fb.group({
      first_name: [
        '',
        [
          Validators.required,
          Validators.pattern(/^[A-Za-z]+$/), // only letters, no numbers/special chars
          Validators.minLength(2),
          Validators.maxLength(30),
        ],
      ],

      sur_name: [
        '',
        [
          Validators.required,
          Validators.pattern(/^[A-Za-z]+$/),
          Validators.minLength(2),
          Validators.maxLength(30),
        ],
      ],

      fathers_name: [
        '',
        [
          Validators.required,
          Validators.pattern(/^[A-Za-z ]+$/), // allow space
          Validators.minLength(3),
          Validators.maxLength(50),
        ],
      ],

      mothers_name: [
        '',
        [
          Validators.required,
          Validators.pattern(/^[A-Za-z ]+$/),
          Validators.minLength(3),
          Validators.maxLength(50),
        ],
      ],

      gender: ['', [Validators.required]],

      dob: ['', [Validators.required]],

      age: [null], // auto-calculated

      marital_status: ['', [Validators.required]],

      // occupation_type: [''], // optional (add required if needed)
    });
  }
  createAddressForm(): FormGroup {
    const form = this.fb.group({
      currentAddress: this.createSingleAddressForm(),
      currentSameAsPermanent: [false],
      permanentAddress: this.createSingleAddressForm(),
      additionalAddresses: new FormArray([]),
    });
    return form;
  }

  createSingleAddressForm(type?: AddressType): FormGroup {
    return this.fb.group({
      type: [type ?? null],
      addressLine1: [''],
      addressLine2: [''],
      city: [''],
      country: [''],
      state: [''],
      district: [''],
      pincode: [''],
      landmark: [''],
    });
  }

  createbankDetailsForm(): FormGroup {
    return this.fb.group({
      primaryBank: this.createSinglebankDetailsForm(),
      // additionalBanks: new FormArray([]),
    });
  }

  createSinglebankDetailsForm(type?: bankDetails): FormGroup {
    return this.fb.group({
      type: [type ?? null],
      bank_account_number: [''],
      ifsc_code: [''],
      bank_name: [''],
      branch_name: [''],
      account_holder_name: [''],
      account_type: [''],
    });
  }

  // ===== New: Contact Info Form =====
  private createContactInfoForm(): FormGroup {
    return this.fb.group({
      mobileNumber: [''],
      alternateMobile: [''],
      email: [''],
    });
  }

  // ===== Employment Information Form =====
  private createEmploymentInfoForm(): FormGroup {
    return this.fb.group({
      occupation_type: [''],
      occupation: [''],
      company_name: [''],
      designation: [''],
      total_experience: [''],
      education_qualification: [''],
    });
  }

  private createFinanceForm(): FormGroup {
    return this.fb.group({
      grossMonthlyIncome: [
        '',
        [Validators.required, Validators.minLength(3), Validators.maxLength(30)],
      ],
      otherMonthlyIncome: ['', [Validators.required]],
      totalMonthlyIncome: ['', [Validators.required]],
      totalMonthlyExpenses: ['', [Validators.required]],
      existingLoan: ['', [Validators.required]],
      existingLoanEMI: ['', [Validators.required]],
      existingLoanDuration: ['', [Validators.required]],
    });
  }

  private createLoanRequestForm(): FormGroup {
    return this.fb.group({
      productType: [null],
      requestedAmount: [null],
      tenurePreference: [null],
      purpose: [null],
      pslApplicable: [false],
    });
  }

  private createChannelForm(): FormGroup {
    return this.fb.group({
      source: [null],
      branch: [''],
      // priority: [null]
    });
  }

  private createNote(): FormGroup {
    return this.fb.group({
      note: [null],
    });
  }

  // ================Dummy data =============
}
