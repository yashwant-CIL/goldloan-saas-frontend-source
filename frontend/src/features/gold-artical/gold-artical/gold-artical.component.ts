import { ChangeDetectionStrategy, inject } from '@angular/core';
import { Component, Input, OnInit, signal } from '@angular/core';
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
import { CardComponent } from '../../../shared/components/molecules/cards/card.component';
import { ButtonComponent } from '../../../shared/components/atomic/buttons/button.component';
import { IMAGES } from '../../../utils/images.constants';
import { UploadinputComponent } from '../../../shared/components/atomic/uploadinput/uploadinput.component';
import { DropdownComponent } from '../../../shared/components/atomic/dropdowns/dropdown.component';
import { InputboxComponent } from '../../../shared/components/atomic/inputbox/inputbox.component';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { API_ENDPOINTS } from '../../../app/core/api/api.config';
import { GoldArticalService } from '../../../shared/services/gold-artical.service';
import { ToastService } from '../../../shared/services/toast.service';

interface FieldConfig {
  label: string;
  placeholder?: string;
  key: string;
  type: string;
  disable?: boolean | string;
  options?: { label: string; value: string }[];
  validators?: string[];
}

@Component({
  selector: 'app-gold-artical',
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
  templateUrl: './gold-artical.component.html',
  styleUrl: './gold-artical.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GoldArticalComponent implements OnInit {
  @Input() parentForm?: FormGroup; // optional now
  form!: FormGroup;
  items!: FormArray;
  vault!: FormGroup;
  avatarControl = new FormControl<File | null>(null);

  img = IMAGES;
  internalForm!: FormGroup; // fallback
  private fb = new FormBuilder();

  private router = inject(Router);
  private route = inject(ActivatedRoute, { optional: true });
  private http = inject(HttpClient);
  private goldArticalService = inject(GoldArticalService);
  private toastService = inject(ToastService);

  goldRate24K = 6250;
  goldRate22K = 5729;

  totalAmount = signal<number>(0);
  totalNetWeight = signal<number>(0);
  totalArticles = signal<number>(0);
  ltvConfig = {
    '24': 0.75, // 75%
    '22': 0.7, // 70%
  };

  haircutConfig = {
    stoneDeduction: 1.0, // already deducted
    riskMargin: 0.98, // 2% safety margin
  };

  fields = signal<FieldConfig[]>([]);

  ngOnInit(): void {
    this.loadFields();
    this.fetchLiveRates();

    if (this.parentForm) {
      this.initFormInParent();
    } else {
      this.initInternalForm();
    }
    this.ensureOneItem();
  }

  private fetchLiveRates(): void {
    this.http.get<any>(API_ENDPOINTS.GOLD_RATES.LATEST).subscribe({
      next: (res) => {
        const latest = res?.latest ?? res?.goldRates?.[0];
        if (latest) {
          this.goldRate24K = Number(latest.rate24K ?? this.goldRate24K);
          this.goldRate22K = Number(latest.rate22K ?? this.goldRate22K);
          this.items?.controls.forEach((ctrl) => this.triggerCalculation(ctrl));
        }
      },
      error: () => {},
    });
  }
  loactionOptions = [
    { label: 'Mumbai', value: 'MU' },
    { label: 'Pune', value: 'PUN' },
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
        ],
        placeholder: 'Select type',
      },

      { label: 'Number of Pieces', key: 'pieces', type: 'number', placeholder: 'Enter count' },

      {
        label: 'Purity (Karat)',
        key: 'purity',
        type: 'select',
        options: [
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

      { label: 'hall mark number', key: 'hallMarkNumber', type: 'text', placeholder: 'eg.24K999' },
      {
        label: 'Product / Scheme',
        key: 'productScheme',
        type: 'select',
        options: [
          { label: 'Standard Gold Loan (75% LTV)', value: 'standard_75' },
          { label: 'Conservative Gold Loan (70% LTV)', value: 'conservative_70' },
          { label: 'High Value Gold Loan (65% LTV)', value: 'high_value_65' },
          { label: 'Special Scheme Gold Loan (72% LTV)', value: 'special_72' },
        ],
        placeholder: 'eg:Standard Gold Loan (75% LTV)',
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
      }

      const marketValue = netWeight * rate;

      let ltv = 0;
      if (purity === '24') {
        ltv = this.ltvConfig['24'];
      } else if (purity === '22') {
        ltv = this.ltvConfig['22'];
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
    const raw = {
      ...this.form.getRawValue(),
      goldRate24K: this.goldRate24K,
      goldRate22K: this.goldRate22K,
    };
    this.goldArticalService.saveAppraisal(raw).subscribe({
      next: (res) => {
        this.toastService.success('Appraisal Saved', {
          description: `Valuation ${res?.appraisalCode || ''} & packet ${res?.packetId || ''} recorded.`,
        });
        if (this.route?.parent) {
          this.router.navigate(['../gold-appraiser-review'], { relativeTo: this.route });
        } else {
          this.router.navigate(['/gold-appraiser/gold-appraiser-review']);
        }
      },
      error: () => {
        this.toastService.error('Save Failed', {
          description: 'Could not save gold appraisal. Please verify fields and retry.',
        });
      },
    });
  }
}
