import { Component, inject, OnInit, Input, Output, EventEmitter, input } from '@angular/core';
import { PersonalInfoComponent } from '../components/personal-info/personal-info.component';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import { ContactInfoComponent } from '../components/contact-info/contact-info.component';
// import {
//   AddressInfoComponent,
//   CityOption,
//   StateOption,
// } from '../components/address-info/address-info.component';
import { EmployeeInfoComponent } from '../components/employee-info/employee-info.component';
import { FinanceInfoComponent } from '../components/finance-info/finance-info.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductAndRequestDetailsComponent } from '../components/product-and-request-details/product-and-request-details.component';
import { SourceAndAssignmentComponent } from '../components/source-and-assignment/source-and-assignment.component';
import { IMAGES } from '../../../../utils/images.constants';
import { NotesComponent } from '../components/notes/notes.component';
// import { AddressDetails, AddressType, KycData, OnboardingFormService } from '../onboarding-form-service';
import { CustomerOnboardingFormStateService } from '../customer-onboarding-form-state-service';
import { CustomerService } from '../../../../shared/services/customer.service';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { BankingDetailsComponent } from '../../new-application/components/banking-details/banking-details.component';
import {
  AbstractControl,
  ControlContainer,
  FormArray,
  FormGroup,
  FormGroupDirective,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DropdownOption } from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { Address, KycData } from '../onboarding-model';
import { OnboardingFormService } from '../onboarding-form-service';
import { AddressInfoComponent } from '../components/address-info/address-info.component';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  selector: 'app-customer-onboarding-form',
  standalone: true,
  imports: [
    PersonalInfoComponent,
    ButtonComponent,
    ContactInfoComponent,
    EmployeeInfoComponent,
    FinanceInfoComponent,
    ProductAndRequestDetailsComponent,
    SourceAndAssignmentComponent,
    NotesComponent,
    ReactiveFormsModule,
    CardComponent,
    BankingDetailsComponent,
    CommonModule,
    AddressInfoComponent,
  ],
  templateUrl: './customer-onboarding-form.component.html',
  styleUrl: './customer-onboarding-form.component.css',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
})
export class CustomerOnboardingFormComponent implements OnInit {
  @Input() isStepperMode = false;
  @Input() isEmbedded: boolean = false;
  @Input() prefilledData: unknown = null;
  @Output() nextStep = new EventEmitter<void>();
  @Output() prevStep = new EventEmitter<void>();
  @Output() submitted = new EventEmitter<unknown>(); // Changed from 'onSubmit' to 'submitted'
  @Input() viewForm = false;
  @Input() customerDataInput: KycData = {};
  private controlContainer = inject(ControlContainer, {
    optional: true,
    skipSelf: true,
  });
  @Input() formGroupKey?: string;
  @Input() group?: FormGroup;
  @Input() mode: 'create' | 'edit' | 'view' = 'create';
  countriesFromApi: DropdownOption[] = [];
  // statesFromApi: StateOption[] = [];
  // citiesFromApi: CityOption[] = [];
  // currentStates: StateOption[] = [];
  // currentCities: CityOption[] = [];
  // permanentStates: StateOption[] = [];
  // permanentCities: CityOption[] = [];
  // additionalStates: DropdownOption[][] = [];
  // additionalCities: DropdownOption[][] = [];

  // mode: 'view' | 'edit' | 'create' = 'create';
  applicationId: string | null | number = null;
  // additionalStates: { [key: number]: StateOption[] } = {};
  // additionalCities: { [key: number]: CityOption[] } = {};
  form!: FormGroup;
  isReady = false;
  img = IMAGES;
  private router = inject(Router);
  //  OPTIONAL injection (fixes NG0201 in tests)
  private route = inject(ActivatedRoute, { optional: true });
  private OnboardingFormService = inject(OnboardingFormService);
  private fallbackForm = this.OnboardingFormService.createOnboardingForm();
  private formStateService = inject(CustomerOnboardingFormStateService);
  private customerService = inject(CustomerService);
  private toastService = inject(ToastService);

  backTo() {
    if (this.isEmbedded) {
      this.prevStep.emit();
      return;
    }

    if (this.route?.parent) {
      this.router.navigate(['../kyc-detail-form'], {
        relativeTo: this.route,
      });
    } else {
      // fallback for test / standalone
      this.router.navigate(['/kyc-detail-form']);
    }
  }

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
        const newGroup = this.OnboardingFormService.createOnboardingForm();
        parent.addControl(this.formGroupKey, newGroup);
        this.form = newGroup;
      }
      return;
    }

    // 3. Standalone fallback
    this.form = this.OnboardingFormService.createOnboardingForm();
  }

  constructor() {}

  ngOnInit(): void {
    this.loadDropdownOptions();
    const ctx = this.formStateService.context();
    console.log('ctx', ctx);
    console.log('isEmbedded', this.isEmbedded);

    //  STEP 1: Initialize form ONLY if not provided by parent
    if (!this.group) {
      this.initForm();
    } else {
      this.form = this.group; //  use parent form
    }

    // STEP 2: Load data only once
    if (
      ctx.id &&
      ctx.mode !== 'create' &&
      !this.isEmbedded &&
      ctx.applicationType === 'customer-onboarding'
    ) {
      this.applicationId = ctx.id;
      this.mode = ctx.mode;
      //  IMPORTANT: avoid reloading
      if (!this.isEmbedded && ctx.applicationType === 'customer-onboarding') {
        console.log('.....calling customer');
        this.loadCustomer(this.applicationId);
      }
      //  IMPORTANT: avoid reloading
    }
    if (this.isEmbedded && this.group && ctx.applicationType !== 'customer-onboarding') {
      return;
      console.log('.....calling customer');
      this.customerData = this.customerDataInput;
      // this.patchCustomerData(this.customerData);
    } else {
      this.applicationId = null;
      this.mode = 'create';

      if (this.applicationId === null && this.mode === 'create') {
        const customerData = this.formStateService.getKyc();
        if (customerData) {
          console.log(' create state customer data');
          this.patchCustomerData(customerData);
        }
      }

      //  Only reset if NOT coming from parent
      // if (!this.group) {
      //   this.resetFormState();
      // }
    }
  }

  // private resetFormState(): void {
  //   if (!this.form) return;
  //   this.form.reset();
  //   //  Clear FormArray (VERY IMPORTANT)
  //   const additionalArray = this.form.get('addressDetails.additionalAddresses') as FormArray;
  //   additionalArray.clear();

  //   (this.form.get('bankDetails.primaryBank') as FormGroup)?.reset();
  //   // bankGroup?.reset();
  //   const bankGroup = this.form.get('bankDetails.primaryBank') as FormGroup;

  //   if (bankGroup) {
  //     Object.keys(bankGroup.controls).forEach((key) => {
  //       bankGroup.get(key)?.setValue(null, { emitEvent: false });
  //     });
  //   }

  //   setTimeout(() => {
  //     console.log('3 AFTER 100ms', this.form.getRawValue());
  //   });
  //   //  Clear state service (ROOT FIX)
  //   this.formStateService.clearKyc();
  // }

  onSaveCustomer() {
    const formValue = this.form.getRawValue();
    console.log('FULL FORM VALUE', formValue);

    // KYC state (already auto-synced via effect)
    const kycState = this.formStateService.getKyc();
    console.log('KYC STATE', kycState);

    const aadhaarName = kycState?.identityVerification?.aadhaar?.holderName;
    const panName = kycState?.identityVerification?.pan?.holderName;
    const name = aadhaarName || panName || 'New Customer';

    const aadhaarNumber = kycState?.identityVerification?.aadhaar?.number;
    const panNumber = kycState?.identityVerification?.pan?.number;
    const customerId = aadhaarNumber || panNumber || 'UNKNOWN_ID';

    const payload = {
      customerId,
      name,
      ...formValue,
      identityVerification: kycState?.identityVerification,
    };

    this.customerService.createCustomer(payload).subscribe({
      next: (res) => {
        if (res) {
          const successMsg =
            this.mode === 'edit'
              ? 'Customer Updated Successfully!'
              : 'Customer Created Successfully!';
          const description = `Customer ID: ${res.customerId}`;
          this.showSuccessToast(successMsg, description);
        } else {
          // Case 2: API responded but with failure status
          this.showErrorToast('Customer creation failed. ', 'API responded with an error');
          console.error('Customer creation failed. (API response)', res);
        }
        if (this.route?.parent) {
          this.router.navigate(['customer-onboarding-dashboard'], {
            relativeTo: this.route.parent,
          });
        } else {
          this.router.navigate(['/maker/customer-onboarding-dashboard']);
        }
        this.formStateService.reset();
      },
      error: (err) => {
        console.error('Failed to create customer', err);
        this.showErrorToast('Save Failed', 'Unable to save customer profile. Please verify details and try again.');
      },
    });
  }

  private loadDropdownOptions(): void {
    // Simulate backend API

    this.countriesFromApi = [
      { value: 'IN', label: 'India' },
      { value: 'US', label: 'United States' },
    ];

    // this.statesFromApi = [
    //   { label: 'Maharashtra', value: 'MH', countryKey: 'IN' },
    //   { label: 'Gujarat', value: 'GJ', countryKey: 'IN' },
    //   { label: 'California', value: 'CA', countryKey: 'US' },
    //   { label: 'Texas', value: 'TX', countryKey: 'US' },
    // ];

    //  BRANCH DIRECT FROM BACKEND (NO DEPENDENCY)
    // this.citiesFromApi = [
    //   { value: 'PUNE', label: 'Pune', stateKey: 'MH' },
    //   { value: 'MUM', label: 'Mumbai', stateKey: 'MH' },
    //   { value: 'AHM', label: 'Ahmedabad', stateKey: 'GJ' },
    //   { value: 'SUR', label: 'Surat', stateKey: 'GJ' },
    //   { value: 'LA', label: 'Los Angeles', stateKey: 'CA' },
    //   { value: 'SF', label: 'San Francisco', stateKey: 'CA' },
    //   { value: 'DAL', label: 'Dallas', stateKey: 'TX' },
    //   { value: 'HOU', label: 'Houston', stateKey: 'TX' },
    // ];
  }

  customerData: KycData = {};
  loadCustomer(id: string | number | null) {
    let customerData = {};
    this.customerService.getCustomer(id).subscribe({
      next: (api: KycData[]) => {
        customerData = api[0];
        this.patchCustomerData(customerData);
        this.formStateService.patchKyc(customerData);
      },
      error: (err: unknown) => {
        console.log('err:', err);
      },
    });
  }

  patchCustomerData(customerData: KycData) {
    console.log('.......patching data ', customerData);
    const additionalArray = this.form.get('addressDetails.additionalAddresses') as FormArray;
    additionalArray.clear();
    (customerData.addressDetails?.additionalAddresses ?? []).forEach(
      (addr: Address, index: number) => {
        const group = this.OnboardingFormService.createSingleAddressForm();
        group.patchValue({
          addressLine1: addr.addressLine1 ?? '',
          addressLine2: addr.addressLine2 ?? '',
          city: addr.city ?? '',
          state: addr.state ?? null,
          country: addr.country ?? null,
          district: addr.district ?? null,
          pincode: addr.pincode ?? '',
          landmark: addr.landmark ?? '',
          type: addr.type ?? null,
        });

        additionalArray.push(group);

        // this.additionalStates[index] = this.statesFromApi.filter(
        //   s => s.countryKey === addr.country
        // );

        // this.additionalCities[index] = this.citiesFromApi.filter(
        //   c => c.stateKey === addr.state
        // );
      },
    );

    // const currentCountry = api.addressDetails?.currentAddress?.country ?? null;
    // const currentState = api.addressDetails?.currentAddress?.state ?? null;
    // const currentDistrict = api.addressDetails?.currentAddress?.district ?? null;
    // const permanentCountry = api.addressDetails?.permanentAddress?.country ?? null;
    // const permanentState = api.addressDetails?.permanentAddress?.state ?? null;
    // const permanentDistrict = api.addressDetails?.permanentAddress?.district ?? null;
    // PREPARE DROPDOWN OPTIONS

    // CURRENT
    // this.currentStates = this.statesFromApi.filter(
    //   s => s.countryKey === currentCountry
    // );

    // this.currentCities = this.citiesFromApi.filter(
    //   c => c.stateKey === currentState
    // );

    // PERMANENT
    // this.permanentStates = this.statesFromApi.filter(
    //   s => s.countryKey === permanentCountry
    // );

    // this.permanentCities = this.citiesFromApi.filter(
    //   c => c.stateKey === permanentState
    // );

    // 1️ load city options first

    this.form.patchValue({
      personalInformation: {
        first_name: customerData.personalInformation?.first_name ?? '',
        sur_name: customerData.personalInformation?.sur_name ?? '',
        fathers_name: customerData.personalInformation?.fathers_name ?? '',
        mothers_name: customerData.personalInformation?.mothers_name ?? '',
        gender: customerData.personalInformation?.gender ?? '',
        dob: customerData.personalInformation?.dob ?? '',
        age: customerData.personalInformation?.age ?? '',
        marital_status: customerData.personalInformation?.marital_status ?? '',
        occupation_type: customerData.personalInformation?.occupation_type ?? '',
      },

      contactInformation: {
        mobileNumber: customerData.contactInformation?.mobileNumber ?? '',
        alternateMobile: customerData.contactInformation?.alternateMobile ?? '',
        email: customerData.contactInformation?.email ?? '',
      },

      addressDetails: {
        currentSameAsPermanent: customerData.addressDetails?.currentSameAsPermanent ?? false,
        currentAddress: {
          addressLine1: customerData.addressDetails?.currentAddress?.addressLine1 ?? '',
          addressLine2: customerData.addressDetails?.currentAddress?.addressLine2 ?? '',
          country: customerData.addressDetails?.currentAddress?.country ?? null,
          state: customerData.addressDetails?.currentAddress?.state ?? null,
          district: customerData.addressDetails?.currentAddress?.district ?? '',
          pincode: customerData.addressDetails?.currentAddress?.pincode ?? '',
          landmark: customerData.addressDetails?.currentAddress?.landmark ?? '',
        },

        permanentAddress: {
          addressLine1: customerData.addressDetails?.permanentAddress?.addressLine1 ?? '',
          addressLine2: customerData.addressDetails?.permanentAddress?.addressLine2 ?? '',
          state: customerData.addressDetails?.permanentAddress?.state ?? null,
          district: customerData.addressDetails?.permanentAddress?.district ?? '',
          country: customerData.addressDetails?.permanentAddress?.country ?? null,
          pincode: customerData.addressDetails?.permanentAddress?.pincode ?? '',
          landmark: customerData.addressDetails?.permanentAddress?.landmark ?? '',
        },
      },

      employmentInformation: {
        occupation_type: customerData.employmentInformation?.occupation_type ?? '',
        occupation: customerData.employmentInformation?.occupation ?? '',
        company_name: customerData.employmentInformation?.company_name ?? '',
        designation: customerData.employmentInformation?.designation ?? '',
        total_experience: customerData.employmentInformation?.total_experience ?? '',
        education_qualification: customerData.employmentInformation?.education_qualification ?? '',
      },

      bankDetails: {
        primaryBank: {
          bank_account_number: customerData.bankDetails?.primaryBank?.bank_account_number ?? '',
          ifsc_code: customerData.bankDetails?.primaryBank?.ifsc_code ?? '',
          bank_name: customerData.bankDetails?.primaryBank?.bank_name ?? '',
          branch_name: customerData.bankDetails?.primaryBank?.branch_name ?? '',
          account_holder_name: customerData.bankDetails?.primaryBank?.account_holder_name ?? '',
          account_type: customerData.bankDetails?.primaryBank?.account_type ?? '',
        },
      },

      financeInformation: {
        grossMonthlyIncome: customerData.financeInformation?.grossMonthlyIncome ?? '',
        otherMonthlyIncome: customerData.financeInformation?.otherMonthlyIncome ?? '',
        totalMonthlyExpenses: customerData.financeInformation?.totalMonthlyExpenses ?? '',
        existingLoan: customerData.financeInformation?.existingLoan ?? '',
        existingLoanEMI: customerData.financeInformation?.existingLoanEMI ?? '',
        existingLoanDuration: customerData.financeInformation?.existingLoanDuration ?? '',
        totalMonthlyIncome: customerData.financeInformation?.totalMonthlyIncome ?? '',
      },
      loanRequestDetails: {
        productType: customerData.loanRequestDetails?.productType ?? '',
        requestedAmount: customerData.loanRequestDetails?.requestedAmount ?? '',
        tenurePreference: customerData.loanRequestDetails?.tenurePreference ?? '',
        purpose: customerData.loanRequestDetails?.purpose ?? '',
        pslApplicable: customerData.loanRequestDetails?.pslApplicable ?? false,
      },

      channelInformation: {
        source: customerData.channelInformation?.source ?? '',
        branch: customerData.channelInformation?.branch ?? '',
      },
    });

    //  financeInformation: this.createFinanceForm(),
    //     loanRequestDetails: this.createLoanRequestForm(),
    //     channelInformation: this.createChannelForm(),

    // this.formDataService.setKyc({
    //   identityVerification: api.identityVerification,
    //   personalInformation: api.personalInformation,
    //   contactInformation: api.contactDetails,
    //   addressDetails: api.addressDetails,
    //   employmentInformation: api.employmentInformation,
    //   bankDetails: api.bankDetails,
    // });

    if (this.mode === 'view') {
      this.form.disable();
    } else if (this.mode === 'edit') {
      //  ALLOW EDITING ONLY CERTAIN SECTIONS (EXAMPLE: PERSONAL + CONTACT)
      this.form.enable();
    } else {
      // this.resetFormState();
    }

    // Disable the form to make it read-only
    this.isReady = true;
  }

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
}
