import {
  ChangeDetectionStrategy,
  Component,
  signal,
  ViewChild,
  TemplateRef,
  AfterViewInit,
  inject,
  computed,
  OnInit,
  Input,
  input,
} from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import {
  StepperComponent,
  Step,
} from '../../../../../shared/components/organisms/stepper/stepper.component';
import { BankingDetailsComponent } from '../banking-details/banking-details.component';
import {
  Guarantor,
  GuarantorDetailsComponent,
} from '../guarantor-details/guarantor-details.component';
import { Nominee, NomineeDetailsComponent } from '../nominee-details/nominee-details.component';
import { GoldArticlesInventoryComponent } from '../gold-articles-inventory/gold-articles-inventory.component';
import {
  GoldValuationDetailsComponent,
  GoldSecurityDetails,
  GoldAppraiserDetails,
  GoldValuationContext,
} from '../gold-valuation-details/gold-valuation-details.component';
import { LoanDetailsComponent } from '../loan-details/loan-details.component';
import { GoldArticle } from '../gold-articles-inventory/gold-articles-inventory.component';
import {
  ApplicationReviewComponent,
  LoanPayload,
  ValuationSummary,
} from '../application-review/application-review.component';
import { LoanTypeComponent, LoanTypeData } from '../../../components/loan-type/loan-type.component';
import { ButtonComponent } from '../../../../../shared/components/atomic/buttons/button.component';
import { KycDetailsComponent } from '../../../customer-onboarding/kyc-details/kyc-details.component';
import { CustomerOnboardingFormComponent } from '../../../customer-onboarding/customer-onboarding-form/customer-onboarding-form.component';
import {
  Address,
  BankDetail,
  bankDetails,
  IdentityVerificationType,
  KycData,
} from '../../../customer-onboarding/onboarding-model';
import {
  CustomerOnboardingFormStateService,
  Mode,
} from '../../../customer-onboarding/customer-onboarding-form-state-service';
import { OnboardingFormService } from '../../../customer-onboarding/onboarding-form-service';
import { CustomerService } from '../../../../../shared/services/customer.service';
import { ToastService } from '../../../../../shared/services/toast.service';
import { RetriveGoldDetailsComponent } from '../retrive-gold-details/retrive-gold-details.component';
import { HttpClient } from '@angular/common/http';
import { API_ENDPOINTS } from '../../../../../app/core/api/api.config';
import {
  GoldDetailsFormComponent,
  GoldDetailsFormPayload,
} from '../gold-details-form/gold-details-form.component';

// export interface LoanApplicationCustomer {
//   loanType: LoanTypeData;
// }

interface GoldArticleResponse extends Omit<GoldArticle, 'id'> {
  articleId: number;
  id?: number;
}

export interface CompleteGoldData {
  applicationId: string;
  customerId: string;
  valuationSummary: ValuationSummary;
  securityDetails: GoldSecurityDetails;
  appraiserDetails: GoldAppraiserDetails;
  valuationContext: GoldValuationContext;
  inventory: GoldArticleResponse[];
}

@Component({
  selector: 'app-application-stepper',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    StepperComponent,
    BankingDetailsComponent,
    GuarantorDetailsComponent,
    NomineeDetailsComponent,
    GoldArticlesInventoryComponent,
    GoldValuationDetailsComponent,
    LoanDetailsComponent,
    LoanDetailsComponent,
    ApplicationReviewComponent,
    LoanTypeComponent,
    ButtonComponent,
    KycDetailsComponent,
    CustomerOnboardingFormComponent,
    RetriveGoldDetailsComponent,
    GoldDetailsFormComponent,
  ],
  templateUrl: './application-stepper.component.html',
  styleUrl: './application-stepper.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApplicationStepperComponent implements AfterViewInit, OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private formStateService = inject(CustomerOnboardingFormStateService);
  private customerOnboardingFormservice = inject(OnboardingFormService);
  // nomineesbackendData = signal<Nominee[]>([]);
  nomineesBackendData: Nominee[] = [];
  isReady: boolean = false;
  guarantorsBackendData: Guarantor[] = [];
  private customerService = inject(CustomerService);
  private fb = inject(FormBuilder);
  @ViewChild('customerDetailsTpl') customerDetailsTpl!: TemplateRef<unknown>;
  @ViewChild('loanTypeTpl') loanTypeTpl!: TemplateRef<unknown>;
  @ViewChild('loanDetailsTpl') loanDetailsTpl!: TemplateRef<unknown>;
  @ViewChild('bankDetailsTpl') bankDetailsTpl!: TemplateRef<unknown>;
  @ViewChild('nomineeDetailsTpl') nomineeDetailsTpl!: TemplateRef<unknown>;
  @ViewChild('guarantorDetailsTpl') guarantorDetailsTpl!: TemplateRef<unknown>;
  @ViewChild('goldCollateralTpl') goldCollateralTpl!: TemplateRef<unknown>;
  @ViewChild('reviewApplicationTpl') reviewApplicationTpl!: TemplateRef<unknown>;
  @ViewChild('kycDetailsTpl') kycDetailsTpl!: TemplateRef<unknown>;
  private toastService = inject(ToastService);
  steps = signal<Step[]>([]);
  activeStep = signal(0);
  mode = signal<Mode>('create'); // NOT input()
  customerType = signal<'existing' | 'new' | null>('existing');
  showOnboardingForm = signal(false);
  selectedCustomer = signal<unknown>(null);
  loanTypeForm!: FormGroup;
  customerForm!: FormGroup;
  bankDetailsForm!: FormGroup;
  goldDetailsForm!: FormGroup;
  identityForm!: FormGroup;
  nomineeForm!: FormGroup;
  guarantorForm!: FormGroup;
  loanDetailsForm!: FormGroup;
  loanTypeData!: LoanTypeData;
  customerData!: LoanPayload;
  identityData: IdentityVerificationType = {};
  showGoldArticleFormPopup = signal(false);
  customerInfoSignal = signal({
    id: '',
    name: '',
    mobile: '',
    kycStatus: '',
  });
  // reviewData = signal<LoanPayload | null>(null);
  reviewData!: LoanPayload;

  stepperConfig = {
    primaryColor: '#1e2e5c', // Sidebar color
    activeTextColor: '#1e2e5c',
    secondaryColor: '#e5e7eb',
    textColor: '#6b7280',
    lineColor: '#e5e7eb',
  };

  ngOnInit(): void {
    this.initializeForm();
    this.initSearch();
    this.initContextFlow();
  }
  // Lifted state for Gold Articles
  // goldArticles = signal<GoldArticle[]>([
  //   {
  //     id: 1,
  //     name: 'Gold Chain',
  //     design: 'Traditional Design',
  //     purity: '22K',
  //     grossWt: '15.50g',
  //     impurity: '0.50g',
  //     netWt: '15.00g',
  //     value: '₹88,000',
  //     expanded: true,
  //     description:
  //       '22K traditional gold chain with intricate rope design. Hallmark verified (BIS certified). Minor surface scratches observed. Clasp in good condition. No damage to links.',
  //     valuerNotes: 'Excellent condition, authentic hallmark',
  //     images: [
  //       { label: 'Front View', src: 'https://placehold.co/150x150/png?text=Front+View' },
  //       { label: 'Back View', src: 'https://placehold.co/150x150/png?text=Back+View' },
  //       { label: 'Hallmark', src: 'https://placehold.co/150x150/png?text=Hallmark' },
  //       { label: 'Details', src: 'https://placehold.co/150x150/png?text=Details' },
  //     ],
  //   },
  //   {
  //     id: 2,
  //     name: 'Gold Necklace',
  //     design: 'Bridal Collection',
  //     purity: '22K',
  //     grossWt: '28.75g',
  //     impurity: '2.25g',
  //     netWt: '26.50g',
  //     value: '₹1,55,000',
  //     expanded: false,
  //     description:
  //       '22K traditional gold chain with intricate rope design. Hallmark verified (BIS certified). Minor surface scratches observed. Clasp in good condition. No damage to links.',
  //     valuerNotes: 'Excellent condition, authentic hallmark',
  //     images: [
  //       { label: 'Front View', src: 'https://placehold.co/150x150/png?text=Front+View' },
  //       { label: 'Back View', src: 'https://placehold.co/150x150/png?text=Back+View' },
  //       { label: 'Hallmark', src: 'https://placehold.co/150x150/png?text=Hallmark' },
  //       { label: 'Details', src: 'https://placehold.co/150x150/png?text=Details' },
  //     ],
  //   },
  //   {
  //     id: 3,
  //     name: 'Gold Bangles (Pair)',
  //     design: 'Plain Design',
  //     purity: '22K',
  //     grossWt: '18.00g',
  //     impurity: '0.00g',
  //     netWt: '18.00g',
  //     value: '₹1,05,000',
  //     expanded: false,
  //     description:
  //       '22K traditional gold chain with intricate rope design. Hallmark verified (BIS certified). Minor surface scratches observed. Clasp in good condition. No damage to links.',
  //     valuerNotes: 'Excellent condition, authentic hallmark',
  //     images: [
  //       { label: 'Front View', src: 'https://placehold.co/150x150/png?text=Front+View' },
  //       { label: 'Back View', src: 'https://placehold.co/150x150/png?text=Back+View' },
  //       { label: 'Hallmark', src: 'https://placehold.co/150x150/png?text=Hallmark' },
  //       { label: 'Details', src: 'https://placehold.co/150x150/png?text=Details' },
  //     ],
  //   },
  //   {
  //     id: 4,
  //     name: 'Gold Earrings',
  //     design: 'Stud Design',
  //     purity: '18K',
  //     grossWt: '4.25g',
  //     impurity: '0.75g',
  //     netWt: '3.50g',
  //     value: '₹16,700',
  //     expanded: false,
  //     description:
  //       '22K traditional gold chain with intricate rope design. Hallmark verified (BIS certified). Minor surface scratches observed. Clasp in good condition. No damage to links.',
  //     valuerNotes: 'Excellent condition, authentic hallmark',
  //     images: [
  //       { label: 'Front View', src: 'https://placehold.co/150x150/png?text=Front+View' },
  //       { label: 'Back View', src: 'https://placehold.co/150x150/png?text=Back+View' },
  //       { label: 'Hallmark', src: 'https://placehold.co/150x150/png?text=Hallmark' },
  //       { label: 'Details', src: 'https://placehold.co/150x150/png?text=Details' },
  //     ],
  //   },
  //   {
  //     id: 5,
  //     name: 'Gold Ring',
  //     design: 'Wedding Band',
  //     purity: '22K',
  //     grossWt: '6.50g',
  //     impurity: '0.00g',
  //     netWt: '6.50g',
  //     value: '₹38,000',
  //     expanded: false,
  //     description:
  //       '22K traditional gold chain with intricate rope design. Hallmark verified (BIS certified). Minor surface scratches observed. Clasp in good condition. No damage to links.',
  //     valuerNotes: 'Excellent condition, authentic hallmark',
  //     images: [
  //       { label: 'Front View', src: 'https://placehold.co/150x150/png?text=Front+View' },
  //       { label: 'Back View', src: 'https://placehold.co/150x150/png?text=Back+View' },
  //       { label: 'Hallmark', src: 'https://placehold.co/150x150/png?text=Hallmark' },
  //       { label: 'Details', src: 'https://placehold.co/150x150/png?text=Details' },
  //     ],
  //   },
  // ]);
  //   @ViewChild(RetriveGoldDetailsComponent)
  // retrieveComp!: RetriveGoldDetailsComponent;
  // @ViewChild('retrieveComp', { static: true }) retrieveComp!: RetriveGoldDetailsComponent;
  showRetrieve = signal(false);
  fetchGoldDetails(): void {
    // console.log("....I am opening fetch gold details ")
    // setTimeout(() => {
    //   this.retrieveComp?.open();
    // },50);

    this.showRetrieve.set(true);
  }

  retriveClose(): void {
    this.showRetrieve.set(false); // CLOSE modal
  }

  // Computed Valuation Summary
  // valuationSummary = computed(() => {
  //   const articles = this.goldArticles();
  //   const totalArticles = articles.length;

  //   // Helper to parse "15.00g" -> 15.00
  //   const parseWt = (wt: string) => parseFloat(wt.replace(/[a-zA-Z]/g, '')) || 0;

  //   // Helper to parse "₹88,000" -> 88000
  //   const parseValue = (val: string) => parseInt(val.replace(/[^0-9]/g, ''), 10) || 0;
  //   const totalNetWeightVal = articles.reduce((sum, item) => sum + parseWt(item.netWt), 0);
  //   const totalMarketValueVal = articles.reduce((sum, item) => sum + parseValue(item.value), 0);
  //   const maxLoanVal = totalMarketValueVal * 0.75; // 75% LTV

  //   // Formatters
  //   const fmtCurrency = (val: number) => '₹' + val.toLocaleString('en-IN');
  //   const fmtWeight = (val: number) => val.toFixed(2) + 'g';

  //   return {
  //     totalArticles,
  //     totalNetWeight: fmtWeight(totalNetWeightVal),
  //     marketValue: fmtCurrency(totalMarketValueVal),
  //     maxLoan: fmtCurrency(maxLoanVal),
  //     goldRate: '₹5,729/g', // Static for now as it doesn't come from items
  //     ltv: '75%',
  //   };
  // });

  toggleArticleDetails(index: number) {
    this.goldArticles.update((items) =>
      items.map((item, i) => {
        if (i === index) return { ...item, expanded: !item.expanded };
        return item;
      }),
    );
  }

  openGoldDetailFormPopup() {
    this.showGoldArticleFormPopup.set(true);
  }

  closeGoldDetailsFormPopup() {
    this.showGoldArticleFormPopup.set(false);
  }

  addGoldDetails() {
    console.log('Add Gold Details clicked');
  }
  onGoldDetailsSubmit(formData: GoldDetailsFormPayload) {
    const newArticles: GoldArticle[] = formData.items.map((item, index) => ({
      id: this.goldArticles().length + index + 1,
      name: item.ornament.charAt(0).toUpperCase() + item.ornament.slice(1),
      pieces: item.pieces,
      design: item.note || 'Ornament Details',
      purityKarat: item.purity + 'K',
      grossWeight: item.grossWeight,
      impurityWeight: item.stoneWeight,
      netWeight: item.netWeight,
      value: '₹' + item.marketValue.toLocaleString('en-IN'),
      expanded: false,
    }));

    this.goldArticles.update((articles) => [...articles, ...newArticles]);

    // Update Security Details from Vault form
    this.collateralSecurityDetails.set({
      packetNumber: formData.vault.packet,
      location: formData.vault.location,
      insurance: '₹2,00,000', // Default
      policy: '#INS-2023-8834', // Default
    });

    // Update Appraiser Details from Selected Appraiser
    if (formData.appraiser) {
      this.collateralAppraiserDetails.set({
        name: `${formData.appraiser.firstName} ${formData.appraiser.lastName}`,
        role: 'Assigned Valuer',
        id: formData.appraiser.appraiserId,
        experience: formData.appraiser.experience,
        certification: formData.appraiser.certification,
        contact: formData.appraiser.contact,
        image: 'https://cdn.iconscout.com/icon/free/png-256/free-avatar-370-456322.png',
      });
    }

    // Update Valuation Context
    const now = new Date();
    this.collateralValuationContext.set({
      date: now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      time:
        now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) +
        ' IST',
      branch: 'Mumbai Central Branch',
      appType: 'New Loan',
      goldRateUsed: '₹' + formData.goldRates.rate24K.toLocaleString('en-IN') + '/gram',
      rateChange: '+2.5% from previous day',
    });

    // this.updateValuationSummary(); // Removed as it is now computed
    this.closeGoldDetailsFormPopup();
  }

  // valuationSummary update is now handled by computed signal

  private http = inject(HttpClient);

  //  Signals for UI binding
  goldArticles = signal<GoldArticle[]>([]);
  collateralSecurityDetails = signal<GoldSecurityDetails | null>(null);
  collateralAppraiserDetails = signal<GoldAppraiserDetails | null>(null);
  collateralValuationContext = signal<GoldValuationContext | null>(null);
  loading = signal(false);

  // Computed Valuation Summary for Review
  valuationSummary = computed(() => {
    const articles = this.goldArticles();
    if (articles.length === 0) return null;

    const parseWt = (wt: string | number) =>
      typeof wt === 'string' ? parseFloat(wt.replace(/[a-zA-Z]/g, '')) || 0 : wt;

    const parseVal = (val: string | number) =>
      typeof val === 'string'
        ? parseInt(val.replace(/[^0-9]/g, ''), 10) || 0
        : typeof val === 'number'
          ? val
          : 0;

    const totalNetWeightVal = articles.reduce((sum, item) => sum + parseWt(item.netWeight), 0);
    const totalMarketValueVal = articles.reduce((sum, item) => sum + parseVal(item.value), 0);

    // Get requested amount from Loan Details form
    const requestedAmount = this.loanDetailsForm?.get('principal')?.value;

    return {
      totalArticles: articles.length,
      totalNetWt: totalNetWeightVal.toFixed(2) + 'g',
      marketValue: '₹' + totalMarketValueVal.toLocaleString('en-IN'),
      maxLoan: '₹' + (totalMarketValueVal * 0.75).toLocaleString('en-IN'),
      goldRate: '₹6,250',
      ltv: 75,
      appliedLoan: requestedAmount
        ? '₹' + requestedAmount.toLocaleString('en-IN')
        : '₹' + (totalMarketValueVal * 0.75).toLocaleString('en-IN'),
    };
  });

  // Computed Security Review Data
  securityReviewData = computed(() => {
    const security = this.collateralSecurityDetails();
    const appraiser = this.collateralAppraiserDetails();
    return {
      packetNo: security?.packetNumber || 'PKT-561321',
      lockerNo: security?.location || '14',
      storageLocation: security?.location || 'Locker #14',
      appraiserName: appraiser?.name || 'Ravi Gupta',
      employeeId: appraiser?.id || 'EMP-205',
      photoCount: 4,
    };
  });

  onCustomerId(id: string | number): void {
    this.http
      .get<any>(`${API_ENDPOINTS.LOAN_APPLICATIONS.RETRIEVE_GOLD}?applicationId=${encodeURIComponent(String(id))}`)
      .subscribe({
        next: (res) => {
          this.loading.set(false);
          const list: CompleteGoldData[] = Array.isArray(res?.items) ? res.items : Array.isArray(res) ? res : [];
          const data = list[0];
          if (data) {
            // Map articleId to id for compatibility with the inventory component
            const articles: GoldArticle[] = (data.inventory || []).map(
              (item: GoldArticleResponse) => ({
                ...item,
                id: item.articleId || (item.id as number),
                expanded: item.expanded || false,
              }),
            );

            this.goldArticles.set(articles);
            this.collateralSecurityDetails.set(data.securityDetails);
            this.collateralAppraiserDetails.set(data.appraiserDetails);
            this.collateralValuationContext.set(data.valuationContext);
          } else {
            this.toastService.error('Not Found', {
              description: `No data found for ID: ${id}`,
            });
          }
        },
        error: (err) => {
          console.error('Retrieve failed', err);
          this.loading.set(false);
          this.toastService.error('Error', {
            description: 'Failed to retrieve gold details from server.',
          });
        },
      });
  }

  availableCustomers = signal<{ name: string; email: string; mobile: string; avatar: string }[]>([]);
  filteredCustomers = signal<{ name: string; email: string; mobile: string; avatar: string }[]>([]);
  searchControl = new FormControl('');
  applicationId: string | null | number = null;

  //  ngOnInit() {
  //   //  Search logic (this part is fine)
  //   this.searchControl.valueChanges
  //     .pipe(debounceTime(300), distinctUntilChanged())
  //     .subscribe((term) => {
  //       const searchTerm = (term || '').toLowerCase();

  //       this.filteredCustomers.set(
  //         this.mockCustomers
  //           .filter(
  //             (c) =>
  //               c.name.toLowerCase().includes(searchTerm) ||
  //               c.email.toLowerCase().includes(searchTerm) ||
  //               c.mobile.includes(searchTerm),
  //           )
  //           .slice(0, 5),
  //       );
  //     });

  //   //  Context handling (FIXED)
  //   const ctx = this.formStateService.context();
  //   console.log('ctx', ctx);

  //   const validModes: Mode[] = ['create', 'edit', 'view'];

  //   const safeMode: Mode = validModes.includes(ctx.mode as Mode)
  //     ? (ctx.mode as Mode)
  //     : 'create';

  //   this.mode.set(safeMode);

  //   if (ctx.id && safeMode !== 'create') {
  //     this.applicationId = ctx.id;

  //     if (safeMode === 'view' || safeMode === 'edit') {
  //       // load data only for view/edit
  //       // this.loadCustomer(this.applicationId);
  //     }
  //   } else {
  //     this.applicationId = null;
  //     this.mode.set('create');
  //     // this.resetFormState();
  //   }
  // }

  // REVIEW PAGE MOCK DATA (Ideally this comes from previous steps)
  customerReviewData = signal({
    name: 'John Doe',
    appId: 'GL-2024-001234',
    mobile: '+91 9876543210',
    email: 'john.doe@email.com',
    dob: '1990-03-21',
    age: 35,
    fatherName: 'Rajesh Kumar',
    address: '23, MG Road, Mumbai, 400001',
    maritalStatus: 'Married',
    occupation: 'Salaried',
    nationality: 'Indian',
    education: 'Graduate',
  });

  kycReviewData = signal({
    aadhaar: '**** 4321',
    pan: 'ABCDE1234F',
    kycVerified: true,
    altId: 'Passport: N1234567',
    photoUploaded: true,
    digSign: true,
    cibilConsent: true,
    cibilScore: 765,
    bankPassbookUploaded: true,
  });

  bankingReviewData = signal({
    accountNo: 'XXXXXXXX1234',
    ifsc: 'ICIC0001234',
    bankName: 'ICICI Bank, Fort Branch',
    repaymentOption: 'Bullet Payment',
    tenure: '12 Months',
    disbursementMode: 'NEFT Transfer',
  });

  // securityReviewData is now handled by computed signal

  // reviewValuationSummary = computed(() => {
  //   const original = this.valuationSummary();
  //   return {
  //     ...original,
  //     totalNetWt: original.totalNetWeight, // Remap for Review Component
  //     appliedLoan: '₹2,13,281',
  //   };
  // });

  ngAfterViewInit() {
    this.buildSteps();
  }

  private buildSteps() {
    this.steps.set([
      { label: 'Loan Type', template: this.loanTypeTpl },
      { label: 'Customer Details', template: this.customerDetailsTpl },
      { label: 'KYC Verification', template: this.kycDetailsTpl, disabled: false },
      { label: 'Gold Collateral', template: this.goldCollateralTpl, disabled: false },
      { label: 'Banking Details', template: this.bankDetailsTpl, disabled: false },
      { label: 'Nominee Details', template: this.nomineeDetailsTpl, disabled: false },
      { label: 'Guarantor Details', template: this.guarantorDetailsTpl, disabled: false },
      { label: 'Loan Details', template: this.loanDetailsTpl, disabled: false },
      { label: 'Review Application', template: this.reviewApplicationTpl, disabled: false },
    ]);
  }

  onStepChange(index: number) {
    this.activeStep.set(index);
  }

  //   patchNominees(data: Nominee[]) {
  //   const arr = this.nomineeForm.get('nominees') as FormArray;

  //   arr.clear(); //  important for edit

  //   data.forEach(n => {
  //     arr.push(this.fb.group({
  //       id: [n.id],
  //       name: [n.name],
  //       relation: [n.relation],
  //       mobile: [n.mobile],
  //       email: [n.email],
  //       aadhaar: [n.aadhaar],
  //       pan: [n.pan],
  //       percet: [n.percet],
  //     }));
  //   });
  // }

  selectCustomerType(type: 'existing' | 'new') {
    this.customerType.set(type);
    this.showOnboardingForm.set(type === 'new');
    this.selectedCustomer.set(null);
  }

  // Method to handle existing customer selection
  selectExistingCustomer(customer: unknown) {
    this.selectedCustomer.set(customer);
    this.showOnboardingForm.set(true);
  }

  // Method to handle form submission
  // handleOnboardingSubmit(formData: unknown) {
  //   console.log('Form submitted:', formData);
  //   this.showOnboardingForm.set(false);
  //   // Navigate to next step or save data
  //   this.nextStep();
  // }

  private initContextFlow(): void {
    const ctx = this.formStateService.context();
    const validModes: Mode[] = ['create', 'edit', 'view'];
    // const safeMode: Mode = validModes.includes(ctx.mode as Mode) ? (ctx.mode as Mode) : 'create';

    // this.mode.set(safeMode);
    this.mode.set(ctx.mode);
    this.applicationId = ctx.id ?? null;
    console.log('...... this.applicationId', this.applicationId);

    this.setFormState(this.mode(), this.applicationId);
    //  EDIT / VIEW (with data load)
    // if (this.applicationId || this.mode() !== 'create') {
    //   this.loadApplicationData(this.applicationId);
    //   return;
    // }

    if (!this.applicationId) {
      this.isReady = true;
      return;
    }
    if (this.applicationId) {
      this.loadApplicationData(this.applicationId);
      this.isReady = true;
    }
  }

  initializeForm() {
    this.loanTypeForm = this.fb.group({
      productType: [null, Validators.required],
      loanPurpose: [null, Validators.required],
      loanAmount: [null, [Validators.required, Validators.min(1000)]],
      // tenure: [null, Validators.required],
      branch: [null, Validators.required],
    });

    this.nomineeForm = this.fb.group({
      nomineeForm: this.fb.group({
        name: ['', Validators.required],
        relation: [null, Validators.required],
        mobile: ['', [Validators.required]],
        email: [''],
        aadhaar: ['', Validators.required],
        pan: ['', Validators.required],
        percet: [0, Validators.required],
      }),
      nominees: this.fb.array([]),
    });

    this.goldDetailsForm = this.fb.group({
      items: this.fb.array([]),
      vault: this.fb.group({
        packet: [''],
        location: [''],
      }),
    });

    this.guarantorForm = this.fb.group({
      guarantorForm: this.fb.group({
        name: ['', Validators.required],
        relation: [null, Validators.required],
        mobile: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
        email: ['', [Validators.email]],
        aadhaar: ['', Validators.required],
        pan: ['', Validators.required],
        // percet: ['', Validators.required],
      }),
      guarantors: this.fb.array([]),
    });

    this.identityForm = this.customerOnboardingFormservice.createidentityVerificationForm();
    this.customerForm = this.customerOnboardingFormservice.createOnboardingForm();
    if (this.customerForm.get('bankDetails')) {
      this.bankDetailsForm = this.customerForm.get('bankDetails') as FormGroup;
    }
    this.loanDetailsForm = this.fb.group({
      selectedScheme: [''],
      balence: [null],
      emi: [''],
      id: [],
      interest: [],
      interestRate: [null],
      principal: [],
      tenureMonths: [],
      totalPayable: [],
    });

    console.log('........identityForm in new APPLICATION', this.identityForm);
  }

  loadApplicationData(applicationId: string | null | number) {
    // this.loadLoanType(applicationId);
    this.loadCustomer(applicationId);
  }

  private initSearch(): void {
    this.customerService.listCustomers().subscribe({
      next: (res) => {
        const list = (res.customers || []).map((c: any) => ({
          name: c.name || [c.personalInformation?.first_name, c.personalInformation?.sur_name].filter(Boolean).join(' ') || c.customerId,
          email: c.contactInformation?.email || '',
          mobile: c.contactInformation?.mobileNumber || '',
          avatar: 'https://cdn.iconscout.com/icon/free/png-256/free-avatar-370-456322.png',
        }));
        this.availableCustomers.set(list);
        this.filteredCustomers.set(list.slice(0, 5));
      },
      error: () => {},
    });

    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((term) => {
        const searchTerm = (term || '').toLowerCase();
        this.filteredCustomers.set(
          this.availableCustomers()
            .filter(
              (c) =>
                c.name.toLowerCase().includes(searchTerm) ||
                c.email.toLowerCase().includes(searchTerm) ||
                c.mobile.includes(searchTerm),
            )
            .slice(0, 5),
        );
      });
  }

  loadLoanType(id: string | null) {
    // replace with API later
    let loanTypeData!: LoanTypeData;
    this.customerService.getLoadLoanType(id).subscribe({
      next: (res: LoanTypeData) => {
        console.log('Loan Data:', res);
        this.loanTypeData = res;
        this.patchLoanTypeData(this.loanTypeData);
      },
      error: (err: unknown) => {
        console.error('Loan API error', err);
      },
    });
  }

  loadCustomer(id: string | number | null) {
    if (!id) return;
    this.customerService.getnewApplicationCustomer(id).subscribe({
      next: (res) => {
        if (res && res.length > 0) {
          this.applyLoadedCustomer(res[0]);
        } else {
          this.http.get<any>(API_ENDPOINTS.LOAN_APPLICATIONS.BY_LOOKUP(String(id))).subscribe({
            next: (appRes) => {
              if (appRes?.application) {
                this.applyLoadedCustomer(appRes.application);
              }
            },
            error: (err) => console.log('loan app lookup err:', err),
          });
        }
      },
      error: (err: unknown) => {
        console.log('err:', err);
      },
    });
  }

  private applyLoadedCustomer(loaded: any) {
    this.customerData = loaded;
    const aadhaar = this.customerData?.identityVerification?.aadhaar;
    let customerId: string | number = this.customerData?.customerId || '';

    if (aadhaar?.number && !isNaN(Number(aadhaar.number))) customerId = Number(aadhaar.number);

    this.reviewData = {
      id: this.customerData.id,
      customerId: customerId || this.customerData.identityVerification?.pan?.number || '',
    };
    this.patchLoanTypeData(this.customerData.loanTypes || null);
    this.patchCustomerData(this.customerData);
    this.patchBankDetals(this.customerData.bankDetails || null);
    this.patchIdentityData(this.customerData.identityVerification || null);
    this.nomineesBackendData = this.customerData.nominees || [];
    this.guarantorsBackendData = this.customerData.guarantors || [];

    this.customerInfoSignal.set({
      id: this.customerData.id,
      name: this.customerData.personalInformation?.first_name || '',
      mobile: this.customerData.contactInformation?.mobileNumber || '',
      kycStatus: this.customerData.identityVerification?.aadhaar?.verified || '',
    });

    this.buildSteps();
  }

  CustomerData: KycData | null = null;
  patchCustomerData(customerData: KycData | null | undefined) {
    console.log('..............patchCustomerData................#############', customerData);
    const additionalArray = this.customerForm.get(
      'addressDetails.additionalAddresses',
    ) as FormArray;
    additionalArray.clear();
    (customerData?.addressDetails?.additionalAddresses ?? []).forEach(
      (addr: Address, index: number) => {
        const group = this.customerOnboardingFormservice.createSingleAddressForm();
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

    this.customerForm.patchValue({
      personalInformation: {
        first_name: customerData?.personalInformation?.first_name ?? '',
        sur_name: customerData?.personalInformation?.sur_name ?? '',
        fathers_name: customerData?.personalInformation?.fathers_name ?? '',
        mothers_name: customerData?.personalInformation?.mothers_name ?? '',
        gender: customerData?.personalInformation?.gender ?? '',
        dob: customerData?.personalInformation?.dob ?? '',
        age: customerData?.personalInformation?.age ?? '',
        marital_status: customerData?.personalInformation?.marital_status ?? '',
        occupation_type: customerData?.personalInformation?.occupation_type ?? '',
      },

      contactInformation: {
        mobileNumber: customerData?.contactInformation?.mobileNumber ?? '',
        alternateMobile: customerData?.contactInformation?.alternateMobile ?? '',
        email: customerData?.contactInformation?.email ?? '',
      },

      addressDetails: {
        currentSameAsPermanent: customerData?.addressDetails?.currentSameAsPermanent ?? false,
        currentAddress: {
          addressLine1: customerData?.addressDetails?.currentAddress?.addressLine1 ?? '',
          addressLine2: customerData?.addressDetails?.currentAddress?.addressLine2 ?? '',
          country: customerData?.addressDetails?.currentAddress?.country ?? null,
          state: customerData?.addressDetails?.currentAddress?.state ?? null,
          district: customerData?.addressDetails?.currentAddress?.district ?? '',
          pincode: customerData?.addressDetails?.currentAddress?.pincode ?? '',
          landmark: customerData?.addressDetails?.currentAddress?.landmark ?? '',
        },

        permanentAddress: {
          addressLine1: customerData?.addressDetails?.permanentAddress?.addressLine1 ?? '',
          addressLine2: customerData?.addressDetails?.permanentAddress?.addressLine2 ?? '',
          state: customerData?.addressDetails?.permanentAddress?.state ?? null,
          district: customerData?.addressDetails?.permanentAddress?.district ?? '',
          country: customerData?.addressDetails?.permanentAddress?.country ?? null,
          pincode: customerData?.addressDetails?.permanentAddress?.pincode ?? '',
          landmark: customerData?.addressDetails?.permanentAddress?.landmark ?? '',
        },
      },

      employmentInformation: {
        occupation_type: customerData?.employmentInformation?.occupation_type ?? '',
        occupation: customerData?.employmentInformation?.occupation ?? '',
        company_name: customerData?.employmentInformation?.company_name ?? '',
        designation: customerData?.employmentInformation?.designation ?? '',
        total_experience: customerData?.employmentInformation?.total_experience ?? '',
        education_qualification: customerData?.employmentInformation?.education_qualification ?? '',
      },

      financeInformation: {
        grossMonthlyIncome: customerData?.financeInformation?.grossMonthlyIncome ?? '',
        otherMonthlyIncome: customerData?.financeInformation?.otherMonthlyIncome ?? '',
        totalMonthlyExpenses: customerData?.financeInformation?.totalMonthlyExpenses ?? '',
        existingLoan: customerData?.financeInformation?.existingLoan ?? '',
        existingLoanEMI: customerData?.financeInformation?.existingLoanEMI ?? '',
        existingLoanDuration: customerData?.financeInformation?.existingLoanDuration ?? '',
        totalMonthlyIncome: customerData?.financeInformation?.totalMonthlyIncome ?? '',
      },
      loanRequestDetails: {
        productType: customerData?.loanRequestDetails?.productType ?? '',
        requestedAmount: customerData?.loanRequestDetails?.requestedAmount ?? '',
        tenurePreference: customerData?.loanRequestDetails?.tenurePreference ?? '',
        purpose: customerData?.loanRequestDetails?.purpose ?? '',
        pslApplicable: customerData?.loanRequestDetails?.pslApplicable ?? false,
      },

      channelInformation: {
        source: customerData?.channelInformation?.source ?? '',
        branch: customerData?.channelInformation?.branch ?? '',
      },
    });

    if (this.mode() === 'view') {
      this.customerForm.disable();
    } else if (this.mode() === 'edit') {
      //  ALLOW EDITING ONLY CERTAIN SECTIONS (EXAMPLE: PERSONAL + CONTACT)
      this.customerForm.enable();
    } else {
      // this.resetFormState();
    }
  }
  patchBankDetals(bankDetails: bankDetails | null) {
    console.log('.....I am patching data of bankDetails ');
    this.bankDetailsForm.patchValue({
      //  bankDetails: {
      primaryBank: {
        bank_account_number: bankDetails?.primaryBank?.bank_account_number ?? '',
        ifsc_code: bankDetails?.primaryBank?.ifsc_code ?? '',
        bank_name: bankDetails?.primaryBank?.bank_name ?? '',
        branch_name: bankDetails?.primaryBank?.branch_name ?? '',
        account_holder_name: bankDetails?.primaryBank?.account_holder_name ?? '',
        account_type: bankDetails?.primaryBank?.account_type ?? '',
      },
      // }  ,
    });
  }

  patchIdentityData(data: IdentityVerificationType | null) {
    //  const saved = this.formStateService.getKyc();
    console.log('....identity data for patch', data);
    if (data) {
      this.identityForm.patchValue({
        identityVerification: {
          aadhaar: {
            number: data.aadhaar?.number ?? '',
            verified: data.aadhaar?.verified ?? false,
            holderName: data.aadhaar?.holderName ?? '',
          },
          pan: {
            number: data.pan?.number ?? '',
            verified: data.pan?.verified ?? false,
            holderName: data.pan?.holderName ?? '',
          },
        },
      });
    }
    console.log('FORM AFTER PATCH', this.identityForm.getRawValue());
  }

  patchLoanTypeData(loanTypeData: LoanTypeData | null) {
    console.log('.....loantypedata', loanTypeData);
    this.loanTypeForm.patchValue({
      productType: loanTypeData?.productType ?? null,
      loanPurpose: loanTypeData?.loanPurpose ?? null,
      loanAmount: loanTypeData?.loanAmount ?? null,
      branch: loanTypeData?.branch ?? '',
    });
  }

  // loadNomineeData() {

  //   const nomineesArray = this.nomineeForm.get('nominees') as FormArray;

  //   // this.nomineesBackendData=
  //   this.nomineesBackendData.forEach(nominee => {
  //     nomineesArray.push(
  //       this.fb.group({
  //         id: [nominee.id],
  //         name: [nominee.name, Validators.required],
  //         relation: [nominee.relation, Validators.required],
  //         mobile: [nominee.mobile, [Validators.required, Validators.pattern('^[0-9]{10}$')]],
  //         email: [nominee.email, [Validators.email]],
  //         aadhaar: [nominee.aadhaar, Validators.required],
  //         pan: [nominee.pan, Validators.required],
  //         percet: [nominee.percet, Validators.required],
  //       })
  //     );
  //   });
  //   // this.nomineeComponent.loadNominees(nomineesbackendData);
  //   // this.nomineesBackendData = nomineesBackendData;
  // }

  //  loadGuarentnerData() {
  //  const guarantorsArray = this.guarantorForm.get('guarantors') as FormArray;
  //   // guarantorsArray.clear(); // remove any existing entries

  //   // this.guarantorsBackendData=
  //   this.guarantorsBackendData.forEach(guarantors => {
  //     guarantorsArray.push(
  //       this.fb.group({
  //         id: [guarantors.id],
  //         name: [guarantors.name, Validators.required],
  //         relation: [guarantors.relation, Validators.required],
  //         mobile: [guarantors.mobile, [Validators.required, Validators.pattern('^[0-9]{10}$')]],
  //         email: [guarantors.email, [Validators.email]],
  //         aadhaar: [guarantors.aadhaar, Validators.required],
  //         pan: [guarantors.pan, Validators.required],
  //         // percet: [nominee.percet, Validators.required],
  //       })
  //     );
  //   });
  //   // this.nomineeComponent.loadNominees(nomineesbackendData);
  //   // this.nomineesBackendData = nomineesBackendData;
  // }
  // ===========

  // onNomineesChange(updated: Nominee[]) {
  //   console.log('Parent received:', updated);
  // this.nomineesbackendData.set([...updated]);  // immutable update
  // }
  onNomineesChange(data: Nominee[]) {
    this.nomineesBackendData = [...data];
  }

  onGuarantorsChange(data: Guarantor[]) {
    this.guarantorsBackendData = [...data];
  }
  // @ViewChild(NomineeDetailsComponent)
  // nomineeComponent!: NomineeDetailsComponent;

  setFormState(mode: Mode, id: string | null | number) {
    const forms = [
      this.loanTypeForm,
      this.nomineeForm,
      this.guarantorForm,
      this.identityForm,
      this.customerForm,
      this.loanDetailsForm,
      this.bankDetailsForm,
    ];

    const isCreate = mode === 'create' && !!id;
    const isEdit = mode === 'edit' && !!id;
    const isView = mode === 'view';

    if (isView) {
      forms.forEach((f) => f?.disable());
      return;
    }

    if (isCreate || isEdit) {
      forms.forEach((f) => f?.enable());
    }
  }

  // /ViewChild('loanDetails', { static: true }) loanDetails!: LoanDetailsComponent;
  nextStep() {
    //  const customerData = this.patchCustomerData; // fetched KYC from DB

    const payload: LoanPayload = {
      id: this.reviewData.id,
      customerId:
        Number(this.reviewData?.identityVerification?.aadhaar?.number) ||
        this.reviewData?.identityVerification?.pan?.number ||
        null,

      ...this.customerForm.getRawValue(), // updates from form
      // Loan-specific
      loanTypes: this.loanTypeForm.getRawValue(),
      loanDetails: this.loanDetailsForm.getRawValue(),
      bankDetails: this.bankDetailsForm.getRawValue(),
      nominees: (this.nomineeForm.get('nominees') as FormArray).getRawValue(),
      guarantors: (this.guarantorForm.get('guarantors') as FormArray).getRawValue(),
      // identityVerification: this.identityForm.getRawValue() // overwrite if changed
    };

    this.reviewData = {
      ...payload,
      ...this.identityForm.getRawValue(), // override with new
    };

    const current = this.activeStep();
    if (current < this.steps().length - 1) {
      this.activeStep.set(current + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  prevStep() {
    console.log('Stepper prevStep called');
    const current = this.activeStep();
    if (current > 0) {
      this.activeStep.set(current - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  title = computed(() => {
    const currentMode = this.mode();
    if (currentMode === 'edit') return 'Edit Application';
    if (currentMode === 'view') return 'View Application';
    return 'New Application';
  });

  goBack() {
    this.router.navigate(['../dashboard'], { relativeTo: this.route });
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
