import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { InputboxComponent } from '../../../../shared/components/atomic/inputbox/inputbox.component';
import { ToggleswitchComponent } from '../../../../shared/components/atomic/toggleswitch/toggleswitch.component';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import {
  DropdownComponent,
  DropdownOption,
} from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { CheckboxComponent } from '../../../../shared/components/atomic/checkbox/checkbox.component';
import { SchemeWizardStateService } from '../../services/scheme-wizard-state.service';
import { ToastService } from '../../../../shared/services/toast.service';

interface Slab {
  id: string;
  name: string;
  code: string;
  loanTypes: string[];
  overdueRange: string;
  amountRange: string;
  interestRate: string;
  interestType: string;
  compounding: string;
}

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
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private stateService = inject(SchemeWizardStateService);
  private toast = inject(ToastService);

  // Form Models
  searchScheme: string = '';

  config = {
    enablePenalInterest: true,
    calculationMethod: 'Reducing Balance',
    applyOn: 'Total Outstanding',
    gracePeriod: '7',
    interestCap: '24',
    effectiveSince: '2024-01-01',
    // New fields
    glAccount: '',
    minPenalAmount: '',
    taxGroup: null,
    roundingMethod: 'Nearest',
    roundingUnit: '1',
  };

  overdueConfig = {
    enable: true,
    minAmount: '1000',
    chargeType: 'Fixed',
    chargeAmount: '500',
    frequency: 'One-time',
    notes:
      'Applied after grace period expires. Waiver possible for first-time defaulters upon management approval.',
    // New fields for overdue
    glAccount: '',
    taxGroup: null,
  };

  loanTypes = {
    new: true,
    renewal: true,
    partPayment: false,
    foreclosure: false,
  };

  legalConfig = {
    enable: false,
    triggerCondition: 'Overdue Days',
    triggerValue: '',
    feeType: 'Fixed',
    feeAmount: '',
    maxCap: '',
    exemptLoanTypes: '',
    exemptCategories: '',
    notes: '',
    // New fields
    glAccount: '',
    taxGroup: null,
  };

  collectionConfig = {
    enable: false,
    feeType: 'Fixed',
    amount: '',
    frequency: 'One-time',
    agencyType: 'Internal Collection',
    triggerDays: '',
    exemptLoanTypes: {
      personal: false,
      vehicle: false,
    },
    exemptCategories: {
      senior: false,
      premium: false,
    },
    notes: '',
  };

  chequeBounceConfig = {
    cheque: {
      enable: false,
      feeType: 'Fixed',
      amount: '',
      maxBounces: '',
      maxCharges: '',
      glAccount: '',
      taxGroup: null,
    },
    recurring: {
      enable: false,
      feeType: 'Fixed',
      amount: '',
      retryAttempts: '',
      notificationFee: '',
      glAccount: '',
      taxGroup: null,
    },
    notes: '',
  };

  taxGroupOptions: DropdownOption[] = [
    { label: 'GST 18%', value: 'gst_18' },
    { label: 'VAT 5%', value: 'vat_5' },
    { label: 'No Tax', value: 'none' },
  ];

  slabs: Slab[] = [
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
  subFrequencyOptions = [
    { label: 'Daily', value: 'Daily' },
    { label: 'Weekly', value: 'Weekly' },
    { label: 'Monthly', value: 'Monthly' },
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

  ngOnInit(): void {
    const saved = this.stateService.getPenalInformationData();
    if (saved) {
      if (saved.general && typeof saved.general === 'object') Object.assign(this.config, saved.general);
      if (saved.overdue && typeof saved.overdue === 'object') Object.assign(this.overdueConfig, saved.overdue);
      if (saved.legal && typeof saved.legal === 'object') Object.assign(this.legalConfig, saved.legal);
      if (saved.collection && typeof saved.collection === 'object') Object.assign(this.collectionConfig, saved.collection);
      if (saved.chequeBounce && typeof saved.chequeBounce === 'object') Object.assign(this.chequeBounceConfig, saved.chequeBounce);
      if (Array.isArray(saved.slabs)) this.slabs = [...saved.slabs];
    }
  }

  // Helper to format values for preview
  getFormattedValue(amount: string | number | null | undefined, type: string): string {
    if (!amount) return 'Not Set';
    if (type === 'Percentage') return `${amount}%`;
    return `₹${amount}`;
  }

  // Calculate total fixed charges for preview
  get totalFixedCharges(): number {
    let total = 0;

    // Overdue
    if (
      this.overdueConfig.enable &&
      this.overdueConfig.chargeType === 'Fixed' &&
      this.overdueConfig.chargeAmount
    ) {
      total += Number(this.overdueConfig.chargeAmount) || 0;
    }

    // Legal
    if (
      this.legalConfig.enable &&
      this.legalConfig.feeType === 'Fixed' &&
      this.legalConfig.feeAmount
    ) {
      total += Number(this.legalConfig.feeAmount) || 0;
    }

    // Collection
    if (
      this.collectionConfig.enable &&
      this.collectionConfig.feeType === 'Fixed' &&
      this.collectionConfig.amount
    ) {
      total += Number(this.collectionConfig.amount) || 0;
    }

    // Cheque Bounce
    if (
      this.chequeBounceConfig.cheque.enable &&
      this.chequeBounceConfig.cheque.feeType === 'Fixed' &&
      this.chequeBounceConfig.cheque.amount
    ) {
      total += Number(this.chequeBounceConfig.cheque.amount) || 0;
    }

    // Recurring
    if (
      this.chequeBounceConfig.recurring.enable &&
      this.chequeBounceConfig.recurring.feeType === 'Fixed' &&
      this.chequeBounceConfig.recurring.amount
    ) {
      total += Number(this.chequeBounceConfig.recurring.amount) || 0;
    }

    return total;
  }

  onSearch() {
    if (this.searchScheme?.trim()) {
      this.toast.info(`Filtering slabs for ${this.searchScheme.trim()}`);
    }
  }

  onSave() {
    this.stateService.setPenalInformationData({
      general: this.config,
      overdue: this.overdueConfig,
      legal: this.legalConfig,
      collection: this.collectionConfig,
      chequeBounce: this.chequeBounceConfig,
      slabs: this.slabs,
    });
    this.toast.success('Penal configuration saved.');
    void this.router.navigate(['../scheme-preclosure'], { relativeTo: this.route });
  }

  addSlab() {
    const nextNum = this.slabs.length + 1;
    this.slabs = [
      ...this.slabs,
      {
        id: Date.now().toString(),
        name: `Slab Tier ${nextNum}`,
        code: `SLAB_00${nextNum}`,
        loanTypes: ['All Types'],
        overdueRange: '60+ days',
        amountRange: 'Any Amount',
        interestRate: '18%',
        interestType: 'Reducing',
        compounding: 'Monthly compounding',
      },
    ];
  }

  editSlab(slab: Slab) {
    this.toast.info(`Editing slab ${slab.code}`);
  }

  deleteSlab(slab: Slab) {
    this.slabs = this.slabs.filter((s) => s.id !== slab.id);
    this.toast.success(`Removed slab ${slab.code}`);
  }

  onCancel() {
    this.ngOnInit();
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
