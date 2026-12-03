import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  OnInit,
  DestroyRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Caste, CASTE_RESPONSE, RELIGION_RESPONSE, TableColumn } from '../caste.model';
import { ConfirmationModalService } from '../../../confirmation-model/confirmation-modal.service';
import { IMAGES } from '../../../../../utils/images.constants';
import { IconComponent } from '../../../../../shared/components/atomic/icon/icon.component';
import { ConfirmationModalComponent } from '../../../confirmation-model/confirmation-model.component';
import { ButtonComponent } from '../../../../../shared/components/atomic/buttons/button.component';
import { InputboxComponent } from '../../../../../shared/components/atomic/inputbox/inputbox.component';
import {
  DropdownComponent,
  DropdownOption,
} from '../../../../../shared/components/atomic/dropdowns/dropdown.component';
import { CasteStateService } from '../caste.service';
import { TextTransformDirective } from '../../../../../shared/directives/appTextTransform.directive';
import { ToastService } from '../../../../../shared/services/toast.service';
import { debounceTime, Observable, startWith } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

export interface Filter {
  id: string;
  religion: string;
  caste: string;
  status: boolean;
}

export type FilterKey = keyof Filter | 'search';

export interface ActiveFilter {
  key: FilterKey;
  label: string;
  value: string;
}

@Component({
  selector: 'app-add-caste',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    IconComponent,
    ConfirmationModalComponent,
    ButtonComponent,
    InputboxComponent,
    DropdownComponent,
    TextTransformDirective,
  ],
  templateUrl: './add-caste.component.html',
  styleUrl: './add-caste.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddCasteComponent implements OnInit {
  private fb = inject(FormBuilder);
  private readonly casteState = inject(CasteStateService);
  private modalService = inject(ConfirmationModalService);
  private toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  religionOptions = RELIGION_RESPONSE.data;
  formInvalid = signal(true);
  selectedOptions: Record<string, DropdownOption> = {};
  searchValue = '';
  // statusValue = 'ALL';
  records = signal<Caste[]>([]);
  originalRecords: Caste[] = [];
  isEditMode = false;
  casteForm!: FormGroup;
  selectedReligionId: number | null = null;
  // Each filter has a column key, label, and value
  model: Record<'religion' | 'status' | 'search', string> = {
    religion: '',
    status: '',
    search: '',
  };

  activeFilters = signal<ActiveFilter[]>([]);
  // Track which column and direction is active
  sortState = signal<{ column: keyof Caste; direction: 'asc' | 'desc' } | null>(null);
  sortableKeys: (keyof Caste)[] = ['religion', 'caste', 'caste_code', 'status'];
  page = signal(1);
  pageSize = signal(4);
  img = IMAGES;

  statusOptions = [
    { label: 'Active', value: 'active' },
    { label: 'Pending', value: 'pending' },
    { label: 'Inactive', value: 'inactive' },
  ];

  initCastForm(): void {
    this.casteForm = this.fb.group({
      religion: ['', [Validators.required]],
      caste: ['', [Validators.required, Validators.pattern(/^[A-Za-zÀ-ÿ\s()-]{2,50}$/)]],
      caste_code: [
        '',
        [Validators.required, Validators.maxLength(10), Validators.pattern(/^\d+$/)],
      ],
      status: [false],
    });
  }

  controls = [
    {
      control: 'caste',
      dependsOn: ['religion'],
    },
    {
      control: 'caste_code',
      dependsOn: ['religion'],
    },
    {
      control: 'status',
      dependsOn: ['religion'],
    },
  ];

  private updateControlStates(): void {
    this.controls.forEach((config) => {
      const shouldEnable = config.dependsOn.every(
        (control) => !!this.f[control as keyof typeof this.f].value,
      );

      const formControl = this.f[config.control as keyof typeof this.f];

      if (shouldEnable) {
        formControl.enable({ emitEvent: false });
      } else {
        formControl.disable({ emitEvent: false });
      }
    });
  }

  ngOnInit(): void {
    this.initCastForm();
    //  Subscription with next/error/complete
    this.casteForm.statusChanges
      .pipe(startWith(this.casteForm.status), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.formInvalid.set(this.casteForm.invalid),
        error: () =>
          this.handleError(`Load`, 'Unable to updateCaste the Caste status. Please try again.'),
      });

    // Load data from service with proper handling
    this.loadCastData();
    this.updateControlStates();
  }

  loadCastData(): void {
    this.casteState
      .loadOnce()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data: Caste[]): void => {
          this.records.set(structuredClone(data));
          this.page.set(1);
        },
        error: (): void => {
          this.handleError('Load failed', 'Unable to load Caste records. Please try again.');
        },
      });
  }

  // Define error messages for each control
  errorMessages: Record<string, Record<string, string>> = {
    religion: {
      required: 'Religion Name is required',
      pattern:
        'Please enter a valid religion name (letters, spaces, apostrophes, hyphens; 2–50 characters).',
    },
    caste: {
      required: 'Caste is required',
      minlength: 'Caste name must be at least 2 characters.',
      pattern:
        'Only letters, spaces, hyphens (-), and parentheses ( ) are allowed. The length must be between 2 and 50 characters.',
    },
    caste_code: {
      required: 'Cast Code is required',
      pattern: 'Cast Code format is invalid',
      maxlength: 'Cast Code cannot exceed 20 characters.',
    },
  };

  getError(controlName: string): string {
    const control = this.casteForm.get(controlName);
    if (!control || !control.touched || !control.errors) return '';

    const firstErrorKey = Object.keys(control.errors)[0];
    return this.errorMessages[controlName]?.[firstErrorKey] ?? 'Invalid value.';
  }

  get f() {
    return this.casteForm.controls;
  }

  tableColumn: TableColumn[] = [
    { key: 'id', header: '#', width: '100px' },
    { key: 'religion', header: 'Parent Religion ', sortable: true, width: '200px' },
    { key: 'caste', header: 'Caste Name', sortable: true, width: '200px' },
    { key: 'caste_code', header: 'Cast Code', sortable: true, width: '200px' },
    { key: 'status', header: 'Status', sortable: true, width: '200px' },
    { key: 'actions', header: 'Actions', width: '200px' },
  ];

  search = signal('');
  statusFilter = signal<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');

  pagedReligions = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filteredCaste().slice(start, start + this.pageSize());
  });

  showingTo = computed(() => Math.min(this.page() * this.pageSize(), this.totalRecords()));
  totalRecords = computed(() => this.filteredCaste().length);

  saveCaste(): void {
    if (this.casteForm.invalid) {
      this.casteForm.markAllAsTouched();
      return;
    }

    const formValue = this.casteForm.getRawValue();
    const now = new Date().toISOString();
    const existingRecord = this.isEditMode
      ? this.records().find((record: Caste) => record.id === this.selectedReligionId)
      : null;

    const payload: Caste = {
      id: this.isEditMode ? this.selectedReligionId! : null,
      religion: formValue.religion,
      caste: formValue.caste.trim(),
      caste_code: `CAS_${formValue.caste_code}`,
      status: formValue.status,
      created_by: existingRecord?.created_by ?? 'Admin',
      created_on: existingRecord?.created_on ?? now,
      last_updated_by: 'Admin',
      last_updated_on: now,
    };

    const action$: Observable<Caste> = this.isEditMode
      ? this.casteState.updateCaste(payload)
      : this.casteState.saveCaste(payload);
    const actionLabel = this.isEditMode ? 'Caste updated' : 'Caste added';

    action$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (): void => {
        this.casteState.invalidate();
        this.loadCastData();
        this.resetCasteForm();
        this.toastService.success(`${actionLabel} successfully!`, {
          description: this.isEditMode
            ? 'The Caste details have been updated successfully.'
            : 'The new Caste has been added successfully.',
        });
      },
      error: (): void => {
        this.handleError(
          actionLabel,
          `Unable to ${this.isEditMode ? 'updateCaste' : 'addCaste'} Caste. Please try again.`,
        );
      },
    });
    this.formInvalid.set(true);
  }

  editCaste(row: Caste): void {
    this.isEditMode = true;
    this.selectedReligionId = row.id;
    this.casteForm.patchValue({
      religion: row.religion,
      caste: row.caste,
      caste_code: String(row.caste_code).replace(/\D/g, ''), // Remove 'CAS_' prefix for editing
      status: row.status,
    });
    this.updateControlStates();
  }

  dropdownValueChange(type: string, value: DropdownOption | DropdownOption[] | null): void {
    // Clear selected option if value is null or multi-select
    if (!value || Array.isArray(value)) {
      delete this.selectedOptions[type];

      switch (type) {
        case 'religion':
          // this.filteredCastes = [];
          this.casteForm.controls['caste'].reset();
          this.casteForm.controls['caste'].disable();
          delete this.selectedOptions['caste'];
          break;
      }
      return;
    }

    // Store selected option
    this.selectedOptions[type] = value;

    switch (type) {
      case 'religion':
        this.casteForm.controls['caste'].reset();
        this.casteForm.controls['caste'].enable();
        delete this.selectedOptions['caste'];
        break;
    }
    this.updateControlStates();
  }

  deleteCaste(row: Caste): void {
    this.modalService.open({
      icon: this.img.HOLLOW_DELETE,
      title: 'Delete Caste?',
      subtitle: `Are you sure you want to delete the "${row.caste}"?`,
      highlitedsubtitle:
        ' This action cannot be undone and may affect associated Caste and Category records.',
      confirmLabel: 'Confirm Delete',
      iconClass: 'text-red-500 bg-red-50',
      confirmButtonClass: 'bg-red-700 hover:bg-red-600',
      onConfirm: (): void => {
        if (row.id === null) return;

        this.casteState
          .removeCaste(row.id)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: (): void => {
              this.casteState.invalidate();
              this.loadCastData();
              this.resetCasteForm();
              this.updateControlStates();
              this.toastService.success('Caste deleted', {
                description: 'The Caste has been deleted successfully.',
              });
            },
            error: (): void => {
              this.handleError('Delete failed', 'Unable to delete the Caste. Please try again.');
            },
          });
      },
    });
  }

  private updateStatus(row: Caste, status: boolean): void {
    if (row.id === null) return;

    const updatedRecord: Caste = {
      ...structuredClone(row),
      status,
      last_updated_by: 'Admin',
      last_updated_on: new Date().toISOString(),
    };

    this.casteState
      .updateCaste(updatedRecord)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (): void => {
          this.casteState.invalidate();
          this.loadCastData();
          this.toastService.success(status ? 'Caste enabled ' : 'Caste disabled ', {
            description: status
              ? 'The Caste is now available for use.'
              : 'The Caste is no longer available for use.',
          });
        },
        error: (): void => {
          this.handleError(
            `Update Status`,
            'Unable to update Caste the Caste status. Please try again.',
          );
        },
      });
  }

  getOptionLabel(options: DropdownOption[], value: string | number): string {
    const option = options.find((opt) => opt.value === value);
    return option ? option.label : String(value);
  }

  resetCasteForm(): void {
    this.isEditMode = false;
    this.selectedReligionId = null;
    this.casteForm.reset();
    this.updateControlStates();
    this.casteForm.markAsPristine();
    this.casteForm.markAsUntouched();
    this.casteForm.updateValueAndValidity();
    this.formInvalid.set(true);
  }

  toggleCasteStatus(row: Caste): void {
    const enable: boolean = !row.status;

    this.modalService.open({
      title: enable ? 'Enable Caste?' : 'Disable Caste?',
      subtitle: `Are you sure you want to ${enable ? 'enable' : 'disable'} "${row.caste}"?`,
      highlitedsubtitle: enable
        ? 'The caste will become available for use.'
        : 'The caste will no longer be available for use.',
      confirmLabel: enable ? 'Enable' : 'Disable',
      confirmButtonClass: enable
        ? 'bg-green-600 hover:bg-green-700'
        : 'bg-red-700 hover:bg-red-600',
      onConfirm: (): void => this.updateStatus(row, enable),
    });
  }

  nextPage() {
    if (this.page() * this.pageSize() < this.totalRecords()) {
      this.page.update((x) => x + 1);
    }
  }

  previousPage() {
    if (this.page() > 1) {
      this.page.update((x) => x - 1);
    }
  }

  setSort(column: keyof Caste) {
    this.sortState.update((casteState) => {
      if (casteState?.column === column) {
        // toggle direction
        return { column, direction: casteState.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { column, direction: 'asc' };
    });
  }

  onFilterChange(key: FilterKey, label: string, value: string): void {
    this.model[key as keyof typeof this.model] = value;
    const normalized = key === 'status' && value === 'ALL' ? '' : value;
    this.activeFilters.update((filters) => {
      const others = filters.filter((f) => f.key !== key);
      return normalized ? [...others, { key, label, value: normalized }] : others;
    });
  }

  removeFilter(key: FilterKey): void {
    this.activeFilters.update((filters) => filters.filter((f) => f.key !== key));
    this.model[key as keyof typeof this.model] = '';
  }

  clearFilters(): void {
    this.activeFilters.set([]);
    this.model = { religion: '', status: '', search: '' };
  }

  private readonly matchers: Partial<Record<FilterKey, (row: Caste, value: string) => boolean>> = {
    status: (row, value) => {
      if (!value) return true;
      return row.status === (value.toLowerCase() === 'active');
    },
    search: (row, value) =>
      // this.getOptionLabel(this.religionOptions, row.religion).toLowerCase().includes(value.toLowerCase()) ||
      row.caste.toLowerCase().includes(value.toLowerCase()),
  };

  filteredCaste = computed(() => {
    const data = this.activeFilters().reduce((rows, filter) => {
      const match =
        this.matchers[filter.key] ??
        ((row: Caste, value: string) => {
          const rowVal = row[filter.key as keyof Caste];

          //  Handle numbers vs strings differently
          if (typeof rowVal === 'number') {
            return rowVal === Number(value); // numeric comparison
          }

          if (typeof rowVal === 'boolean') {
            return rowVal === (value.toLowerCase() === 'active'); // boolean comparison
          }

          // fallback: string comparison
          return String(rowVal).toLowerCase().includes(value.toLowerCase());
        });

      return rows.filter((row) => match(row, filter.value));
    }, this.records());

    return this.sortRows(data);
  });

  private sortRows(data: Caste[]): Caste[] {
    const sort = this.sortState();
    if (!sort || !this.tableColumn.find((c) => c.key === sort.column)?.sortable) return data;

    return [...data].sort((a, b) => {
      const aVal = String(a[sort.column]).toLowerCase();
      const bVal = String(b[sort.column]).toLowerCase();
      return aVal === bVal ? 0 : (aVal < bVal ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
    });
  }

  private handleError(action: string, description: string = 'An error occurred.'): void {
    this.toastService.error(`${action} failed!`, { description });
  }
}
