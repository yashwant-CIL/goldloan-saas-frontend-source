import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { InputboxComponent } from '../../../../shared/components/atomic/inputbox/inputbox.component';
import { ToggleswitchComponent } from '../../../../shared/components/atomic/toggleswitch/toggleswitch.component';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import {
  DropdownComponent,
  DropdownOption,
} from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { CheckboxComponent } from '../../../../shared/components/atomic/checkbox/checkbox.component';
import { LoanWizardStateService, PenalSlabPayload } from '../../services/loan-wizard-state.service';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  selector: 'app-penal-configuration',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    CardComponent,
    InputboxComponent,
    ToggleswitchComponent,
    ButtonComponent,
    DropdownComponent,
    CheckboxComponent,
  ],
  templateUrl: './penal-configuration.component.html',
  styleUrl: './penal-configuration.component.scss',
})
export class PenalConfigurationComponent implements OnInit {
  private fb = inject(FormBuilder);
  private stateService = inject(LoanWizardStateService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);

  penalForm!: FormGroup;
  slabForm!: FormGroup;

  // Modal State
  isSlabModalOpen = false;
  editingSlabId: string | null = null;

  // List of Slabs
  slabs: PenalSlabPayload[] = [
    {
      id: '1',
      name: 'Early Overdue',
      code: 'SLAB_001',
      loanTypes: ['New', 'Renewal'],
      overdueRange: '1 - 30 days',
      amountRange: '₹1,000 - ₹50,000',
      interestRate: '12%',
      interestType: 'Reducing',
      compounding: 'Monthly compounding',
    },
    {
      id: '2',
      name: 'Medium Overdue',
      code: 'SLAB_002',
      loanTypes: ['All Types'],
      overdueRange: '31 - 60 days',
      amountRange: '₹1,000 - ₹100,000',
      interestRate: '18%',
      interestType: 'Reducing',
      compounding: 'Daily compounding',
    },
    {
      id: '3',
      name: 'High Overdue',
      code: 'SLAB_003',
      loanTypes: ['All Types'],
      overdueRange: '60+ days',
      amountRange: 'Any Amount',
      interestRate: '24%',
      interestType: 'Flat',
      compounding: 'Monthly compounding',
    },
  ];

  // Dropdown Options
  calculationMethodOptions = [
    { label: 'Reducing Balance', value: 'Reducing Balance' },
    { label: 'Flat Rate', value: 'Flat Rate' },
  ];
  applyOnOptions = [
    { label: 'Total Outstanding', value: 'Total Outstanding' },
    { label: 'Principal Amount', value: 'Principal Amount' },
    { label: 'Overdue Amount', value: 'Overdue Amount' },
  ];
  feeTypeOptions = [
    { label: 'Fixed', value: 'Fixed' },
    { label: 'Percentage', value: 'Percentage' },
  ];
  frequencyOptions = [
    { label: 'One-time', value: 'One-time' },
    { label: 'Monthly', value: 'Monthly' },
    { label: 'Quarterly', value: 'Quarterly' },
    { label: 'Annually', value: 'Annually' },
  ];
  triggerConditionOptions = [
    { label: 'Overdue Days', value: 'Overdue Days' },
    { label: 'Overdue Amount', value: 'Overdue Amount' },
  ];
  roundingMethodOptions = [
    { label: 'Nearest', value: 'Nearest' },
    { label: 'Up', value: 'Up' },
    { label: 'Down', value: 'Down' },
  ];
  roundingUnitOptions = [
    { label: '1', value: '1' },
    { label: '10', value: '10' },
    { label: '0.01', value: '0.01' },
    { label: '0.1', value: '0.1' },
  ];
  agencyTypeOptions = [
    { label: 'Internal Collection', value: 'Internal Collection' },
    { label: 'External Agency', value: 'External Agency' },
  ];
  taxGroupOptions: DropdownOption[] = [
    { label: 'GST 18%', value: 'gst_18' },
    { label: 'VAT 5%', value: 'vat_5' },
    { label: 'No Tax', value: 'none' },
  ];
  interestTypeOptions = [
    { label: 'Reducing', value: 'Reducing' },
    { label: 'Flat', value: 'Flat' },
  ];
  compoundingOptions = [
    { label: 'Daily compounding', value: 'Daily compounding' },
    { label: 'Weekly compounding', value: 'Weekly compounding' },
    { label: 'Monthly compounding', value: 'Monthly compounding' },
  ];

  ngOnInit(): void {
    this.initForm();
    this.initSlabForm();

    const savedData = this.stateService.getPenalInformationData();
    if (savedData) {
      this.penalForm.patchValue(savedData);
      if (savedData.slabs) {
        this.slabs = [...savedData.slabs];
      }
    }
  }

  private initForm() {
    this.penalForm = this.fb.group({
      general: this.fb.group({
        enablePenalInterest: [true],
        calculationMethod: ['Reducing Balance', Validators.required],
        applyOn: ['Total Outstanding', Validators.required],
        gracePeriod: ['7', Validators.required],
        interestCap: ['24'],
        effectiveSince: ['2024-01-01', Validators.required],
        glAccount: [''],
        taxGroup: [null],
        minPenalAmount: [''],
        roundingMethod: ['Nearest'],
        roundingUnit: ['1'],
      }),
      overdue: this.fb.group({
        enable: [true],
        minAmount: ['1000'],
        chargeType: ['Fixed'],
        chargeAmount: ['500'],
        frequency: ['One-time'],
        notes: ['Applied after grace period expires.'],
        glAccount: [''],
        taxGroup: [null],
        applicableLoanTypes: this.fb.group({
          new: [true],
          renewal: [true],
          partPayment: [false],
          foreclosure: [false],
        }),
      }),
      legal: this.fb.group({
        enable: [false],
        triggerCondition: ['Overdue Days'],
        triggerValue: [''],
        feeType: ['Fixed'],
        feeAmount: [''],
        maxCap: [''],
        exemptLoanTypes: [''],
        exemptCategories: [''],
        notes: [''],
        glAccount: [''],
        taxGroup: [null],
      }),
      collection: this.fb.group({
        enable: [false],
        feeType: ['Fixed'],
        amount: [''],
        frequency: ['One-time'],
        agencyType: ['Internal Collection'],
        triggerDays: [''],
        notes: [''],
        exemptLoanTypes: this.fb.group({
          personal: [false],
          vehicle: [false],
        }),
        exemptCategories: this.fb.group({
          senior: [false],
          premium: [false],
        }),
      }),
      chequeBounce: this.fb.group({
        cheque: this.fb.group({
          enable: [false],
          feeType: ['Fixed'],
          amount: [''],
          maxBounces: [''],
          maxCharges: [''],
          glAccount: [''],
          taxGroup: [null],
        }),
        recurring: this.fb.group({
          enable: [false],
          feeType: ['Fixed'],
          amount: [''],
          retryAttempts: [''],
          notificationFee: [''],
          glAccount: [''],
          taxGroup: [null],
        }),
        notes: [''],
      }),
    });
  }

  private initSlabForm() {
    this.slabForm = this.fb.group({
      name: ['', Validators.required],
      code: ['', Validators.required],
      loanTypes: [[], Validators.required],
      overdueRange: ['', Validators.required],
      amountRange: ['', Validators.required],
      interestRate: ['', Validators.required],
      interestType: ['Reducing', Validators.required],
      compounding: ['Monthly compounding', Validators.required],
    });
  }

  // Getters for form groups
  get generalGroup() {
    return this.penalForm.get('general') as FormGroup;
  }
  get overdueGroup() {
    return this.penalForm.get('overdue') as FormGroup;
  }
  get legalGroup() {
    return this.penalForm.get('legal') as FormGroup;
  }
  get collectionGroup() {
    return this.penalForm.get('collection') as FormGroup;
  }
  get chequeBounceGroup() {
    return this.penalForm.get('chequeBounce') as FormGroup;
  }

  // Modal Handlers
  openAddSlabModal() {
    this.editingSlabId = null;
    this.slabForm.reset({
      interestType: 'Reducing',
      compounding: 'Monthly compounding',
    });
    this.isSlabModalOpen = true;
  }

  openEditSlabModal(slab: PenalSlabPayload) {
    this.editingSlabId = slab.id;
    this.slabForm.patchValue(slab);
    this.isSlabModalOpen = true;
  }

  closeSlabModal() {
    this.isSlabModalOpen = false;
    this.editingSlabId = null;
  }

  saveSlab() {
    if (this.slabForm.invalid) {
      this.slabForm.markAllAsTouched();
      return;
    }

    const slabData = this.slabForm.value;
    if (this.editingSlabId) {
      // Update existing
      this.slabs = this.slabs.map((s) =>
        s.id === this.editingSlabId ? { ...slabData, id: this.editingSlabId } : s,
      );
    } else {
      // Add new
      const newSlab: PenalSlabPayload = {
        ...slabData,
        id: Date.now().toString(),
      };
      this.slabs = [...this.slabs, newSlab];
    }

    this.closeSlabModal();
  }

  deleteSlab(slab: PenalSlabPayload) {
    if (confirm('Are you sure you want to delete this slab?')) {
      this.slabs = this.slabs.filter((s) => s.id !== slab.id);
    }
  }

  getErrorMessage(groupName: string, controlName: string): string {
    const group = this.penalForm.get(groupName) as FormGroup;
    const control = group?.get(controlName);

    if (!control || !control.touched || !control.invalid) return '';

    if (control.errors?.['required']) return 'This field is required';
    return 'Invalid value';
  }

  // Preview Helpers
  getFormattedValue(amount: string | number | null | undefined, type: string): string {
    if (!amount) return 'Not Set';
    if (type === 'Percentage') return `${amount}%`;
    return `₹${amount}`;
  }

  get totalFixedCharges(): number {
    let total = 0;
    const overdue = this.overdueGroup.value;
    if (overdue.enable && overdue.chargeType === 'Fixed')
      total += Number(overdue.chargeAmount) || 0;

    const legal = this.legalGroup.value;
    if (legal.enable && legal.feeType === 'Fixed') total += Number(legal.feeAmount) || 0;

    const collection = this.collectionGroup.value;
    if (collection.enable && collection.feeType === 'Fixed')
      total += Number(collection.amount) || 0;

    const cb = this.chequeBounceGroup.value;
    if (cb.cheque.enable && cb.cheque.feeType === 'Fixed') total += Number(cb.cheque.amount) || 0;
    if (cb.recurring.enable && cb.recurring.feeType === 'Fixed')
      total += Number(cb.recurring.amount) || 0;

    return total;
  }

  onSave() {
    if (this.penalForm.valid) {
      const payload = {
        ...this.penalForm.value,
        slabs: this.slabs,
      };
      this.stateService.setPenalInformationData(payload);
      console.log('Penal Configuration Saved:', payload);

      // Navigate to next page
      this.router.navigate(['../preclosure'], { relativeTo: this.route });
    } else {
      this.penalForm.markAllAsTouched();
      this.toast.error('Please fill all required fields');
    }
  }

  onCancel() {
    if (confirm('Are you sure you want to cancel? Unsaves changes will be lost.')) {
      this.ngOnInit(); // Reload from state
    }
  }

  onSaveDraft() {
    this.onSave();
  }

  onSubmitApproval() {
    this.onSave();
  }

  onActivate() {
    this.onSave();
  }
}
