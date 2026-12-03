import { AfterViewInit, Component, inject, Input, OnInit } from '@angular/core';
import {
  FormGroup,
  FormControl,
  FormArray,
  Validators,
  ControlContainer,
  FormGroupDirective,
  AbstractControl,
  ValidatorFn,
  ReactiveFormsModule,
} from '@angular/forms';
import { ButtonComponent } from '../../../../../shared/components/atomic/buttons/button.component';
import { CommonModule } from '@angular/common';
import {
  DropdownOption,
  DropdownComponent,
} from '../../../../../shared/components/atomic/dropdowns/dropdown.component';
import { InputboxComponent } from '../../../../../shared/components/atomic/inputbox/inputbox.component';
import { IMAGES } from '../../../../../utils/images.constants';
import { CheckboxComponent } from '../../../../../shared/components/atomic/checkbox/checkbox.component';

export interface FieldSchema {
  key: string;
  label?: string;
  type: 'text' | 'dropdown' | 'group' | 'array' | 'checkbox';
  value?: string;
  readOnly?: boolean;
  validators?: ValidatorSchema[];
  options?: Option[];
  fields?: FieldSchema[];
}

export interface ValidatorSchema {
  type: 'required' | 'pattern' | 'min' | 'max' | 'email';
  value?: string | number | RegExp;
}

export interface Option {
  label: string;
  value: string;
  parent?: string;
}

export const addressSchema: { fields: FieldSchema[] } = {
  fields: [
    {
      key: 'permanentAddress',
      type: 'group',
      fields: [
        {
          key: 'addressLine1',
          label: 'Address Line 1',
          type: 'text',
          value: '',
          validators: [{ type: 'required' }],
        },
        { key: 'addressLine2', label: 'Address Line 2', type: 'text', value: '' },
        { key: 'city', label: 'City', type: 'text', value: '', validators: [{ type: 'required' }] },
        {
          key: 'country',
          label: 'Country',
          type: 'dropdown',
          value: '',
          options: [],
          validators: [{ type: 'required' }],
        },
        {
          key: 'state',
          label: 'State',
          type: 'dropdown',
          value: '',
          options: [],
          validators: [{ type: 'required' }],
        },
        {
          key: 'district',
          label: 'District',
          type: 'dropdown',
          value: '',
          options: [],
          validators: [{ type: 'required' }],
        },
        {
          key: 'pincode',
          label: 'Pincode',
          type: 'text',
          value: '',
          validators: [{ type: 'pattern', value: /^[0-9]{6}$/ }],
        },
        { key: 'landmark', label: 'Landmark', type: 'text', value: '' },
      ],
    },
    {
      key: 'currentSameAsPermanent',
      type: 'checkbox',
    },
    {
      key: 'currentAddress',
      type: 'group',
      fields: [
        {
          key: 'addressLine1',
          label: 'Address Line 1',
          type: 'text',
          value: '',
          validators: [{ type: 'required' }],
        },
        { key: 'addressLine2', label: 'Address Line 2', type: 'text', value: '' },
        { key: 'city', label: 'City', type: 'text', value: '', validators: [{ type: 'required' }] },
        {
          key: 'country',
          label: 'Country',
          type: 'dropdown',
          value: '',
          options: [],
          validators: [{ type: 'required' }],
        },
        {
          key: 'state',
          label: 'State',
          type: 'dropdown',
          value: '',
          options: [],
          validators: [{ type: 'required' }],
        },
        {
          key: 'district',
          label: 'District',
          type: 'dropdown',
          value: '',
          options: [],
          validators: [{ type: 'required' }],
        },
        {
          key: 'pincode',
          label: 'Pincode',
          type: 'text',
          value: '',
          validators: [{ type: 'pattern', value: /^[0-9]{6}$/ }],
        },
        { key: 'landmark', label: 'Landmark', type: 'text', value: '' },
      ],
    },
    {
      key: 'additionalAddresses',
      type: 'array',
      fields: [
        { key: 'type', label: 'Address Type', type: 'dropdown', value: '', options: [] },
        { key: 'addressLine1', label: 'Address Line 1', type: 'text', value: '' },
        { key: 'addressLine2', label: 'Address Line 2', type: 'text', value: '' },
        { key: 'city', label: 'City', type: 'text', value: '' },
        { key: 'country', label: 'Country', type: 'dropdown', value: '', options: [] },
        { key: 'state', label: 'State', type: 'dropdown', value: '', options: [] },
        { key: 'district', label: 'District', type: 'dropdown', value: '', options: [] },
        { key: 'pincode', label: 'Pincode', type: 'text', value: '' },
        { key: 'landmark', label: 'Landmark', type: 'text', value: '' },
      ],
    },
  ],
};

@Component({
  selector: 'app-address-info',
  standalone: true,
  templateUrl: './address-info.component.html',
  styleUrls: ['./address-info.component.scss'],
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
  imports: [
    ButtonComponent,
    ReactiveFormsModule,
    CommonModule,
    InputboxComponent,
    DropdownComponent,
    CheckboxComponent,
  ],
})
export class AddressInfoComponent implements OnInit {
  private controlContainer = inject(ControlContainer, { optional: true, skipSelf: true });
  img = IMAGES;
  private internalForm = new FormGroup({});
  isLoading = false;
  @Input() formGroupKey = 'addressDetails';
  @Input() schema = addressSchema;

  // Cached form group references (optimization: no getters)
  parentForm!: FormGroup;
  addressForm!: FormGroup;
  permanentAddress!: FormGroup;
  currentAddress!: FormGroup;
  additionalAddresses!: FormArray;

  permanentFields: FieldSchema[] = [];
  currentFields: FieldSchema[] = [];
  additionalFieldsList: FieldSchema[][] = [];

  isPermanentSameAsCurrent = false;

  countriesApi: Option[] = [];
  statesApi: Option[] = [];
  districtsApi: Option[] = [];
  addressTypeApi: Option[] = [];

  ngOnInit(): void {
    // Cache parent form reference
    this.parentForm =
      this.controlContainer?.control instanceof FormGroup
        ? this.controlContainer.control
        : this.internalForm;

    // 1. Build form structure
    this.addressForm = this.parentForm.get(this.formGroupKey) as FormGroup;
    if (!this.addressForm) {
      this.addressForm = new FormGroup({});
      this.parentForm.addControl(this.formGroupKey, this.addressForm);
    }

    this.buildForm(this.addressForm, this.schema.fields);
    this.addressForm.addControl('currentSameAsPermanent', new FormControl(false));

    // Cache address form references
    this.permanentAddress = this.addressForm.get('permanentAddress') as FormGroup;
    this.currentAddress = this.addressForm.get('currentAddress') as FormGroup;
    this.additionalAddresses = this.addressForm.get('additionalAddresses') as FormArray;

    // 2. Clone schema fields
    this.permanentFields = structuredClone(this.getFields('permanentAddress'));
    this.currentFields = structuredClone(this.getFields('currentAddress'));
    this.additionalFieldsList = [];

    // 3. Load static APIs
    this.loadApis();

    // 4. Populate additional fields for existing addresses
    this.additionalAddresses.controls.forEach((_, index) => {
      if (!this.additionalFieldsList[index]) {
        const newFields = structuredClone(this.getFields('additionalAddresses'));
        this.additionalFieldsList[index] = newFields;
        this.setOptions(newFields, 'country', this.countriesApi);
        this.setOptions(newFields, 'type', this.addressTypeApi);
      }
    });

    // 5. Bind initial options
    this.bindInitialOptions();

    // 6. Initialize cascading
    setTimeout(() => {
      this.isLoading = true;
      const same = this.addressForm.get('currentSameAsPermanent')?.value;
      this.isPermanentSameAsCurrent = same;
      if (same) {
        const data = this.permanentAddress.getRawValue();
        this.currentAddress.patchValue(data, { emitEvent: false });
        this.currentAddress.disable({ emitEvent: false });
      }

      this.initializeAndSync(this.permanentAddress, this.permanentFields);
      this.initializeAndSync(this.currentAddress, this.currentFields);
      this.additionalAddresses.controls.forEach((ctrl, index) => {
        this.initializeAndSync(ctrl as FormGroup, this.additionalFieldsList[index]);
      });
      this.isLoading = false;
    }, 0);
  }

  // ================= FORM =================

  buildForm(group: FormGroup, fields: FieldSchema[]) {
    fields.forEach((f) => {
      if (f.type === 'group') {
        const g = new FormGroup({});
        this.buildForm(g, f.fields || []);
        group.addControl(f.key, g);
      } else if (f.type === 'array') {
        group.addControl(f.key, new FormArray([]));
      } else {
        group.addControl(f.key, new FormControl(f.value || '', this.getValidators(f.validators)));
      }
    });
  }

  getValidators(v?: ValidatorSchema[]): ValidatorFn[] {
    if (!v) return [];
    return v
      .map((x) => {
        if (x.type === 'required') return Validators.required;
        if (x.type === 'pattern') return Validators.pattern(x.value as RegExp);
        return null;
      })
      .filter(Boolean) as ValidatorFn[];
  }

  // ================= API =================

  loadApis(): void {
    this.countriesApi = [
      { label: 'India', value: 'IN' },
      { label: 'USA', value: 'US' },
      { label: 'Canada', value: 'CA' },
      { label: 'Germany', value: 'DE' },
      { label: 'France', value: 'FR' },
      { label: 'UK', value: 'UK' },
      { label: 'Australia', value: 'AU' },
      { label: 'Japan', value: 'JP' },
      { label: 'China', value: 'CN' },
      { label: 'Brazil', value: 'BR' },
    ];

    this.statesApi = [
      { label: 'Maharashtra', value: 'MH', parent: 'IN' },
      { label: 'Gujarat', value: 'GJ', parent: 'IN' },
      { label: 'California', value: 'CA_US', parent: 'US' },
      { label: 'Texas', value: 'TX_US', parent: 'US' },
      { label: 'Ontario', value: 'ON', parent: 'CA' },
      { label: 'Bavaria', value: 'BY', parent: 'DE' },
      { label: 'Paris Region', value: 'PR', parent: 'FR' },
      { label: 'England', value: 'ENG', parent: 'UK' },
      { label: 'NSW', value: 'NSW', parent: 'AU' },
      { label: 'Tokyo', value: 'TK', parent: 'JP' },
    ];

    this.districtsApi = [
      { label: 'Pune', value: 'PUN', parent: 'MH' },
      { label: 'Mumbai', value: 'MUM', parent: 'MH' },
      { label: 'Ahmedabad', value: 'AMD', parent: 'GJ' },
      { label: 'Los Angeles', value: 'LA', parent: 'CA_US' },
      { label: 'Dallas', value: 'DAL', parent: 'TX_US' },
      { label: 'Toronto', value: 'TOR', parent: 'ON' },
      { label: 'Munich', value: 'MUC', parent: 'BY' },
      { label: 'Paris', value: 'PAR', parent: 'PR' },
      { label: 'London', value: 'LDN', parent: 'ENG' },
      { label: 'Sydney', value: 'SYD', parent: 'NSW' },
    ];

    this.addressTypeApi = [
      { label: 'Home', value: 'HOME' },
      { label: 'Office', value: 'OFFICE' },
      { label: 'Business', value: 'BUSINESS' },
      { label: 'Warehouse', value: 'WAREHOUSE' },
      { label: 'Branch', value: 'BRANCH' },
      { label: 'Factory', value: 'FACTORY' },
      { label: 'Shop', value: 'SHOP' },
      { label: 'Temporary', value: 'TEMP' },
      { label: 'Permanent', value: 'PERM' },
      { label: 'Other', value: 'OTHER' },
    ];
  }

  bindInitialOptions() {
    this.setOptions(this.permanentFields, 'country', this.countriesApi);
    this.setOptions(this.currentFields, 'country', this.countriesApi);
    this.additionalFieldsList.forEach((fields) => {
      this.setOptions(fields, 'country', this.countriesApi);
      this.setOptions(fields, 'type', this.addressTypeApi);
    });
  }

  // ================= CASCADE =================

  selectionChange(
    event: DropdownOption<string> | DropdownOption<string>[] | null,
    key: string,
    type: 'permanent' | 'current' | 'additional',
    index?: number,
  ) {
    const selected = Array.isArray(event) ? event[0] : event;
    if (!selected) return;

    const { group, fields } = this.resolveContext(type, index);

    if (key === 'country') {
      this.setOptions(
        fields,
        'state',
        this.statesApi.filter((s) => s.parent === selected.value),
      );
      this.setOptions(fields, 'district', []);
      group.patchValue({ state: '', district: '' });
    }

    if (key === 'state') {
      this.setOptions(
        fields,
        'district',
        this.districtsApi.filter((d) => d.parent === selected.value),
      );
      group.patchValue({ district: '' });
    }

    if (type === 'permanent' && this.isPermanentSameAsCurrent) {
      const data = this.permanentAddress.getRawValue();
      this.currentAddress.patchValue(data, { emitEvent: false });
      this.initializeAndSync(this.currentAddress, this.currentFields);
    }
  }

  initializeAndSync(group: FormGroup, fields: FieldSchema[]): void {
    const countryCtrl = group.get('country');
    const stateCtrl = group.get('state');
    const districtCtrl = group.get('district');

    const country = countryCtrl?.value;
    if (country) {
      const states = this.statesApi.filter((s) => s.parent === country);
      this.setOptions(fields, 'state', states);
    }

    const state = stateCtrl?.value;
    if (state) {
      stateCtrl?.setValue(state, { emitEvent: false });
    }

    if (state) {
      const districts = this.districtsApi.filter((d) => d.parent === state);
      this.setOptions(fields, 'district', districts);
    }

    const district = districtCtrl?.value;
    if (district) {
      districtCtrl?.setValue(district, { emitEvent: false });
    }
  }

  resolveContext(type: string, index?: number) {
    if (type === 'permanent') return { group: this.permanentAddress, fields: this.permanentFields };
    if (type === 'current') return { group: this.currentAddress, fields: this.currentFields };
    return {
      group: this.additionalAddresses.at(index!) as FormGroup,
      fields: this.additionalFieldsList[index!],
    };
  }

  onSameAsPermanentToggle(): void {
    const value = this.addressForm.get('currentSameAsPermanent')?.value;
    this.isPermanentSameAsCurrent = value;

    if (value) {
      const data = this.permanentAddress.getRawValue();
      this.currentAddress.patchValue(data, { emitEvent: false });
      this.currentAddress.disable({ emitEvent: false });
      this.initializeAndSync(this.currentAddress, this.currentFields);
    } else {
      this.currentAddress.enable({ emitEvent: false });
      if (this.currentAddress.getRawValue()) {
        this.currentAddress.patchValue(this.currentAddress.getRawValue(), { emitEvent: false });
        this.initializeAndSync(this.currentAddress, this.currentFields);
      }
    }
  }

  setOptions(fields: FieldSchema[], key: string, options: Option[]) {
    const field = fields.find((f) => f.key === key);
    if (field) field.options = [...options];
  }

  getOptions(field: FieldSchema): Option[] {
    return field.options || [];
  }

  // ================= CRUD =================

  addBusinessAddress() {
    const group = new FormGroup({});
    const newFields = structuredClone(this.getFields('additionalAddresses'));

    newFields.forEach((f) => {
      group.addControl(f.key, new FormControl(''));
    });

    this.additionalAddresses.push(group);
    this.additionalFieldsList.push(newFields);

    const index = this.additionalFieldsList.length - 1;
    this.setOptions(newFields, 'country', this.countriesApi);
    this.setOptions(newFields, 'type', this.addressTypeApi);
  }

  removeBusinessAddress(i: number) {
    this.additionalAddresses.removeAt(i);
    this.additionalFieldsList.splice(i, 1);
  }

  // ================= UTIL =================

  getFields(key: string): FieldSchema[] {
    return this.schema.fields.find((f) => f.key === key)?.fields || [];
  }

  getError(name: string, group?: FormGroup | AbstractControl) {
    const ctrl = (group || this.addressForm).get(name);
    if (!ctrl?.errors) return false;
    if (ctrl.errors['required']) return 'Required';
    return false;
  }

  getAddressTypeLabel(val: string | null): string {
    return this.addressTypeApi.find((x) => x.value === val)?.label || '';
  }

  getAdditionalFields(index: number): FieldSchema[] {
    if (!this.additionalFieldsList[index]) {
      const newFields = structuredClone(this.getFields('additionalAddresses'));
      this.additionalFieldsList[index] = newFields;
      this.setOptions(newFields, 'country', this.countriesApi);
      this.setOptions(newFields, 'type', this.addressTypeApi);
    }
    return this.additionalFieldsList[index];
  }
}
