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

import { Country, TableColumn } from '../country-model';
import { CountryStateService } from '../country-config.service';
import { ConfirmationModalService } from '../../../confirmation-model/confirmation-modal.service';
import { IMAGES } from '../../../../../utils/images.constants';
import { IconComponent } from '../../../../../shared/components/atomic/icon/icon.component';
import { ConfirmationModalComponent } from '../../../confirmation-model/confirmation-model.component';
import { ButtonComponent } from '../../../../../shared/components/atomic/buttons/button.component';
import { InputboxComponent } from '../../../../../shared/components/atomic/inputbox/inputbox.component';
import { DropdownComponent } from '../../../../../shared/components/atomic/dropdowns/dropdown.component';
import { CardComponent } from '../../../../../shared/components/molecules/cards/card.component';
import { TextTransformDirective } from '../../../../../shared/directives/appTextTransform.directive';
import { ToastService } from '../../../../../shared/services/toast.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { startWith } from 'rxjs';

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
    // CardComponent
  ],
  selector: 'app-add-country',
  templateUrl: './add-country.component.html',
  styleUrl: './add-country.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddCountryComponent implements OnInit {
  private fb = inject(FormBuilder);
  private readonly countryService = inject(CountryStateService);
  private modalService = inject(ConfirmationModalService);
  private readonly destroyRef = inject(DestroyRef);
  private toastService = inject(ToastService);
  formInvalid = signal(true);
  searchValue = '';
  statusValue = 'ALL';
  countrysData = signal<Country[]>([]);
  showConfirmDialog = false;
  selectedCountry: Country | null = null;
  countryForm!: FormGroup;
  isEditMode = false;
  selectedCountryId: number | null = null;
  // Each filter has a column key, label, and value
  activeFilters = signal<{ key: keyof Country; label: string; value: string | boolean }[]>([]);
  // Track which column and direction is active
  sortState = signal<{ column: keyof Country; direction: 'asc' | 'desc' } | null>(null);
  sortableKeys: (keyof Country)[] = ['country_name', 'country_label', 'dial_code', 'status'];
  page = signal(1);
  pageSize = signal(4);

  img = IMAGES;

  statusOptions = [
    { label: 'Active', value: 'active' },
    { label: 'Pending', value: 'pending' },
    { label: 'Inactive', value: 'inactive' },
  ];

  initCountryForm(): void {
    this.countryForm = this.fb.group({
      country_name: ['', [Validators.required, Validators.pattern(/^[A-Za-zÀ-ÿ\s'-]{2,50}$/)]],
      country_label: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(3),
          Validators.pattern(/^[A-Za-z]{3}$/),
        ],
      ],
      dial_code: [
        null,
        [
          Validators.required,
          Validators.min(1),
          Validators.max(999),
          Validators.pattern(/^[1-9]\d{0,2}$/),
        ],
      ],
      status: [false],
    });
  }

  ngOnInit(): void {
    this.initCountryForm();
    //  Subscription with next/error/complete
    this.countryForm.statusChanges
      .pipe(startWith(this.countryForm.status), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.formInvalid.set(this.countryForm.invalid),
        error: (): void => this.handleError('Load'),
      });

    // Load data from service with proper handling
    this.loadCountryData();
  }

  loadCountryData(): void {
    this.countryService
      .loadOnce()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          // this.originalNameSuffixs = structuredClone(data);
          this.countrysData.set(structuredClone(data));
        },
        error: (): void => {
          this.handleError('Load failed', 'Unable to load Country . Please try again.');
        },
      });
  }

  // Define error messages for each control
  errorMessages: Record<string, Record<string, string>> = {
    country_name: {
      required: 'Country Name is required',
      minlength: 'Country name must be at least 2 characters.',
      maxlength: 'Country name cannot exceed 50 characters.',
      pattern:
        'Please enter a valid country name (letters, spaces, apostrophes, hyphens; 2–50 characters).',
    },
    country_label: {
      required: 'Country Code is required',
      minlength: 'Country code must be exactly 3 uppercase letters.',
      maxlength: 'Country code must be exactly 3 uppercase letters.',
      pattern: 'Country code must contain exactly 3 uppercase letters (e.g., IND, USA, GBR).',
    },
    dial_code: {
      required: 'Dial Code is required',
      pattern: 'Enter a valid dial code (1-999) without leading zeros.',
      min: 'Dial Code must be greater than or equal to 1',
      max: 'Dial Code must be less than or equal to 999',
    },
  };

  getError(controlName: string): string {
    const control = this.countryForm.get(controlName);
    if (!control || !control.touched || !control.errors) return '';

    const firstErrorKey = Object.keys(control.errors)[0];
    return this.errorMessages[controlName]?.[firstErrorKey] ?? 'Invalid value.';
  }

  get statusControl() {
    return this.countryForm.get('status');
  }

  columns: TableColumn[] = [
    { key: 'id', header: '#', width: '100px' },
    { key: 'country_name', header: 'Country Name', sortable: true, width: '200px' },
    { key: 'country_label', header: 'Country Code', sortable: true, width: '200px' },
    { key: 'dial_code', header: 'Dial Code', sortable: true, width: '200px' },
    { key: 'status', header: 'Status', sortable: true, width: '200px' },
    { key: 'actions', header: 'Actions', width: '200px' },
  ];

  search = signal('');
  statusFilter = signal<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');

  pagedCountrys = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filteredCountrys().slice(start, start + this.pageSize());
  });

  showingTo = computed(() => Math.min(this.page() * this.pageSize(), this.totalRecords()));

  totalRecords = computed(() => this.filteredCountrys().length);

  saveCountry(): void {
    if (this.countryForm.invalid) {
      this.countryForm.markAllAsTouched();
      return;
    }

    const formValue = this.countryForm.getRawValue();
    const existingRecord = this.isEditMode
      ? this.countrysData().find((record: Country) => record.id === this.selectedCountryId)
      : null;
    const now = new Date().toISOString();
    const countryPayload: Country = {
      id: this.isEditMode ? this.selectedCountryId! : Date.now(),
      country_name: formValue.country_name.trim(),
      country_label: formValue.country_label.trim().toUpperCase(),
      dial_code: formValue.dial_code,
      status: formValue.status,
      created_by: existingRecord?.created_by ?? 'Admin',
      created_on: existingRecord?.created_on ?? now,
      last_updated_by: 'Admin',
      last_updated_on: now,
    };

    const action$ = this.isEditMode
      ? this.countryService.updateCountry(countryPayload)
      : this.countryService.saveCountry(countryPayload);

    const actionLabel = this.isEditMode ? 'Country updated' : 'Country added';

    action$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (): void => {
        this.countryService.invalidate();
        this.loadCountryData();
        this.resetCountryForm();
        // this.formInvalid.set(true);  //add it when API connect
        this.handleSuccess(actionLabel);
      },
      error: (): void => {
        this.handleError(actionLabel, 'Unable to save Country. Please try again.');
      },
    });
    this.formInvalid.set(true);
  }

  editCountry(row: Country): void {
    this.isEditMode = true;
    this.selectedCountryId = row.id;

    this.countryForm.patchValue({
      country_name: row.country_name,
      country_label: row.country_label,
      dial_code: row.dial_code,
      status: row.status,
    });
  }

  deleteCountry(row: Country): void {
    this.selectedCountry = row;
    this.showConfirmDialog = true;
  }

  confirmDelete(): void {
    if (!this.selectedCountry) return;

    this.countryService
      .deleteCountry(this.selectedCountry.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (): void => {
          // Clear cached GET response
          this.countryService.invalidate();
          this.loadCountryData();
          this.resetCountryForm();
          this.handleSuccess('Country deleted');
        },
        error: (): void => {
          this.handleError(`Delete`, 'Unable to delete the Country. Please try again.');
        },
      });

    this.closeDialog();
  }

  closeDialog(): void {
    this.showConfirmDialog = false;
    this.selectedCountry = null;
    this.resetCountryForm();
  }

  resetCountryForm(): void {
    this.isEditMode = false;
    this.selectedCountryId = null;
    this.countryForm.reset();
    this.countryForm.markAsPristine();
    this.countryForm.markAsUntouched();
    this.countryForm.updateValueAndValidity();
    this.formInvalid.set(true);
  }

  toggleCountryStatus(row: Country): void {
    const enable = !row.status;
    this.modalService.open({
      title: enable ? 'Enable Country?' : 'Disable Country?',
      subtitle: `Are you sure you want to ${enable ? 'enable' : 'disable'} "${row.country_label}"?`,
      highlitedsubtitle: enable
        ? 'The Country will become available for use.'
        : 'The Country will no longer be available for use.',
      confirmLabel: enable ? 'Enable' : 'Disable',
      confirmButtonClass: enable
        ? 'bg-green-600 hover:bg-green-700'
        : 'bg-red-700 hover:bg-red-600',
      onConfirm: () => {
        this.updateCountryStatus(row, enable);
      },
    });
  }

  private updateCountryStatus(row: Country, status: boolean): void {
    if (row.id === null) {
      return;
    }

    const updatedcountry: Country = {
      ...structuredClone(row),
      status,
      last_updated_by: 'Admin',
      last_updated_on: new Date().toISOString(),
    };

    this.countryService
      .updateCountry(updatedcountry)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (): void => {
          this.countryService.invalidate(); // Clear cached GET response
          this.loadCountryData();
          this.handleSuccess(
            status ? 'Country enabled ' : 'Country disabled ',
            status
              ? 'The Country is now available for use.'
              : 'The Country will no longer be available for use.',
          );
        },
        error: (): void => {
          this.handleError(
            `update Status`,
            'Unable to update the Country status. Please try again.',
          );
        },
      });
  }

  private handleSuccess(
    action: string,
    description: string = 'Your changes have been saved.',
  ): void {
    this.loadCountryData();
    this.toastService.success(`${action} successfully!`, { description });
  }

  private handleError(action: string, description: string = 'An error occurred.'): void {
    this.toastService.error(`${action} failed!`, { description });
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

  updateFilter(key: keyof Country, label: string, value: string | boolean) {
    this.activeFilters.update((filters) => {
      const others = filters.filter((f) => f.key !== key);
      return value ? [...others, { key, label, value }] : others;
    });
  }

  removeFilter(key: keyof Country) {
    this.activeFilters.update((filters) => filters.filter((f) => f.key !== key));
  }

  setSort(column: keyof Country) {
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

  filteredCountrys = computed(() => {
    let data = [...this.countrysData()];

    this.activeFilters().forEach((filter) => {
      if (filter.key === 'status') {
        if (filter.value === 'active') {
          data = data.filter((r) => r.status === true);
        } else if (filter.value === 'inactive') {
          data = data.filter((r) => r.status === false);
        }
      } else {
        data = data.filter((r) =>
          String(r[filter.key]).toLowerCase().includes(String(filter.value).toLowerCase()),
        );
      }
    });

    const sort = this.sortState();
    if (sort && this.columns.find((c) => c.key === sort.column)?.sortable) {
      data.sort((a, b) => {
        const aVal = String(a[sort.column]).toLowerCase();
        const bVal = String(b[sort.column]).toLowerCase();
        if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return data;
  });

  onSearch(value: string) {
    this.searchValue = value;
    this.updateFilter('country_name', 'Country Name', value);
  }

  onStatusChange(value: string) {
    this.statusValue = value;
    if (value === 'ALL') {
      this.removeFilter('status');
    } else {
      this.updateFilter('status', 'Status', value);
    }
  }

  clearFilters() {
    this.activeFilters.set([]);
    this.page.set(1);

    // reset ngModel values
    this.searchValue = '';
    this.statusValue = 'ALL';
  }
}
