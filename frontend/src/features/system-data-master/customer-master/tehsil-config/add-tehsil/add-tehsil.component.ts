import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  OnInit,
  ViewChild,
  TemplateRef,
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
import {
  Tehsil,
  COUNTRY_RESPONSE,
  STATE_RESPONSE,
  TableColumn,
  DISTRICT_RESPONSE,
} from '../tehsil.model';
import {
  ConfirmationModalService,
  ModalTemplateContext,
} from '../../../confirmation-model/confirmation-modal.service';
import { IMAGES } from '../../../../../utils/images.constants';
import { IconComponent } from '../../../../../shared/components/atomic/icon/icon.component';
import { ConfirmationModalComponent } from '../../../confirmation-model/confirmation-model.component';
import { ButtonComponent } from '../../../../../shared/components/atomic/buttons/button.component';
import { InputboxComponent } from '../../../../../shared/components/atomic/inputbox/inputbox.component';
import {
  DropdownComponent,
  DropdownOption,
} from '../../../../../shared/components/atomic/dropdowns/dropdown.component';
import { TehsilStateService } from '../tehsil.service';
import { TextTransformDirective } from '../../../../../shared/directives/appTextTransform.directive';
import { Observable, startWith } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ToastService } from '../../../../../shared/services/toast.service';

export type CascadingFilterKey = 'country' | 'state' | 'district';
export type FilterKey = CascadingFilterKey | 'status' | 'search';

export interface FilterModel {
  country: number | null;
  state: number | null;
  district: number | null;

  status: string;
  search: string;
}
interface ActiveFilter {
  key: FilterKey;
  label: string;
  value: string;
}
export const CASCADE_CHILDREN: Readonly<Record<CascadingFilterKey, CascadingFilterKey[]>> =
  Object.freeze({
    country: ['state', 'district'],
    state: ['district'],
    district: [],
  });

export const EMPTY_FILTER_MODEL: Readonly<FilterModel> = Object.freeze({
  country: null,
  state: null,
  district: null,
  status: '',
  search: '',
});
@Component({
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
  selector: 'app-add-tehsil',
  templateUrl: './add-tehsil.component.html',
  styleUrl: './add-tehsil.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddTehsilComponent implements OnInit {
  private fb = inject(FormBuilder);
  private readonly tehsilStateService = inject(TehsilStateService);
  private modalService = inject(ConfirmationModalService);
  private toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  formInvalid = signal(true);
  countryOptions = COUNTRY_RESPONSE.data;
  stateOptions = STATE_RESPONSE.data;
  districtOptions = DISTRICT_RESPONSE.data;
  selectedOptions: Record<string, DropdownOption> = {};
  filteredState: typeof this.stateOptions = [];
  filteredDistrict: typeof this.districtOptions = [];
  searchValue = '';
  // statusValue = 'ALL';
  tehsilData = signal<Tehsil[]>([]);
  tehsilForm!: FormGroup;
  @ViewChild('deleteTehsilTemplate')
  deleteTehsilTemplate!: TemplateRef<ModalTemplateContext<Tehsil>>;

  isEditMode = false;
  selectedTehsilId: number | null = null;
  // Each filter has a column key, label, and value
  model = signal<FilterModel>({
    country: null,
    state: null,
    district: null,
    status: '',
    search: '',
  });

  activeFilters = signal<ActiveFilter[]>([]);
  // Track which column and direction is active
  sortState = signal<{ column: keyof Tehsil; direction: 'asc' | 'desc' } | null>(null);
  sortableKeys: (keyof Tehsil)[] = ['country', 'state', 'district', 'tehsil_code', 'status'];
  page = signal(1);
  pageSize = signal(4);

  img = IMAGES;

  statusOptions = [
    { label: 'Active', value: 'active' },
    { label: 'Pending', value: 'pending' },
    { label: 'Inactive', value: 'inactive' },
  ];

  controls = [
    {
      control: 'state',
      dependsOn: ['country'],
    },
    {
      control: 'tehsil_name',
      dependsOn: ['country', 'state'],
    },
    {
      control: 'tehsil_code',
      dependsOn: ['country', 'state'],
    },
    {
      control: 'status',
      dependsOn: ['country', 'state'],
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

  initTehsilForm(): void {
    this.tehsilForm = this.fb.group({
      country: ['', Validators.required],
      state: ['', Validators.required],
      district: ['', Validators.required],
      tehsil_name: ['', [Validators.required, Validators.pattern(/^[A-Za-zÀ-ÿ\s'-]{2,50}$/)]],
      tehsil_code: [null, [Validators.required, Validators.pattern(/^\d{1,10}$/)]],
      status: [false],
    });
  }
  ngOnInit(): void {
    this.initTehsilForm();
    this.tehsilForm.statusChanges
      .pipe(startWith(this.tehsilForm.status), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.formInvalid.set(this.tehsilForm.invalid),
        error: () =>
          this.handleError('Failed', 'Unable to change category status. Please try again.'),
      });

    // Load data from service with proper handling
    this.loadDistrictData();
    this.updateControlStates();
  }

  loadDistrictData(): void {
    this.tehsilStateService
      .loadOnce()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data: Tehsil[]): void => {
          // this.originalDistrict = structuredClone(data);
          this.tehsilData.set(structuredClone(data));
          this.page.set(1);
        },
        error: (): void => {
          this.handleError('Load failed', 'Unable to load taluka districtsData. Please try again.');
        },
      });
  }

  // Define error messages for each control
  errorMessages: Record<string, Record<string, string>> = {
    country: {
      required: 'Country Name is required',
    },
    state: {
      required: 'State is required',
    },
    district: {
      required: 'District is required',
    },
    tehsil_name: {
      required: 'Taluka Name is required',
      pattern:
        'Please enter a valid taluka name (letters, spaces, apostrophes, hyphens; 2–50 characters).',
    },
    tehsil_code: {
      required: 'Taluka Code is required',
      pattern: 'Enter a valid Taluka Code (e.g., 001)',
    },
  };

  getError(controlName: string): string {
    const control = this.tehsilForm.get(controlName);
    if (!control || !control.touched || !control.errors) return '';

    const firstErrorKey = Object.keys(control.errors)[0];
    return this.errorMessages[controlName]?.[firstErrorKey] ?? 'Invalid value.';
  }

  get f() {
    return this.tehsilForm.controls;
  }
  columns: TableColumn[] = [
    { key: 'id', header: '#', width: '100px' },
    { key: 'state', header: 'State', sortable: true, width: '300px' },
    { key: 'district', header: 'District', sortable: true, width: '300px' },
    // tehsil_name
    { key: 'tehsil_name', header: 'Taluka Name', sortable: true, width: '300px' },
    { key: 'tehsil_code', header: 'Taluka Code', sortable: true, width: '200px' },
    { key: 'status', header: 'Status', sortable: true, width: '200px' },
    { key: 'actions', header: 'Actions', width: '200px' },
  ];

  search = signal('');
  statusFilter = signal<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');

  filteredStateOptions = computed(() => {
    const countryId = this.model().country;
    if (!countryId) return [];
    return this.stateOptions.filter((s) => String(s.countryId) === String(countryId));
  });

  filteredDistrictOptions = computed(() => {
    const stateId = this.model().state;
    if (!stateId) return [];
    return this.districtOptions.filter((d) => String(d.stateId) === String(stateId));
  });

  isStateDisabled = computed(() => !this.model().country);
  isDistrictDisabled = computed(() => !this.model().state);

  pagedReligions = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filteredTehsil().slice(start, start + this.pageSize());
  });

  showingTo = computed(() => Math.min(this.page() * this.pageSize(), this.totalRecords()));

  totalRecords = computed(() => this.filteredTehsil().length);

  saveTehsil(): void {
    if (this.tehsilForm.invalid) {
      this.tehsilForm.markAllAsTouched();
      return;
    }

    const formValue = this.tehsilForm.getRawValue();
    const existingRecord = this.isEditMode
      ? this.tehsilData().find((record: Tehsil) => record.id === this.selectedTehsilId)
      : null;
    const now = new Date().toISOString();
    const tehsilPayload: Tehsil = {
      id: this.isEditMode ? this.selectedTehsilId! : Date.now(),
      country: formValue.country,
      state: formValue.state,
      district: formValue.district,
      tehsil_name: formValue.tehsil_name.trim(),
      tehsil_code: 'TAL_' + formValue.tehsil_code,
      status: formValue.status,
      created_by: existingRecord?.created_by ?? 'Admin',
      created_on: existingRecord?.created_on ?? now,
      last_updated_by: 'Admin',
      last_updated_on: now,
    };

    const action$: Observable<Tehsil> = this.isEditMode
      ? this.tehsilStateService.updateTehsil(tehsilPayload)
      : this.tehsilStateService.addTehsil(tehsilPayload);
    const actionLabel: string = this.isEditMode ? 'Taluka updated' : 'Taluka added';
    action$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (): void => {
        this.tehsilStateService.invalidate();
        this.loadDistrictData();
        this.resetTehsilForm();
        // this.formInvalid.set(true);  //addCategory it when API connect
        this.handleSuccess(actionLabel);
      },
      error: (): void => {
        this.handleError(actionLabel, 'Unable to save taluka. Please try again.');
      },
    });
    this.formInvalid.set(true);
  }

  editTehsil(row: Tehsil): void {
    this.isEditMode = true;
    this.selectedTehsilId = row.id;

    this.tehsilForm.patchValue({
      country: row.country,
      state: row.state,
      district: row.district,
      tehsil_name: row.tehsil_name,
      tehsil_code: String(row.tehsil_code).replace(/\D/g, ''), // Remove 'TAL_' prefix for editing
      status: row.status,
    });
    this.updateControlStates();
  }

  dropdownValueChange(type: string, value: DropdownOption | DropdownOption[] | null): void {
    // Clear selected option if value is null or multi-select
    if (!value || Array.isArray(value)) {
      delete this.selectedOptions[type];

      switch (type) {
        case 'country':
          this.resetField('state', true);
          // this.resetField('district', true);
          break;

        case 'state':
          this.resetField('district', true);
          break;
      }

      return;
    }

    // Store selected option
    this.selectedOptions[type] = value;

    switch (type) {
      case 'country':
        this.filteredState = this.stateOptions.filter((state) => state.countryId === value.value);
        this.resetField('state', false);
        this.resetField('district', true);
        break;

      case 'state':
        this.filteredDistrict = this.districtOptions.filter(
          (district) => district.stateId === value.value,
        );
        this.resetField('district', false);
        break;

      case 'Tehsil':
        // Future logic if needed
        break;
    }

    this.updateControlStates();
  }

  private resetField(field: 'state' | 'district', disable: boolean): void {
    this.f[field].reset();

    if (disable) {
      this.f[field].disable();

      if (field === 'state') {
        this.filteredState = [];
      } else if (field === 'district') {
        this.filteredDistrict = [];
      }
    } else {
      this.f[field].enable();
    }

    delete this.selectedOptions[field];
  }

  deleteTehsil(row: Tehsil): void {
    this.modalService.open<Tehsil>({
      title: `Delete "${row.tehsil_name}"`,
      subtitle: '',
      data: row,
      template: this.deleteTehsilTemplate,
      onConfirm: (): void => {
        if (row.id === null) return;
        this.tehsilStateService
          .removeTehsil(row.id)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: (): void => {
              this.tehsilStateService.invalidate();
              this.loadDistrictData();
              this.resetTehsilForm();
              this.updateControlStates();
              this.toastService.success('Taluka deleted', {
                description: 'The District has been deleted successfully.',
              });
            },
            error: (): void => {
              this.handleError('Delete failed', 'Unable to delete the taluka. Please try again.');
            },
          });
      },
    });
  }

  getOptionLabel(options: DropdownOption[], value: string | number): string {
    const option = options.find((opt) => opt.value === value);
    return option ? option.label : String(value);
  }

  resetTehsilForm(): void {
    this.isEditMode = false;
    this.selectedOptions = {};
    this.selectedTehsilId = null;
    this.tehsilForm.reset();
    this.tehsilForm.markAsPristine();
    this.tehsilForm.markAsUntouched();
    this.tehsilForm.updateValueAndValidity();
    this.formInvalid.set(true);
    this.updateControlStates();
  }

  toggleTehsilStatus(row: Tehsil): void {
    const enable = !row.status;
    this.modalService.open({
      title: enable ? 'Enable Taluka?' : 'Disable Taluka?',
      subtitle: `Are you sure you want to ${enable ? 'enable' : 'disable'} "${row.tehsil_name}"?`,
      highlitedsubtitle: enable
        ? 'The Taluka will become available for use.'
        : 'The Taluka will no longer be available for use.',
      confirmLabel: enable ? 'Enable' : 'Disable',
      confirmButtonClass: enable
        ? 'bg-green-600 hover:bg-green-700'
        : 'bg-red-700 hover:bg-red-600',
      onConfirm: (): void => this.updatedDistrictStatus(row, enable),
    });
    // this.updateControlStates();
  }

  private updatedDistrictStatus(row: Tehsil, status: boolean): void {
    if (row.id === null) return;

    const updatedTehsil: Tehsil = {
      ...structuredClone(row),
      status,
      last_updated_by: 'Admin',
      last_updated_on: new Date().toISOString(),
    };

    this.tehsilStateService
      .updateTehsil(updatedTehsil)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (): void => {
          this.tehsilStateService.invalidate();
          this.loadDistrictData();
          this.handleSuccess(
            status ? 'Taluka enabled ' : 'Taluka disabled ',
            status
              ? 'The Taluka is now available for use.'
              : 'The Taluka is no longer available for use.',
          );
        },
        error: (): void => {
          this.handleError(
            `Update Status`,
            'Unable to Taluka the Taluka status. Please try again.',
          );
        },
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

  setSort(column: keyof Tehsil) {
    //  if (!this.sortableKeys.includes(column)) {
    //   return; // ignore clicks on non-sortable columns
    // }
    this.sortState.update((state) => {
      if (state?.column === column) {
        // toggle direction
        return { column, direction: state.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { column, direction: 'asc' };
    });
  }

  onFilterChange(key: FilterKey, label: string, value: string): void {
    this.model.update((current) => {
      const updated: FilterModel = { ...current, [key]: this.coerceValue(key, value) };

      if (this.isCascadingKey(key)) {
        for (const childKey of CASCADE_CHILDREN[key]) {
          updated[childKey] = null; // safe: childKey is CascadingFilterKey, field is number | null
        }
      }
      return updated;
    });

    const normalized = key === 'status' && value === 'ALL' ? '' : value;
    const childKeysToClear: FilterKey[] = this.isCascadingKey(key) ? CASCADE_CHILDREN[key] : [];

    this.activeFilters.update((filters) => {
      const remaining = filters.filter((f) => f.key !== key && !childKeysToClear.includes(f.key));
      return normalized ? [...remaining, { key, label, value: normalized }] : remaining;
    });
  }

  private isCascadingKey(key: FilterKey): key is CascadingFilterKey {
    return key === 'country' || key === 'state' || key === 'district';
  }

  private coerceValue(key: FilterKey, value: string): FilterModel[keyof FilterModel] {
    if (this.isCascadingKey(key)) {
      return value === '' ? null : Number(value);
    }
    return value; // status, search stay strings
  }

  removeFilter(key: FilterKey): void {
    const childKeysToClear: FilterKey[] = this.isCascadingKey(key) ? CASCADE_CHILDREN[key] : [];
    const keysToClear: FilterKey[] = [key, ...childKeysToClear];

    this.activeFilters.update((filters) => filters.filter((f) => !keysToClear.includes(f.key)));

    this.model.update((current) => {
      const updated: FilterModel = { ...current };

      for (const k of keysToClear) {
        if (this.isCascadingKey(k)) {
          updated[k] = null; // number | null field — safe
        } else {
          updated[k] = ''; // 'status' | 'search' — safe, both are string
        }
      }
      return updated;
    });
  }

  clearFilters(): void {
    this.activeFilters.set([]);
    this.model.set(EMPTY_FILTER_MODEL);
  }

  private readonly matchers: Partial<Record<FilterKey, (row: Tehsil, value: string) => boolean>> = {
    status: (row, value) => {
      if (!value) return true;
      return row.status === (value.toLowerCase() === 'active');
    },
    search: (row, value) => {
      if (!value) return true;

      const searchValue = value.toString().toLowerCase();

      return (
        row.tehsil_name.toLowerCase().includes(searchValue) ||
        row.tehsil_code.toString().toLowerCase().includes(searchValue)
      );
    },
  };

  filteredTehsil = computed(() => {
    const data = this.activeFilters().reduce((rows, filter) => {
      const match =
        this.matchers[filter.key] ??
        ((row: Tehsil, value: string) => {
          const rowVal = row[filter.key as keyof Tehsil];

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
    }, this.tehsilData());

    return this.sortRows(data);
  });

  private sortRows(data: Tehsil[]): Tehsil[] {
    const sort = this.sortState();
    if (!sort || !this.columns.find((c) => c.key === sort.column)?.sortable) return data;

    return [...data].sort((a, b) => {
      const aVal = String(a[sort.column]).toLowerCase();
      const bVal = String(b[sort.column]).toLowerCase();
      return aVal === bVal ? 0 : (aVal < bVal ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
    });
  }

  private handleError(action: string, description: string = 'An error occurred.'): void {
    this.toastService.error(`${action} failed!`, { description });
  }

  private handleSuccess(
    action: string,
    description: string = 'Your changes have been saved.',
  ): void {
    this.toastService.success(`${action} successfully!`, { description });
  }
}
