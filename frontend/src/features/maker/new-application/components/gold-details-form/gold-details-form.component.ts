import { ChangeDetectionStrategy, inject } from '@angular/core';
import { Component, Input, Output, EventEmitter, OnInit, signal } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
  FormControl,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { CardComponent } from '../../../../../shared/components/molecules/cards/card.component';
import { ButtonComponent } from '../../../../../shared/components/atomic/buttons/button.component';
import { UploadinputComponent } from '../../../../../shared/components/atomic/uploadinput/uploadinput.component';
import { DropdownComponent } from '../../../../../shared/components/atomic/dropdowns/dropdown.component';
import { InputboxComponent } from '../../../../../shared/components/atomic/inputbox/inputbox.component';
import { IMAGES } from '../../../../../utils/images.constants';
import { CustomerService } from '../../../../../shared/services/customer.service';
export interface Appraiser {
  appraiserId: string;
  firstName: string;
  middleName: string;
  lastName: string;
  contact: string;
  experience: string;
  certification: string;
}

export interface GoldArticleItem {
  ornament: string;
  pieces: number;
  purity: string;
  grossWeight: number;
  stoneWeight: number;
  hallMarkNumber: string;
  insuranceProvider: string;
  netWeight: number;
  marketValue: number;
  note: string;
}

export interface GoldDetailsFormPayload {
  items: GoldArticleItem[];
  vault: {
    packet: string;
    location: string;
  };
  appraiser: Appraiser | null;
  goldRates: {
    rate24K: number;
    rate22K: number;
    rate18K: number;
  };
}

interface FieldConfig {
  label: string;
  placeholder?: string;
  key: string;
  type: string;
  disable?: boolean | string;
  options?: { label: string; value: string }[];
  validators?: string[];
}

export const APPRAISER_CONFIG = {
  title: 'SELECTED APPRAISER',
  fields: [
    { label: 'APPRAISER ID', key: 'id' },
    { label: 'FIRST NAME', key: 'firstName' },
    { label: 'MIDDLE NAME', key: 'middleName' },
    { label: 'LAST NAME', key: 'lastName' },
    { label: 'CONTACT NUMBER', key: 'contact' },
    { label: 'EXPERIENCE', key: 'experience' },
    { label: 'CERTIFICATION', key: 'certification' },
  ],
};

@Component({
  selector: 'app-gold-article-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardComponent,
    ButtonComponent,
    UploadinputComponent,
    DropdownComponent,
    InputboxComponent,
  ],
  templateUrl: './gold-details-form.component.html',
  styleUrl: './gold-details-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GoldDetailsFormComponent implements OnInit {
  @Input() parentForm?: FormGroup; // optional now
  @Output() formSubmit = new EventEmitter<GoldDetailsFormPayload>();
  form!: FormGroup;
  items!: FormArray;
  vault!: FormGroup;
  avatarControl = new FormControl<File | null>(null);
  private service = inject(CustomerService);
  img = IMAGES;
  internalForm!: FormGroup; // fallback
  private fb = new FormBuilder();
  config = APPRAISER_CONFIG;
  searchId = signal('');
  selectedAppraiser = signal<Appraiser | null>(null);
  loading = signal(false);
  searchAttempted = signal(false);

  private router = inject(Router);
  private route = inject(ActivatedRoute, { optional: true });

  goldRate24K = 0;
  goldRate22K = 0;
  goldRate18K = 0;

  totalAmount = signal<number>(0);
  totalNetWeight = signal<number>(0);
  totalArticles = signal<number>(0);
  ltvConfig = {
    '24': 0.75, // 75%
    '22': 0.7, // 70%
    '18': 0.65, // 65%
  };

  haircutConfig = {
    stoneDeduction: 1.0, // already deducted
    riskMargin: 0.98, // 2% safety margin
  };

  fields = signal<FieldConfig[]>([]);

  ngOnInit(): void {
    this.loadFields();
    this.fetchGoldRates();

    if (this.parentForm) {
      this.initFormInParent();
    } else {
      this.initInternalForm();
    }
    this.ensureOneItem();
  }

  fetchGoldRates(): void {
    this.service.getGoldRate().subscribe({
      next: (res) => {
        if (res && res.length > 0) {
          const latest = res[0];
          this.goldRate24K = latest.rate24K;
          this.goldRate22K = latest.rate22K;
          this.goldRate18K = latest.rate18K;
          // Trigger recalculation for all existing items if needed
          this.items.controls.forEach((item) => this.triggerCalculation(item));
        }
      },
      error: (err) => {
        console.error('Failed to fetch gold rates', err);
        // Fallback to previous defaults just in case
        this.goldRate24K = 6250;
        this.goldRate22K = 5729;
        this.goldRate18K = 4687;
      },
    });
  }
  loactionOptions = [
    { label: 'Main Vault - Shelf A', value: 'MV-SA' },
    { label: 'Main Vault - Shelf B', value: 'MV-SB' },
    { label: 'Main Vault - Shelf C', value: 'MV-SC' },
  ];

  //  Backend config
  loadFields(): void {
    this.fields.set([
      {
        label: 'Ornament Type',
        key: 'ornament',
        type: 'select',
        options: [
          { label: 'Ring', value: 'ring' },
          { label: 'Chain', value: 'chain' },
          { label: 'Bangle', value: 'bangle' },
          { label: 'Necklace', value: 'necklace' },
          { label: 'Earrings', value: 'earrings' },
          { label: 'Coins', value: 'coins' },
          { label: 'Other', value: 'other' },
        ],
        placeholder: 'Select type',
      },

      { label: 'Number of Pieces', key: 'pieces', type: 'number', placeholder: 'Enter count' },

      {
        label: 'Purity (Karat)',
        key: 'purity',
        type: 'select',
        options: [
          { label: '18K', value: '18' },
          { label: '22K', value: '22' },
          { label: '24K', value: '24' },
        ],
        validators: ['required'],
        placeholder: 'Select Purity',
      },

      { label: 'Gross Weight (grams)', key: 'grossWeight', type: 'number', placeholder: '0.00' },
      {
        label: 'Stones/Impurities (grams)',
        key: 'stoneWeight',
        type: 'number',
        placeholder: '0.00',
      },

      { label: 'Hall Mark Number', key: 'hallMarkNumber', type: 'text', placeholder: 'eg.24K999' },
      {
        label: 'Insurance Provider',
        key: 'insuranceProvider',
        type: 'select',
        options: [
          { label: 'LIC', value: 'LIC' },
          { label: 'SBI', value: 'SBI' },
          { label: 'HDFC', value: 'HDFC' },
          { label: 'ICICI', value: 'ICICI' },
        ],
        placeholder: 'eg: LIC',
      },
      { label: 'Description & Notes', key: 'netWeight', type: 'view', disable: true },
      { label: 'Description & Notes', key: 'marketValue', type: 'view', disable: true },

      { label: 'Description & Notes', key: 'note', type: 'textarea' },
      { label: 'Front', key: 'frontImage', type: 'image' },
      { label: 'Back', key: 'backImage', type: 'image' },
      { label: 'Hallmark', key: 'hallmarkImage', type: 'image' },
      { label: 'Details', key: 'detailImage', type: 'image' },
    ]);
  }

  //  Attach to parent form
  initFormInParent(): void {
    this.form = this.parentForm as FormGroup;

    if (!this.form.get('items')) {
      this.form.addControl('items', this.fb.array([]));
    }

    if (!this.form.get('vault')) {
      this.form.addControl(
        'vault',
        this.fb.group({
          packet: [''],
          location: [''],
        }),
      );
    }

    this.items = this.form.get('items') as FormArray;
    this.vault = this.form.get('vault') as FormGroup;
  }

  initInternalForm(): void {
    this.form = this.fb.group({
      items: this.fb.array([]),
      vault: this.fb.group({
        packet: [''],
        location: [''],
      }),
    });

    this.items = this.form.get('items') as FormArray;
    this.vault = this.form.get('vault') as FormGroup;
  }

  ensureOneItem(): void {
    if (this.items.length === 0) {
      this.items.push(this.createItem());
    }
  }

  createItem(): FormGroup {
    const group = this.fb.group({});
    this.fields().forEach((field) => {
      group.addControl(field.key, this.fb.control('', this.mapValidators(field.validators)));
    });

    // group.addControl('netWeight', this.fb.control(0));
    // group.addControl('marketValue', this.fb.control(0));

    return group;
  }

  mapValidators(validators: string[] = []) {
    const rules = [];
    if (validators.includes('required')) rules.push(Validators.required);
    return rules;
  }

  addItem(): void {
    this.items.push(this.createItem());
    this.calculateSummary();
  }

  removeItem(index: number): void {
    if (this.items.length === 1) return; //  prevent empty form

    this.items.removeAt(index);
    this.calculateSummary();
  }

  //  Calculation Logic

  triggerCalculation(group: FormGroup | AbstractControl): void {
    console.log(group);
    setTimeout(() => {
      const gross = Number(group.get('grossWeight')?.value) || 0;
      const stone = Number(group.get('stoneWeight')?.value) || 0;
      const purity = group.get('purity')?.value;
      const netWeight = gross - stone;

      let rate = 0;
      if (purity === '24') {
        rate = this.goldRate24K;
      } else if (purity === '22') {
        rate = this.goldRate22K;
      } else if (purity === '18') {
        rate = this.goldRate18K;
      }

      const marketValue = netWeight * rate;

      let ltv = 0;
      if (purity === '24') {
        ltv = this.ltvConfig['24'];
      } else if (purity === '22') {
        ltv = this.ltvConfig['22'];
      } else if (purity === '18') {
        ltv = this.ltvConfig['18'];
      }

      const eligibleLoan = marketValue * ltv * this.haircutConfig.riskMargin;

      group.patchValue(
        {
          netWeight: this.round(netWeight),
          marketValue: this.round(marketValue),
          eligibleLoan: this.round(eligibleLoan),
        },
        { emitEvent: false },
      );

      this.calculateSummary();
    });
  }

  calculateSummary(): void {
    let totalAmount = 0;
    let totalWeight = 0;

    this.items.controls.forEach((group) => {
      totalAmount += Number(group.get('marketValue')?.value) || 0;
      totalWeight += Number(group.get('netWeight')?.value) || 0;
    });

    this.totalAmount.set(this.round(totalAmount));
    this.totalNetWeight.set(this.round(totalWeight));
    this.totalArticles.set(this.items.length);
  }

  round(value: number): number {
    return Math.round(value * 100) / 100;
  }

  getItemGroup(index: number): FormGroup {
    return this.items.at(index) as FormGroup;
  }

  toggleLoading() {
    console.log('........generate id ');
  }
  submit(): void {
    const rawValue = this.form.getRawValue();
    const payload: GoldDetailsFormPayload = {
      ...rawValue,
      appraiser: this.selectedAppraiser(),
      goldRates: {
        rate24K: this.goldRate24K,
        rate22K: this.goldRate22K,
        rate18K: this.goldRate18K,
      },
    };
    console.log(payload);
    this.formSubmit.emit(payload);
  }

  onSearch() {
    const appraiserId = this.searchId();
    if (!appraiserId) return;
    this.loading.set(true);
    this.searchAttempted.set(true);
    this.service.getAppraiserById(appraiserId).subscribe((res) => {
      console.log('......appraiser', res);
      this.selectedAppraiser.set(res || null);
      this.loading.set(false);
    });
  }

  onSearchInputChange(value: string) {
    this.searchId.set(value);
    this.searchAttempted.set(false);
    this.selectedAppraiser.set(null);
  }
}
