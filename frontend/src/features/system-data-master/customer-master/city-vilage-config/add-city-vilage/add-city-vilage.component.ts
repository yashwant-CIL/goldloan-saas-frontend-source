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
  City,
  COUNTRY_RESPONSE,
  STATE_RESPONSE,
  TableColumn,
  DISTRICT_RESPONSE,
  TEHSIL_RESPONSE,
  FilterModel,
  FilterKey,
  CASCADE_CHILDREN,
  CascadingFilterKey,
  EMPTY_FILTER_MODEL,
  ActiveFilter,
} from '../city-vilage.model';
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
import { CityStateService } from '../city-vilage-service';
import { TextTransformDirective } from '../../../../../shared/directives/appTextTransform.directive';
import { Observable, startWith } from 'rxjs';
import { ToastService } from '../../../../../shared/services/toast.service';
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
  selector: 'app-add-city-vilage',
  templateUrl: './add-city-vilage.component.html',
  styleUrl: './add-city-vilage.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddCityVilageComponent implements OnInit {
  private fb = inject(FormBuilder);
  private readonly state = inject(CityStateService);
  private modalService = inject(ConfirmationModalService);
  private toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  countryOptions = COUNTRY_RESPONSE.data;
  stateOptions = STATE_RESPONSE.data;
  districtOptions = DISTRICT_RESPONSE.data;
  tehsilOption = TEHSIL_RESPONSE.data;
  selectedOptions: Record<string, DropdownOption> = {};

  filteredState: typeof this.stateOptions = [];
  filteredDistrict: typeof this.districtOptions = [];
  filterdTehsil: typeof this.tehsilOption = [];
  searchValue = '';
  cityData = signal<City[]>([]);
  originalCityData: City[] = [];
  cityForm!: FormGroup;
  formInvalid = signal(true);

  @ViewChild('deleteCityTemplate')
  deleteCityTemplate!: TemplateRef<ModalTemplateContext<City>>;

  isEditMode = false;
  selectedReligionId: number | null = null;
  // Each filter has a column key, label, and value
  model = signal<FilterModel>({
    country: null,
    state: null,
    district: null,
    tehsil: null,
    status: '',
    search: '',
  });

  activeFilters = signal<ActiveFilter[]>([]);
  // Track which column and direction is active
  sortState = signal<{ column: keyof City; direction: 'asc' | 'desc' } | null>(null);
  sortableKeys: (keyof City)[] = ['country', 'state', 'district', 'pin_code', 'status'];
  page = signal(1);
  pageSize = signal(4);

  img = IMAGES;

  statusOptions = [
    { label: 'Active', value: 'active' },
    { label: 'Pending', value: 'pending' },
    { label: 'Inactive', value: 'inactive' },
  ];

  cityFormInit(): void {
    this.cityForm = this.fb.group({
      country: ['', Validators.required],
      state: ['', Validators.required],
      district: ['', Validators.required],
      tehsil: ['', Validators.required],
      city_name: ['', [Validators.required, Validators.pattern(/^[A-Za-zÀ-ÿ\s'-]{2,50}$/)]],
      location_type: ['CITY', Validators.required],
      pin_code: ['', [Validators.required, Validators.pattern(/^[0-9]{6}$/)]],
      status: [false],
    });
  }

  changeLocationType(type: 'CITY' | 'VILLAGE'): void {
    this.f['location_type'].setValue(type);
  }

  controls = [
    {
      control: 'state',
      dependsOn: ['country'],
    },
    {
      control: 'district',
      dependsOn: ['country', 'state'],
    },
    {
      control: 'tehsil',
      dependsOn: ['country', 'state', 'district'],
    },
    {
      control: 'city_name',
      dependsOn: ['country', 'state', 'district', 'tehsil'],
    },
    {
      control: 'pin_code',
      dependsOn: ['country', 'state', 'district', 'tehsil'],
    },
    {
      control: 'status',
      dependsOn: ['country', 'state', 'district', 'tehsil'],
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
    this.cityFormInit();
    //  Subscription with next/error/complete
    this.cityForm.statusChanges
      .pipe(startWith(this.cityForm.status), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.formInvalid.set(this.cityForm.invalid),
        error: () =>
          this.handleError('Failed', 'Unable to change category status. Please try again.'),
      });

    // Load data from service with proper handling
    this.loadCityData();
    this.updateControlStates();
  }

  loadCityData(): void {
    this.state
      .loadOnce()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data: City[]): void => {
          this.originalCityData = structuredClone(data);
          this.cityData.set(structuredClone(data));
          this.page.set(1);
        },
        error: (): void => {
          this.handleError('Load failed', 'Unable to load City/Vilage . Please try again.');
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
    tehsil: {
      required: 'Taluka is required',
    },
    city_name: {
      required: 'City is required',
      pattern:
        'Please enter a valid city/vilage name (letters, spaces, apostrophes, hyphens; 2–50 characters).',
    },
    pin_code: {
      // required: 'City Code is required',
      pattern: 'Enter a valid 6-digit PIN Code (e.g., 411001).',
    },
  };

  getError(controlName: string): string {
    const control = this.cityForm.get(controlName);
    if (!control || !control.touched || !control.errors) return '';

    const firstErrorKey = Object.keys(control.errors)[0];
    return this.errorMessages[controlName]?.[firstErrorKey] ?? 'Invalid value.';
  }

  get f() {
    return this.cityForm.controls;
  }
  tableColumn: TableColumn[] = [
    { key: 'id', header: '#', width: '100px' },
    { key: 'district', header: 'District', sortable: true, width: '300px' },
    { key: 'tehsil', header: 'Taluka', sortable: true, width: '300px' },
    { key: 'city_name', header: 'City/Village Name ', sortable: true, width: '300px' },
    { key: 'location_type', header: 'Type ', sortable: true, width: '200px' },
    { key: 'pin_code', header: 'Pincode', sortable: true, width: '200px' },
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

  filteredTehsilOptions = computed(() => {
    const districtId = this.model().district;
    if (!districtId) return [];
    return this.tehsilOption.filter((t) => String(t.districtId) === String(districtId));
  });

  // ---- disabled state, derived — never set manually ----
  isStateDisabled = computed(() => !this.model().country);
  isDistrictDisabled = computed(() => !this.model().state);
  isTehsilDisabled = computed(() => !this.model().district);

  pagedReligions = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filteredCityVilage().slice(start, start + this.pageSize());
  });

  showingTo = computed(() => Math.min(this.page() * this.pageSize(), this.totalRecords()));

  totalRecords = computed(() => this.filteredCityVilage().length);

  saveCity(): void {
    if (this.cityForm.invalid) {
      this.cityForm.markAllAsTouched();
      return;
    }

    const formValue = this.cityForm.getRawValue();
    const existingRecord = this.isEditMode
      ? this.cityData().find((record: City) => record.id === this.selectedReligionId)
      : null;
    const now = new Date().toISOString();
    const cityPayload: City = {
      id: this.isEditMode ? this.selectedReligionId! : null,
      country: formValue.country,
      state: formValue.state,
      location_type: formValue.location_type,
      district: formValue.district,
      tehsil: formValue.tehsil,
      city_name: formValue.city_name.trim(),
      pin_code: formValue.pin_code.trim(),
      status: formValue.status,
      created_by: existingRecord?.created_by ?? 'Admin',
      created_on: existingRecord?.created_on ?? now,
      last_updated_by: 'Admin',
      last_updated_on: now,
    };

    const action$: Observable<City> = this.isEditMode
      ? this.state.updateCity(cityPayload)
      : this.state.addCity(cityPayload);
    const actionLabel: string = this.isEditMode ? 'City updated' : 'City added';
    action$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (): void => {
        this.state.invalidate();
        this.loadCityData();
        this.resetCityForm();
        // this.formInvalid.set(true);  //addCategory it when API connect
        this.handleSuccess(actionLabel);
      },
      error: (): void => {
        this.handleError(actionLabel, 'Unable to save City. Please try again.');
      },
    });
    this.formInvalid.set(true);
  }

  editCity(row: City): void {
    this.isEditMode = true;
    this.selectedReligionId = row.id;
    console.log('.row', row);
    this.cityForm.patchValue({
      country: row.country,
      state: row.state,
      district: row.district,
      location_type: row.location_type,
      tehsil: row.tehsil,
      city_name: row.city_name,
      pin_code: row.pin_code,
      status: row.status,
    });
    this.updateControlStates();
    // this.updatePostalCodeValidator(Number(row.country));
  }

  dropdownValueChange(type: string, value: DropdownOption | DropdownOption[] | null): void {
    // Clear selected option if value is null or multi-select
    if (!value || Array.isArray(value)) {
      delete this.selectedOptions[type];

      switch (type) {
        case 'country':
          this.resetField('state', true);
          this.resetField('district', true);
          this.resetField('tehsil', true);
          break;

        case 'state':
          this.resetField('district', true);
          this.resetField('tehsil', true);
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
        this.resetField('tehsil', true);
        break;

      case 'state':
        this.filteredDistrict = this.districtOptions.filter(
          (district) => district.stateId === value.value,
        );
        this.resetField('district', false);
        this.resetField('tehsil', true);
        break;

      case 'district':
        this.filterdTehsil = this.tehsilOption.filter(
          (tehsil) => tehsil.districtId === value.value,
        );
        //  below condition disable enable after district selected or have value
        this.resetField('tehsil', false);
        break;
    }
    this.updateControlStates();
  }

  private resetField(field: 'state' | 'district' | 'tehsil', disable: boolean): void {
    this.f[field].reset();

    if (disable) {
      this.f[field].disable();

      if (field === 'state') {
        this.filteredState = [];
      } else if (field === 'district') {
        this.filteredDistrict = [];
      } else if (field === 'tehsil') {
        this.filterdTehsil = [];
      }
    } else {
      this.f[field].enable();
    }

    delete this.selectedOptions[field];
  }

  deleteCity(row: City): void {
    this.modalService.open<City>({
      title: `Delete "${row.city_name}"`,
      subtitle: '',
      data: row,
      template: this.deleteCityTemplate,
      onConfirm: (): void => {
        if (row.id === null) return;
        this.state
          .deleteCity(row.id)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: (): void => {
              this.state.invalidate();
              this.loadCityData();
              this.resetCityForm();
              this.updateControlStates();
              this.handleSuccess(
                'City/Vilage deleted',
                'The City/Vilage has been deleted successfully.',
              );
            },
            error: (): void => {
              this.handleError(
                'Delete failed',
                'Unable to delete the City/Vilage. Please try again.',
              );
            },
          });
      },
    });

    this.resetCityForm();
    this.updateControlStates();
  }

  getOptionLabel(options: DropdownOption[], value: string | number): string {
    const option = options.find((opt) => opt.value === value);
    return option ? option.label : String(value);
  }

  resetCityForm(): void {
    this.isEditMode = false;
    this.selectedOptions = {};
    this.selectedReligionId = null;
    this.cityForm.reset();
    this.cityForm.markAsPristine();
    this.cityForm.markAsUntouched();
    this.cityForm.updateValueAndValidity();
    this.formInvalid.set(true);
    this.updateControlStates();
  }

  toggleCityStatus(row: City): void {
    const enable = !row.status;
    this.modalService.open({
      title: enable ? 'Enable City?' : 'Disable City?',
      subtitle: `Are you sure you want to ${enable ? 'enable' : 'disable'} "${row.city_name}"?`,
      highlitedsubtitle: enable
        ? 'The City will become available for use.'
        : 'The City will no longer be available for use.',
      confirmLabel: enable ? 'Enable' : 'Disable',
      confirmButtonClass: enable
        ? 'bg-green-600 hover:bg-green-700'
        : 'bg-red-700 hover:bg-red-600',
      onConfirm: (): void => this.updateCityVilageStatus(row, enable),
    });
    this.updateControlStates();
  }

  private updateCityVilageStatus(row: City, status: boolean): void {
    if (row.id === null) return;

    const updateCity: City = {
      ...structuredClone(row),
      status,
      last_updated_by: 'Admin',
      last_updated_on: new Date().toISOString(),
    };

    this.state
      .updateCity(updateCity)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (): void => {
          this.state.invalidate();
          this.loadCityData();
          this.handleSuccess(
            status ? 'City enabled ' : 'City disabled ',
            status
              ? 'The City is now available for use.'
              : 'The City is no longer available for use.',
          );
        },
        error: (): void => {
          this.handleError(
            `Update Status`,
            'Unable to updateCityVilageStatus the City status. Please try again.',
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

  setSort(column: keyof City) {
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
    return key === 'country' || key === 'state' || key === 'district' || key === 'tehsil';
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

  private readonly matchers: Partial<Record<FilterKey, (row: City, value: string) => boolean>> = {
    status: (row, value) => {
      if (!value) return true;
      return row.status === (value.toLowerCase() === 'active');
    },
    search: (row, value) =>
      row.city_name.toLocaleLowerCase().includes(value.toLocaleLowerCase()) ||
      row.pin_code.toLocaleLowerCase().includes(value.toLocaleLowerCase()),
  };

  filteredCityVilage = computed(() => {
    const data = this.activeFilters().reduce((rows, filter) => {
      const match =
        this.matchers[filter.key] ??
        ((row: City, value: string) => {
          const rowVal = row[filter.key as keyof City];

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
    }, this.cityData());

    return this.sortRows(data);
  });

  private sortRows(data: City[]): City[] {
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

  private handleSuccess(
    action: string,
    description: string = 'Your changes have been saved.',
  ): void {
    this.toastService.success(`${action} successfully!`, { description });
  }
}
