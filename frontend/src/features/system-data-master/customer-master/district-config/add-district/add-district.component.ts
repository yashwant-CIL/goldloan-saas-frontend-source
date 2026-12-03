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
  District,
  COUNTRY_RESPONSE,
  STATE_RESPONSE,
  TableColumn,
  FilterModel,
  ActiveFilter,
  FilterKey,
  CASCADE_CHILDREN,
  CascadingFilterKey,
  EMPTY_FILTER_MODEL,
} from '../district.model';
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
import { DistrictStateService } from '../district.service';
import { TextTransformDirective } from '../../../../../shared/directives/appTextTransform.directive';
import { ToastService } from '../../../../../shared/services/toast.service';
import { Observable, startWith } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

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
  selector: 'app-add-district',
  templateUrl: './add-district.component.html',
  styleUrl: './add-district.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddDistrictComponent implements OnInit {
  private fb = inject(FormBuilder);
  private readonly districtService = inject(DistrictStateService);
  private modalService = inject(ConfirmationModalService);
  private toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  formInvalid = signal(true);
  countryOptions = COUNTRY_RESPONSE.data;
  stateOptions = STATE_RESPONSE.data;
  selectedOptions: Record<string, DropdownOption> = {};

  filteredState: typeof this.stateOptions = [];
  searchValue = '';
  // statusValue = 'ALL';
  districtsData = signal<District[]>([]);
  districtFormData!: FormGroup;
  @ViewChild('deleteDistrictTemplate')
  deleteDistrictTemplate!: TemplateRef<ModalTemplateContext<District>>;

  isEditMode = false;
  selectedDistrictId: number | null = null;
  // Each filter has a column key, label, and value
  model = signal<FilterModel>({
    country: null,
    state: null,
    status: '',
    search: '',
  });

  activeFilters = signal<ActiveFilter[]>([]);
  // Track which column and direction is active
  sortState = signal<{ column: keyof District; direction: 'asc' | 'desc' } | null>(null);
  sortableKeys: (keyof District)[] = ['country', 'state', 'district_code', 'status'];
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
      control: 'district_name',
      dependsOn: ['country', 'state'],
    },
    {
      control: 'district_code',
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

  initDistrictForm() {
    this.districtFormData = this.fb.group({
      country: ['', Validators.required],
      state: ['', Validators.required],
      district_name: ['', [Validators.required, Validators.pattern(/^[A-Za-zÀ-ÿ\s'-]{2,50}$/)]],
      district_code: ['', [Validators.min(1), Validators.pattern(/^[1-9]\d{0,6}$/)]],
      status: [false],
    });
  }

  ngOnInit(): void {
    this.initDistrictForm();
    //  Subscription with next/error/complete
    this.districtFormData.statusChanges
      .pipe(startWith(this.districtFormData.status), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.formInvalid.set(this.districtFormData.invalid),
        error: () =>
          this.handleError('Failed', 'Unable to change category status. Please try again.'),
      });

    // Load data from service with proper handling
    this.loadDistrictData();
    this.updateControlStates();
  }

  loadDistrictData(): void {
    this.districtService
      .loadOnce()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data: District[]): void => {
          // this.originalDistrict = structuredClone(data);
          this.districtsData.set(structuredClone(data));
          this.page.set(1);
        },
        error: (): void => {
          this.handleError(
            'Load failed',
            'Unable to load District districtsData. Please try again.',
          );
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
    district_name: {
      required: 'District is required',
      minlength: 'Enter at least 2 characters.',
      maxlength: 'Maximum 50 characters allowed.',
      pattern:
        'Please enter a valid district name (letters, spaces, apostrophes, hyphens; 2–50 characters).',
    },
    district_code: {
      required: 'District Code is required',
      pattern: 'Enter a valid code (e.g.490).',
    },
  };

  getError(controlName: string): string {
    const control = this.districtFormData.get(controlName);
    if (!control || !control.touched || !control.errors) return '';

    const firstErrorKey = Object.keys(control.errors)[0];
    return this.errorMessages[controlName]?.[firstErrorKey] ?? 'Invalid value.';
  }

  get f() {
    return this.districtFormData.controls;
  }
  columns: TableColumn[] = [
    { key: 'id', header: '#', width: '100px' },
    { key: 'country', header: 'Country Name', sortable: true, width: '300px' },
    { key: 'state', header: 'State', sortable: true, width: '300px' },
    // District_name
    { key: 'district_name', header: 'District Name', sortable: true, width: '290px' },
    { key: 'district_code', header: 'District Code', sortable: true, width: '290px' },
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

  isStateDisabled = computed(() => !this.model().country);

  pagedReligions = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filteredDistrict().slice(start, start + this.pageSize());
  });

  showingTo = computed(() => Math.min(this.page() * this.pageSize(), this.totalRecords()));

  totalRecords = computed(() => this.filteredDistrict().length);

  saveDistrict(): void {
    console.log(' this.districtFormData.getRawValue()', this.districtFormData.getRawValue());
    if (this.districtFormData.invalid) {
      this.districtFormData.markAllAsTouched();
      return;
    }

    const formValue = this.districtFormData.getRawValue();
    const existingRecord = this.isEditMode
      ? this.districtsData().find((record: District) => record.id === this.selectedDistrictId)
      : null;
    const now = new Date().toISOString();
    const districtPayload: District = {
      id: this.isEditMode ? this.selectedDistrictId! : null,
      country: formValue.country,
      state: formValue.state,
      district_name: formValue.district_name.trim(),
      district_code: formValue.district_code.trim(),
      status: formValue.status,
      created_by: existingRecord?.created_by ?? 'Admin',
      created_on: existingRecord?.created_on ?? now,
      last_updated_by: 'Admin',
      last_updated_on: now,
    };
    const action$: Observable<District> = this.isEditMode
      ? this.districtService.updateDistrict(districtPayload)
      : this.districtService.addDistrict(districtPayload);
    const actionLabel: string = this.isEditMode ? 'District updated' : 'District added';
    action$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (): void => {
        this.districtService.invalidate();
        this.loadDistrictData();
        this.resetDistrictForm();
        // this.formInvalid.set(true);  //addCategory it when API connect
        this.handleSuccess(actionLabel);
      },
      error: (): void => {
        this.handleError(actionLabel, 'Unable to save district. Please try again.');
      },
    });
    this.formInvalid.set(true);
  }

  editDistrict(row: District): void {
    this.isEditMode = true;
    this.selectedDistrictId = row.id;

    this.districtFormData.patchValue({
      country: row.country,
      state: row.state,
      district_name: row.district_name,
      district_code: row.district_code,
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
          this.filteredState = [];
          this.districtFormData.controls['state'].reset();
          this.districtFormData.controls['state'].disable();
          delete this.selectedOptions['state'];
          break;
      }

      return;
    }

    // Store selected option
    this.selectedOptions[type] = value;

    switch (type) {
      case 'country':
        this.filteredState = this.stateOptions.filter((state) => state.countryId === value.value);

        this.districtFormData.controls['state'].reset();
        this.districtFormData.controls['state'].enable();
        delete this.selectedOptions['state'];

        break;

      case 'District':
        // Future logic if needed
        break;
    }
    this.updateControlStates();
  }

  deleteDistrict(row: District): void {
    this.modalService.open<District>({
      title: `Delete "${row.district_name}"`,
      subtitle: '',
      data: row,
      template: this.deleteDistrictTemplate,
      onConfirm: (): void => {
        if (row.id === null) return;
        this.districtService
          .removeDistrict(row.id)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: (): void => {
              this.districtService.invalidate();
              this.loadDistrictData();
              this.resetDistrictForm();
              this.updateControlStates();
              this.toastService.success('District deleted', {
                description: 'The District has been deleted successfully.',
              });
            },
            error: (): void => {
              this.handleError('Delete failed', 'Unable to delete the District. Please try again.');
            },
          });
      },
    });
  }

  getOptionLabel(options: DropdownOption[], value: string | number): string {
    const option = options.find((opt) => opt.value === value);
    return option ? option.label : String(value);
  }

  resetDistrictForm(): void {
    this.isEditMode = false;
    this.selectedOptions = {};
    this.selectedDistrictId = null;
    this.districtFormData.reset();
    this.districtFormData.markAsPristine();
    this.districtFormData.markAsUntouched();
    this.districtFormData.updateValueAndValidity();
    this.formInvalid.set(true);
    this.updateControlStates();
  }

  toggleDistrictStatus(row: District): void {
    const enable = !row.status;
    this.modalService.open({
      title: enable ? 'Enable District?' : 'Disable District?',
      subtitle: `Are you sure you want to ${enable ? 'enable' : 'disable'} "${row.district_name}"?`,
      highlitedsubtitle: enable
        ? 'The District will become available for use.'
        : 'The District will no longer be available for use.',
      confirmLabel: enable ? 'Enable' : 'Disable',
      confirmButtonClass: enable
        ? 'bg-green-600 hover:bg-green-700'
        : 'bg-red-700 hover:bg-red-600',

      onConfirm: (): void => this.updatedDistrictStatus(row, enable),
    });
    this.updateControlStates();
  }

  private updatedDistrictStatus(row: District, status: boolean): void {
    if (row.id === null) return;

    const updatedDistrict: District = {
      ...structuredClone(row),
      status,
      last_updated_by: 'Admin',
      last_updated_on: new Date().toISOString(),
    };

    this.districtService
      .updateDistrict(updatedDistrict)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (): void => {
          this.districtService.invalidate();
          this.loadDistrictData();
          this.handleSuccess(
            status ? 'District enabled ' : 'District disabled ',
            status
              ? 'The District is now available for use.'
              : 'The District is no longer available for use.',
          );
        },
        error: (): void => {
          this.handleError(
            `Update Status`,
            'Unable to District the District status. Please try again.',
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

  setSort(column: keyof District) {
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
    return key === 'country' || key === 'state';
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

  private readonly matchers: Partial<Record<FilterKey, (row: District, value: string) => boolean>> =
    {
      status: (row, value) => {
        if (!value) return true;
        return row.status === (value.toLowerCase() === 'active');
      },
      search: (row, value) =>
        row.district_name.toLocaleLowerCase().includes(value.toLocaleLowerCase()) ||
        row.district_code.toString().toLocaleLowerCase().includes(value.toLocaleLowerCase()),
    };

  filteredDistrict = computed(() => {
    const data = this.activeFilters().reduce((rows, filter) => {
      const match =
        this.matchers[filter.key] ??
        ((row: District, value: string) => {
          const rowVal = row[filter.key as keyof District];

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
    }, this.districtsData());

    return this.sortRows(data);
  });

  private sortRows(data: District[]): District[] {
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
    this.resetDistrictForm();
  }
}
