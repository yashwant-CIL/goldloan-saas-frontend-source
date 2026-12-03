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
import {
  TableComponent,
  TableColumn,
  TableConfig,
} from '../../../../../shared/components/organisms/table/table.component';
import { InputboxComponent } from '../../../../../shared/components/atomic/inputbox/inputbox.component';
import {
  DropdownComponent,
  DropdownOption,
} from '../../../../../shared/components/atomic/dropdowns/dropdown.component';
import { ButtonComponent } from '../../../../../shared/components/atomic/buttons/button.component';
import { CheckboxComponent } from '../../../../../shared/components/atomic/checkbox/checkbox.component';
import { Mode } from '../../../customer-onboarding/customer-onboarding-form-state-service';
import { IMAGES } from '../../../../../utils/images.constants';
import { WritableSignal } from '@angular/core';

export interface Nominee {
  id: number;
  name: string;
  relation: string;
  mobile: string;
  email: string;
  aadhaar: string;
  pan: string;
  percet: number;
}

@Component({
  selector: 'app-nominee-details',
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
  templateUrl: './nominee-details.component.html',
  styleUrl: './nominee-details.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NomineeDetailsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private controlContainer = inject(ControlContainer, { optional: true });
  private cd = inject(ChangeDetectorRef);

  // --- Input signal from parent ---
  mode = input<Mode>('create');

  @Input() nomineesData: Nominee[] = [];
  @Input() group?: FormGroup;
  @Output() nomineesChange = new EventEmitter<Nominee[]>();
  editingIndex: number | null = null;
  nomineeForm!: FormGroup;
  nomineesArray!: FormArray;
  // nomineesArray!: FormArray<FormGroup>;
  // tableAllData: Nominee[] = [];

  @ViewChild('actionsTpl', { static: true })
  actionsTpl!: TemplateRef<{ $implicit: Nominee; value: unknown }>;
  @ViewChild('sNoTpl', { static: true })
  sNoTpl!: TemplateRef<{ $implicit: Nominee; value: unknown }>;
  @ViewChild('selectTpl', { static: true })
  selectTpl!: TemplateRef<{ $implicit: Nominee; value: unknown }>;

  tableColumns: TableColumn<Nominee>[] = [];
  tableConfig: TableConfig = {
    tableName: 'Nominees',
    bordered: true,
    striped: true,
    hover: true,
  };

  img = IMAGES;

  relationshipOptions: DropdownOption[] = [
    { label: 'Parent', value: 'parent' },
    { label: 'Spouse', value: 'spouse' },
    { label: 'Sibling', value: 'sibling' },
  ];

  get tableData(): Nominee[] {
    return this.nomineesArray.controls.map((ctrl) => ctrl.value);
  }

  ngOnInit(): void {
    const parent = this.group ?? (this.controlContainer?.control as FormGroup);
    if (!parent) throw new Error('Parent FormGroup not found');

    this.nomineeForm = parent.get('nomineeForm') as FormGroup;
    this.nomineesArray = parent.get('nominees') as FormArray;

    this.initTable();

    // Load backend data into FormArray & table for edit mode
    if (this.nomineesData.length > 0) {
      this.populateFormArrayForEdit(this.nomineesData);
    }
  }

  private initTable(): void {
    this.tableColumns = [
      { key: 'select', header: '', type: 'template', templateRef: this.selectTpl },
      { key: 'sno', header: 'S.No', type: 'template', templateRef: this.sNoTpl },
      { key: 'name', header: 'Name' },
      { key: 'relation', header: 'Relation' },
      { key: 'mobile', header: 'Mobile' },
      { key: 'percet', header: 'Nominee (%)' },
      { key: 'actions', header: 'Actions', type: 'template', templateRef: this.actionsTpl },
    ];
  }

  visibleColumns = computed(() => {
    if (this.mode() !== 'view') return this.tableColumns;
    const excluded = ['actions', 'select'];
    return this.tableColumns.filter((col) => !excluded.includes(col.key));
  });

  private emitChange(): void {
    this.nomineesChange.emit(this.nomineesArray.getRawValue());
  }
  private createNomineeGroup(data?: Partial<Nominee>) {
    return this.fb.group({
      id: [data?.id ?? Date.now()],
      name: [data?.name ?? '', Validators.required],
      relation: [data?.relation ?? null, Validators.required],
      mobile: [data?.mobile ?? '', Validators.required],
      email: [data?.email ?? ''],
      aadhaar: [data?.aadhaar ?? '', Validators.required],
      pan: [data?.pan ?? '', Validators.required],
      percet: [data?.percet ?? 0, Validators.required],
    });
  }

  addOrUpdateNominee(): void {
    if (!this.validateForm()) return;

    const nominee: Nominee = {
      id:
        this.editingIndex != null ? this.nomineesArray.at(this.editingIndex).value.id : Date.now(),
      name: this.nomineeForm.get('name')?.value,
      relation: this.nomineeForm.get('relation')?.value,
      mobile: this.nomineeForm.get('mobile')?.value,
      email: this.nomineeForm.get('email')?.value,
      aadhaar: this.nomineeForm.get('aadhaar')?.value,
      pan: this.nomineeForm.get('pan')?.value,
      percet: Number(this.nomineeForm.get('percet')?.value),
    };

    // --- Find index by ID in FormArray ---
    const existingIndex = this.nomineesArray.controls.findIndex(
      (ctrl) => ctrl.value.id === nominee.id,
    );

    if (existingIndex !== -1) {
      // Update existing
      this.nomineesArray.setControl(existingIndex, this.createNomineeGroup(nominee));
    } else {
      // Add new

      this.nomineesArray.push(this.createNomineeGroup(nominee));
    }

    // this.updateTableData();
    this.emitChange();
    this.resetForm();
  }

  onRowClick(index: number): void {
    const row = this.nomineesArray.at(index).value;
    this.editingIndex = index; // track index for convenience
    this.nomineeForm.patchValue({ ...row });
  }

  removeNominee(index: number): void {
    this.nomineesArray.removeAt(index);
    this.emitChange();
    // this.updateTableData();
    this.editingIndex = null;
  }

  private resetForm(): void {
    this.nomineeForm.patchValue({
      name: '',
      relation: null,
      mobile: '',
      email: '',
      aadhaar: '',
      pan: '',
      percet: 0,
    });
    this.editingIndex = null;
  }

  private populateFormArrayForEdit(data: Nominee[]): void {
    this.nomineesArray.clear();
    data.forEach((item) => this.nomineesArray.push(this.createNomineeGroup(item)));
    // this.updateTableData();
    this.emitChange();
  }

  //   tableAllDataSignal = computed(() =>
  //   this.nomineesArray.controls.map(ctrl => ctrl.value)
  // );

  // private updateTableData(): void {
  //   this.tableAllData = this.nomineesArray.controls.map(ctrl => ctrl.value);
  //   this.cd.markForCheck();
  // }

  getErrorMessage(controlName: string): string {
    const control = this.nomineeForm.get(controlName);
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

  isNomineeChanged(row: Nominee, orig: Nominee) {
    return (
      row.name !== orig.name ||
      row.relation !== orig.relation ||
      row.mobile !== orig.mobile ||
      row.email !== orig.email ||
      row.aadhaar !== orig.aadhaar ||
      row.pan !== orig.pan ||
      row.percet !== orig.percet
    );
  }

  // selectedNomineeIds = new Set<number>();

  // isSelected(index: number) {
  //   return this.selectedNomineeIds.has(index);
  // }

  // onSelectRow(index: number, checked: boolean) {
  //   this.selectedNomineeIds.clear();
  //   if (checked) this.selectedNomineeIds.add(index);
  //   this.cd.markForCheck();
  // }

  selectedNomineeIndex: number | null = null;

  // check if a row is selected
  isSelected(index: number) {
    return this.selectedNomineeIndex === index;
  }

  // checkbox change handler
  onSelectRow(index: number, checked: boolean) {
    this.selectedNomineeIndex = checked ? index : null;
    this.cd.markForCheck();
  }

  // getEditedOrNewRows(): Nominee[] {
  //   const allRows = this.nomineesArray.getRawValue() as Nominee[];
  //   if (this.mode() === 'edit') {
  //     return allRows.filter((row, index) => {
  //       const orig = this.nomineesData[index];
  //       return orig ? this.isNomineeChanged(row, orig) : true;
  //     });
  //   }
  //   return allRows;
  // }

  private validateForm(): boolean {
    const controls = ['name', 'relation', 'mobile', 'aadhaar', 'pan', 'percet'];
    let valid = true;
    controls.forEach((c) => {
      const ctrl = this.nomineeForm.get(c);
      if (ctrl?.invalid) valid = false;
    });
    if (!valid) this.nomineeForm.markAllAsTouched();
    return valid;
  }
}
