import {
  ChangeDetectionStrategy,
  Component,
  inject,
  ViewChild,
  TemplateRef,
  OnInit,
  Input,
  computed,
  ChangeDetectorRef,
  input,
  Output,
  EventEmitter,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  FormArray,
  ControlContainer,
  FormGroupDirective,
} from '@angular/forms';
import { InputboxComponent } from '../../../../../shared/components/atomic/inputbox/inputbox.component';
import {
  DropdownComponent,
  DropdownOption,
} from '../../../../../shared/components/atomic/dropdowns/dropdown.component';
import { ButtonComponent } from '../../../../../shared/components/atomic/buttons/button.component';
import {
  TableComponent,
  TableColumn,
  TableConfig,
} from '../../../../../shared/components/organisms/table/table.component';
import { CheckboxComponent } from '../../../../../shared/components/atomic/checkbox/checkbox.component';
import { Mode } from '../../../customer-onboarding/customer-onboarding-form-state-service';
import { IMAGES } from '../../../../../utils/images.constants';

export interface Guarantor {
  id: number;
  name: string;
  relation: string;
  mobile: string;
  email: string;
  aadhaar: string;
  pan: string;
}

@Component({
  selector: 'app-guarantor-details',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputboxComponent,
    DropdownComponent,
    ButtonComponent,
    TableComponent,
    CheckboxComponent,
  ],
  templateUrl: './guarantor-details.component.html',
  styleUrl: './guarantor-details.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GuarantorDetailsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private controlContainer = inject(ControlContainer, { optional: true });
  private cd = inject(ChangeDetectorRef);

  // --- Input signal from parent ---
  mode = input<Mode>('create');
  @Input() guarantorsData: Guarantor[] = [];
  @Input() group?: FormGroup;

  editingIndex: number | null = null;
  // guarantorForm!: FormGroup;
  // guarantorArray!: FormArray<FormGroup>;
  guarantorForm!: FormGroup;
  guarantorArray!: FormArray;
  tableAllData: Guarantor[] = [];
  @Output() guarantorChange = new EventEmitter<Guarantor[]>();
  selectedGuarantorIndex: number | null = null;

  @ViewChild('actionsTpl', { static: true })
  actionsTpl!: TemplateRef<{ $implicit: Guarantor; value: unknown }>;
  @ViewChild('sNoTpl', { static: true })
  sNoTpl!: TemplateRef<{ $implicit: Guarantor; value: unknown }>;
  @ViewChild('selectTpl', { static: true })
  selectTpl!: TemplateRef<{ $implicit: Guarantor; value: unknown }>;

  tableColumns: TableColumn<Guarantor>[] = [];
  tableConfig: TableConfig = {
    tableName: 'Guarantors',
    bordered: true,
    striped: true,
    hover: true,
  };

  img = IMAGES;

  relationshipOptions: DropdownOption[] = [
    { label: 'Parent', value: 'parent' },
    { label: 'Spouse', value: 'spouse' },
    { label: 'Sibling', value: 'sibling' },
    { label: 'Friend', value: 'friend' },
    { label: 'Colleague', value: 'colleague' },
  ];

  ngOnInit(): void {
    const parent = this.group ?? (this.controlContainer?.control as FormGroup);
    if (!parent) throw new Error('Parent FormGroup not found');

    this.guarantorForm = parent.get('guarantorForm') as FormGroup;
    this.guarantorArray = parent.get('guarantors') as FormArray;

    this.initTable();

    // Load backend data into FormArray & table
    if (this.guarantorsData.length > 0) {
      this.populateFormArrayForEdit(this.guarantorsData);
    }
  }

  private initTable(): void {
    this.tableColumns = [
      { key: 'select', header: '', type: 'template', templateRef: this.selectTpl },
      { key: 'sno', header: 'S.No', type: 'template', templateRef: this.sNoTpl },
      { key: 'name', header: 'Name' },
      { key: 'relation', header: 'Relation' },
      { key: 'mobile', header: 'Mobile' },
      { key: 'email', header: 'Email' },
      { key: 'aadhaar', header: 'Aadhaar' },
      { key: 'pan', header: 'PAN' },
      { key: 'actions', header: 'Actions', type: 'template', templateRef: this.actionsTpl },
    ];
  }

  visibleColumns = computed(() => {
    if (this.mode() !== 'view') return this.tableColumns;
    const excluded = ['actions', 'select'];
    return this.tableColumns.filter((col) => !excluded.includes(col.key));
  });

  private createGuarantorGroup(data?: Partial<Guarantor>) {
    return this.fb.group({
      id: [data?.id ?? Date.now()],
      name: [data?.name ?? '', Validators.required],
      relation: [data?.relation ?? null, Validators.required],
      mobile: [data?.mobile ?? '', Validators.required],
      email: [data?.email ?? ''],
      aadhaar: [data?.aadhaar ?? '', Validators.required],
      pan: [data?.pan ?? '', Validators.required],
    });
  }

  addOrUpdateGuarantor(): void {
    if (!this.validateForm()) return;

    const guarantor: Guarantor = {
      id:
        this.editingIndex != null ? this.guarantorArray.at(this.editingIndex).value.id : Date.now(),
      name: this.guarantorForm.get('name')?.value,
      relation: this.guarantorForm.get('relation')?.value,
      mobile: this.guarantorForm.get('mobile')?.value,
      email: this.guarantorForm.get('email')?.value,
      aadhaar: this.guarantorForm.get('aadhaar')?.value,
      pan: this.guarantorForm.get('pan')?.value,
    };

    const existingIndex = this.guarantorArray.controls.findIndex(
      (ctrl) => ctrl.value.id === guarantor.id,
    );

    if (existingIndex !== -1) {
      this.guarantorArray.setControl(existingIndex, this.createGuarantorGroup(guarantor));
    } else {
      this.guarantorArray.push(this.createGuarantorGroup(guarantor));
    }

    // this.updateTableData();
    this.emitChange();
    this.resetForm();
    this.editingIndex = null;
    this.isSelected(this.editingIndex);
  }

  private emitChange(): void {
    this.guarantorChange.emit(this.guarantorArray.getRawValue());
  }

  onRowClick(index: number): void {
    const row = this.guarantorArray.at(index).value;
    this.editingIndex = index;
    this.guarantorForm.patchValue({ ...row });
  }

  removeGuarantor(index: number): void {
    this.guarantorArray.removeAt(index);
    // this.updateTableData();
    this.emitChange();
    this.editingIndex = null;
  }

  private resetForm(): void {
    this.guarantorForm.patchValue({
      name: '',
      relation: null,
      mobile: '',
      email: '',
      aadhaar: '',
      pan: '',
    });
    this.editingIndex = null;
    this.selectedGuarantorIndex = null;
  }

  private populateFormArrayForEdit(data: Guarantor[]): void {
    this.guarantorArray.clear();
    data.forEach((item) => this.guarantorArray.push(this.createGuarantorGroup(item)));
    this.emitChange();
    // this.updateTableData();
  }

  // private updateTableData(): void {
  //   this.tableAllData = this.guarantorArray.controls.map((ctrl) => ctrl.value);
  //   this.cd.markForCheck();
  // }

  isSelected(index: number | null) {
    return this.selectedGuarantorIndex === index;
  }

  onSelectRow(index: number, checked: boolean) {
    this.selectedGuarantorIndex = checked ? index : null;
    this.cd.markForCheck();
  }

  get tableData(): Guarantor[] {
    return this.guarantorArray.controls.map((ctrl) => ctrl.value);
  }

  getEditedOrNewRows(): Guarantor[] {
    const allRows = this.guarantorArray.getRawValue() as Guarantor[];
    if (this.mode() === 'edit') {
      return allRows.filter((row, index) => {
        const orig = this.guarantorsData[index];
        return orig ? this.isGuarantorChanged(row, orig) : true;
      });
    }
    return allRows;
  }

  private validateForm(): boolean {
    const controls = ['name', 'relation', 'mobile', 'aadhaar', 'pan'];
    let valid = true;
    controls.forEach((c) => {
      const ctrl = this.guarantorForm.get(c);
      if (ctrl?.invalid) valid = false;
    });
    if (!valid) this.guarantorForm.markAllAsTouched();
    return valid;
  }

  isGuarantorChanged(row: Guarantor, orig: Guarantor) {
    return (
      row.name !== orig.name ||
      row.relation !== orig.relation ||
      row.mobile !== orig.mobile ||
      row.email !== orig.email ||
      row.aadhaar !== orig.aadhaar ||
      row.pan !== orig.pan
    );
  }

  getErrorMessage(controlName: string): string {
    const control = this.guarantorForm.get(controlName);
    if (control?.invalid && control?.touched) {
      if (control.hasError('required')) return 'Required';
      if (control.hasError('pattern')) return 'Invalid format';
      if (control.hasError('email')) return 'Invalid email';
    }
    return '';
  }

  takePhoto(control: string) {
    console.log('takePhoto called for', control);
  }
}
