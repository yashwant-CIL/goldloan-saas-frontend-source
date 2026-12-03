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
  Assets,
  TableColumn,
  FilterModel,
  ActiveFilter,
  FilterKey,
  CASCADE_CHILDREN,
  CascadingFilterKey,
  EMPTY_FILTER_MODEL,
  LOAN_PRODUCT_RESPONSE,
  ASSET_TYPE_RESPONSE,
} from '../assets.model';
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
import { TextTransformDirective } from '../../../../../shared/directives/appTextTransform.directive';
import { ToastService } from '../../../../../shared/services/toast.service';
import { Observable, startWith } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AssetsService } from '../assets.service';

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
  selector: 'app-add-assets',
  templateUrl: './add-assets.component.html',
  styleUrl: './add-assets.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddAssetsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private readonly assetsService = inject(AssetsService);
  private modalService = inject(ConfirmationModalService);
  private toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  formInvalid = signal(true);
  loanProductOptions = LOAN_PRODUCT_RESPONSE.data;
  assetTypeOptions = ASSET_TYPE_RESPONSE.data;
  selectedOptions: Record<string, DropdownOption> = {};

  // filteredState: typeof this.assetTypeOption = [];
  searchValue = '';
  // statusValue = 'ALL';
  assetsData = signal<Assets[]>([]);
  assetFormData!: FormGroup;
  @ViewChild('deleteAssetTemplate')
  deleteAssetTemplate!: TemplateRef<ModalTemplateContext<Assets>>;

  isEditMode = false;
  selectedAssetId: number | null = null;
  // Each filter has a column key, label, and value
  model = signal<FilterModel>({
    loan_product: null,
    asset_type: null,
    status: '',
    search: '',
  });

  activeFilters = signal<ActiveFilter[]>([]);
  // Track which column and direction is active
  sortState = signal<{ column: keyof Assets; direction: 'asc' | 'desc' } | null>(null);
  sortableKeys: (keyof Assets)[] = ['loan_product', 'asset_type', 'asset_code', 'status'];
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
      control: 'asset_type',
      dependsOn: ['loan_product'],
    },
    {
      control: 'asset_name',
      dependsOn: ['loan_product'],
    },
    {
      control: 'asset_label',
      dependsOn: ['loan_product'],
    },
    {
      control: 'asset_code',
      dependsOn: ['loan_product'],
    },
    {
      control: 'status',
      dependsOn: ['loan_product'],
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

  initAssetForm() {
    this.assetFormData = this.fb.group({
      loan_product: ['', Validators.required],
      asset_type: ['', Validators.required],
      asset_name: ['', [Validators.required, Validators.pattern(/^[A-Za-zÀ-ÿ\s'-]{2,50}$/)]],
      asset_label: ['', [Validators.required, Validators.pattern(/^[A-Za-zÀ-ÿ\s'-]{2,50}$/)]],
      asset_code: [
        '',
        [Validators.required, Validators.min(1), Validators.pattern(/^[0-9]\d{0,6}$/)],
      ],
      status: [false],
    });
  }

  ngOnInit(): void {
    this.initAssetForm();
    //  Subscription with next/error/complete
    this.assetFormData.statusChanges
      .pipe(startWith(this.assetFormData.status), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.formInvalid.set(this.assetFormData.invalid),
        error: () =>
          this.handleError('Failed', 'Unable to change category status. Please try again.'),
      });

    // Load data from service with proper handling
    this.loadAssetData();
    this.updateControlStates();
  }

  loadAssetData(): void {
    this.assetsService
      .loadOnce()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data: Assets[]): void => {
          // this.originalDistrict = structuredClone(data);
          this.assetsData.set(structuredClone(data));
          this.page.set(1);
        },
        error: (): void => {
          this.handleError('Load failed', 'Unable to load Assets assetsData. Please try again.');
        },
      });
  }

  // Define error messages for each control
  errorMessages: Record<string, Record<string, string>> = {
    loan_product: {
      required: 'Loan Product is required',
    },
    asset_type: {
      required: 'Asset Type is required',
    },
    asset_name: {
      required: 'Asset Name is required',
      pattern:
        'Please enter a valid asset name (letters, spaces, apostrophes, hyphens; 2–50 characters).',
    },
    asset_label: {
      required: 'Asset Label is required',
      pattern:
        'Please enter a valid asset label (letters, spaces, apostrophes, hyphens; 2–50 characters).',
    },
    asset_code: {
      required: 'Asset Code is required',
      pattern: 'Enter a valid code (e.g.490).',
    },
  };

  getError(controlName: string): string {
    const control = this.assetFormData.get(controlName);
    if (!control || !control.touched || !control.errors) return '';

    const firstErrorKey = Object.keys(control.errors)[0];
    return this.errorMessages[controlName]?.[firstErrorKey] ?? 'Invalid value.';
  }

  get f() {
    return this.assetFormData.controls;
  }

  columns: TableColumn[] = [
    { key: 'id', header: '#', width: '100px' },
    { key: 'asset_name', header: 'Assets Name', sortable: true, width: '290px' },
    { key: 'asset_label', header: 'Label', sortable: true, width: '290px' },
    { key: 'asset_code', header: 'Assets Code', sortable: true, width: '290px' },
    { key: 'status', header: 'Status', sortable: true, width: '200px' },
    { key: 'loan_product', header: 'Loan Product', sortable: true, width: '300px' },
    { key: 'asset_type', header: 'Asset Type', sortable: true, width: '300px' },
    // District_name
    { key: 'actions', header: 'Actions', width: '200px' },
  ];

  search = signal('');
  statusFilter = signal<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');

  // filteredStateOptions = computed(() => {
  //   const countryId = this.model().loan_product;
  //   if (!countryId) return [];
  //   return this.assetTypeOption.filter((s) => String(s.countryId) === String(countryId));
  // });

  isStateDisabled = computed(() => !this.model().loan_product);

  pagedReligions = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filteredDistrict().slice(start, start + this.pageSize());
  });

  showingTo = computed(() => Math.min(this.page() * this.pageSize(), this.totalRecords()));

  totalRecords = computed(() => this.filteredDistrict().length);

  saveAsset(): void {
    console.log(' this.assetFormData.getRawValue()', this.assetFormData.getRawValue());
    if (this.assetFormData.invalid) {
      this.assetFormData.markAllAsTouched();
      return;
    }

    const formValue = this.assetFormData.getRawValue();
    const existingRecord = this.isEditMode
      ? this.assetsData().find((record: Assets) => record.id === this.selectedAssetId)
      : null;
    const now = new Date().toISOString();
    const assetPayload: Assets = {
      id: this.isEditMode ? this.selectedAssetId! : null,
      loan_product: formValue.loan_product,
      asset_type: formValue.asset_type,
      asset_name: formValue.asset_name,
      asset_label: formValue.asset_label,
      asset_code: 'AST_' + (formValue.asset_code ? formValue.asset_code : ''),
      status: formValue.status,
      created_by: existingRecord?.created_by ?? 'Admin',
      created_on: existingRecord?.created_on ?? now,
      last_updated_by: 'Admin',
      last_updated_on: now,
    };
    const action$: Observable<Assets> = this.isEditMode
      ? this.assetsService.updateAsset(assetPayload)
      : this.assetsService.addAsset(assetPayload);
    const actionLabel: string = this.isEditMode ? 'Assets updated' : 'Assets added';
    action$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (): void => {
        this.assetsService.invalidate();
        this.loadAssetData();
        this.resetAssetForm();
        // this.formInvalid.set(true);  //addCategory it when API connect
        this.handleSuccess(actionLabel);
      },
      error: (): void => {
        this.handleError(actionLabel, 'Unable to save district. Please try again.');
      },
    });
    this.formInvalid.set(true);
  }

  editAsset(row: Assets): void {
    this.isEditMode = true;
    this.selectedAssetId = row.id;

    this.assetFormData.patchValue({
      loan_product: row.loan_product,
      asset_type: row.asset_type,
      asset_name: row.asset_name,
      asset_label: row.asset_label,
      asset_code: String(row.asset_code).replace(/^AST_/, ''), // Remove 'AST_' prefix for display
      status: row.status,
    });
    this.updateControlStates();
  }

  dropdownValueChange(type: string, value: DropdownOption | DropdownOption[] | null): void {
    console.log(this.assetTypeOptions);
    // Clear selected option if value is null or multi-select
    if (!value || Array.isArray(value)) {
      delete this.selectedOptions[type];

      switch (type) {
        case 'loan_product':
          // this.filteredState = [];
          // this.assetFormData.controls['asset_type'].reset();

          this.assetFormData.controls['asset_type'].disable();
          // delete this.selectedOptions['asset_type'];
          break;
      }

      return;
    }

    // Store selected option
    this.selectedOptions[type] = value;

    switch (type) {
      case 'loan_product':
        // this.assetTypeOptions = this.assetTypeOptions.filter((asset_type) => asset_type.value === value.value);

        // this.assetFormData.controls['asset_type'].reset();
        this.assetFormData.controls['asset_type'].enable();
        // delete this.selectedOptions['asset_type'];

        break;

      case 'Assets':
        // Future logic if needed
        break;
    }
    this.updateControlStates();
  }

  deleteAsset(row: Assets): void {
    this.modalService.open<Assets>({
      title: `Delete "${row.asset_name}"`,
      subtitle: '',
      data: row,
      template: this.deleteAssetTemplate,
      onConfirm: (): void => {
        if (row.id === null) return;
        this.assetsService
          .removeAsset(row.id)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: (): void => {
              this.assetsService.invalidate();
              this.loadAssetData();
              this.resetAssetForm();
              this.updateControlStates();
              this.toastService.success('Assets deleted', {
                description: 'The Assets has been deleted successfully.',
              });
            },
            error: (): void => {
              this.handleError('Delete failed', 'Unable to delete the Assets. Please try again.');
            },
          });
      },
    });
  }

  getOptionLabel(options: DropdownOption[], value: string | number): string {
    const option = options.find((opt) => opt.value === value);
    return option ? option.label : String(value);
  }

  resetAssetForm(): void {
    this.isEditMode = false;
    this.selectedOptions = {};
    this.selectedAssetId = null;
    this.assetFormData.reset();
    this.assetFormData.markAsPristine();
    this.assetFormData.markAsUntouched();
    this.assetFormData.updateValueAndValidity();
    this.formInvalid.set(true);
    this.updateControlStates();
  }

  toggleAssetStatus(row: Assets): void {
    const enable = !row.status;
    this.modalService.open({
      title: enable ? 'Enable Asset?' : 'Disable Asset?',
      subtitle: `Are you sure you want to ${enable ? 'enable' : 'disable'} "${row.asset_name}"?`,
      highlitedsubtitle: enable
        ? 'The Asset will become available for use.'
        : 'The Asset will no longer be available for use.',
      confirmLabel: enable ? 'Enable' : 'Disable',
      confirmButtonClass: enable
        ? 'bg-green-600 hover:bg-green-700'
        : 'bg-red-700 hover:bg-red-600',

      onConfirm: (): void => this.updatedAssetStatus(row, enable),
    });
    this.updateControlStates();
  }

  private updatedAssetStatus(row: Assets, status: boolean): void {
    if (row.id === null) return;

    const updatedAsset: Assets = {
      ...structuredClone(row),
      status,
      last_updated_by: 'Admin',
      last_updated_on: new Date().toISOString(),
    };

    this.assetsService
      .updateAsset(updatedAsset)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (): void => {
          this.assetsService.invalidate();
          this.loadAssetData();
          this.handleSuccess(
            status ? 'Assets enabled ' : 'Asset disabled ',
            status
              ? 'The Asset is now available for use.'
              : 'The Asset is no longer available for use.',
          );
        },
        error: (): void => {
          this.handleError(`Update Status`, 'Unable to update the Asset status. Please try again.');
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

  setSort(column: keyof Assets) {
    //  if (!this.sortableKeys.includes(column)) {
    //   return; // ignore clicks on non-sortable columns
    // }
    this.sortState.update((asset_type) => {
      if (asset_type?.column === column) {
        // toggle direction
        return { column, direction: asset_type.direction === 'asc' ? 'desc' : 'asc' };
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
    return key === 'loan_product' || key === 'asset_type';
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

  private readonly matchers: Partial<Record<FilterKey, (row: Assets, value: string) => boolean>> = {
    status: (row, value) => {
      if (!value) return true;
      return row.status === (value.toLowerCase() === 'active');
    },
    search: (row, value) =>
      row.asset_name.toLocaleLowerCase().includes(value.toLocaleLowerCase()) ||
      row.asset_code.toString().toLocaleLowerCase().includes(value.toLocaleLowerCase()),
  };

  filteredDistrict = computed(() => {
    const data = this.activeFilters().reduce((rows, filter) => {
      const match =
        this.matchers[filter.key] ??
        ((row: Assets, value: string) => {
          const rowVal = row[filter.key as keyof Assets];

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
    }, this.assetsData());

    return this.sortRows(data);
  });

  private sortRows(data: Assets[]): Assets[] {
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
    this.resetAssetForm();
  }
}
