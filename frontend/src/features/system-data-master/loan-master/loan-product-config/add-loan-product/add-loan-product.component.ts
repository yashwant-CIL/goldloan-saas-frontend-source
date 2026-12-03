import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
  computed,
  DestroyRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { ButtonComponent } from '../../../../../shared/components/atomic/buttons/button.component';
import { CardComponent } from '../../../../../shared/components/molecules/cards/card.component';
import { InputboxComponent } from '../../../../../shared/components/atomic/inputbox/inputbox.component';
import { IconComponent } from '../../../../../shared/components/atomic/icon/icon.component';
import { CiTableComponent } from '../../../../../shared/components/molecules/ci-table/ci-table.component';
import { TableColumn } from '../../../../../shared/components/common-interfaces/table-config';
import { IMAGES } from '../../../../../utils/images.constants';
import { LoanStateService } from '../loan-product-config.service';
import { ConfirmationModalService } from '../../../confirmation-model/confirmation-modal.service';
import { ConfirmationModalComponent } from '../../../confirmation-model/confirmation-model.component';
import { BreadcrumbComponent } from '../../../breadcrumb/breadcrumb.component';
import { BreadcrumbItems } from '../../../breadcrumb/breadcrumb-module';
import { ToggleswitchComponent } from '../../../../../shared/components/atomic/toggleswitch/toggleswitch.component';
import { startWith } from 'rxjs';
import { TextTransformDirective } from '../../../../../shared/directives/appTextTransform.directive';
import { LoanProduct } from '../loan-product.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ToastService } from '../../../../../shared/services/toast.service';
import { PaginationComponent } from '../../../pagination/pagination.component';

const SEARCH_KEY = '__search__' as const;
type FilterKey = keyof LoanProduct | typeof SEARCH_KEY;

@Component({
  selector: 'app-add-loan-product',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    ButtonComponent,
    CardComponent,
    InputboxComponent,
    IconComponent,
    CiTableComponent,
    ConfirmationModalComponent,
    BreadcrumbComponent,
    ToggleswitchComponent,
    TextTransformDirective,
    PaginationComponent,
  ],
  templateUrl: './add-loan-product.component.html',
  styleUrl: './add-loan-product.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddLoanProductComponent implements OnInit {
  private modalService = inject(ConfirmationModalService);
  private fb = inject(FormBuilder);
  private loanProductState = inject(LoanStateService);
  private readonly toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  loanProdectsData = signal<LoanProduct[]>([]);
  searchTerm = '';
  editingId: number | null = null;
  isEditMode = false;
  loanProductForm!: FormGroup;
  img = IMAGES;
  formInvalid = signal(true);

  // ---- filtering / sorting / pagination state ----
  activeFilters = signal<{ key: FilterKey; label: string; value: string | boolean }[]>([]);
  searchableKeys: (keyof LoanProduct)[] = [
    'option_name',
    'loan_product_code',
    'created_by',
    'last_updated_by',
  ];
  sortState = signal<{ column: keyof LoanProduct; direction: 'asc' | 'desc' } | null>(null);
  page = signal(1);
  pageSize = signal(2);

  breadcrumbPath = signal<BreadcrumbItems[]>([
    { title: 'Setings', url: '/maintenance' },
    { title: 'Master', url: '/maintenance/loan-master/loan-product-config' },
    {
      title: 'Loan Product Category',
      url: '/maintenance/loan-master/loan-product-config/add-loan-product',
    },
  ]);

  private errorMessages: Record<string, Record<string, string>> = {
    option_name: {
      required: 'Option label is required.',
      minlength: 'Enter at least 2 characters.',
      maxlength: 'Maximum 100 characters allowed.',
      pattern:
        'Please enter a valid option name (letters, spaces, apostrophes, hyphens; 2–20 characters).',
    },
    loan_product_code: {
      required: 'Loan code is required.',
      maxlength: 'Max 15 characters allowed.',
      pattern: 'Only numeric values are allowed.',
      duplicateCode: 'This loan code already exists.',
    },
  };

  private uniqueSystemCodeValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = (control.value || '').trim().toUpperCase();
      if (!value) return null;

      const duplicate = this.loanProdectsData().some(
        (q) => q.loan_product_code.toUpperCase() === value && q.id !== this.editingId,
      );

      return duplicate ? { duplicateCode: true } : null;
    };
  }

  getError(controlName: string): string {
    const control = this.loanProductForm.get(controlName);
    if (!control || !control.touched || !control.errors) return '';

    const firstErrorKey = Object.keys(control.errors)[0];
    return this.errorMessages[controlName]?.[firstErrorKey] ?? 'Invalid value.';
  }

  get statusControl() {
    return this.loanProductForm.get('status');
  }

  private initForm() {
    this.loanProductForm = this.fb.group({
      option_name: ['', [Validators.required, Validators.pattern(/^[A-Za-zÀ-ÿ\s'-]{2,20}$/)]],
      loan_product_code: [
        '',
        [
          Validators.required,
          Validators.maxLength(15),
          Validators.pattern(/^[0-9]+$/),
          this.uniqueSystemCodeValidator(),
        ],
      ],
      status: [false],
    });
  }

  ngOnInit(): void {
    this.initForm();
    this.loanProductForm.statusChanges
      .pipe(startWith(this.loanProductForm.status), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.formInvalid.set(this.loanProductForm.invalid);
      });

    this.loadLoanProductData();
  }

  private loadLoanProductData(): void {
    this.loanProductState
      .loadOnce()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.loanProdectsData.set(structuredClone(data));
        },
        error: (): void => {
          this.handleError('Load failed', 'Unable to load loan product . Please try again.');
        },
      });
  }

  tableColumns: TableColumn<LoanProduct>[] = [
    { key: 'drag', label: '', template: 'dragTpl', sortable: false, headerClass: 'w-10' },
    {
      key: 'option_name',
      label: 'OPTION NAME',
      template: 'optionNameTpl',
      sortable: true,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-left',
    },
    {
      key: 'loan_product_code',
      label: 'LOAN CODE',
      template: 'systemCodeTpl',
      sortable: true,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-left',
    },
    {
      key: 'status',
      label: 'STATUS',
      template: 'statusTpl',
      sortable: true,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-left',
    },
    {
      key: 'last_updated_by',
      label: 'LAST UPDATED BY',
      template: 'lastUpdatedTpl',
      sortable: true,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-left',
    },
    {
      key: 'created_by',
      label: 'CREATED BY',
      template: 'createdByTpl',
      sortable: true,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-left',
    },
    {
      key: 'actions',
      label: 'ACTIONS',
      template: 'actionsTpl',
      sortable: false,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-center',
    },
  ];

  // ---- FILTERING + SORTING (computed, reactive) ----
  filteredQualifications = computed(() => {
    let data = [...this.loanProdectsData()];

    this.activeFilters().forEach((filter) => {
      if (filter.key === SEARCH_KEY) {
        const term = String(filter.value).toLowerCase();
        data = data.filter((row) =>
          this.searchableKeys.some((key) =>
            String(row[key] ?? '')
              .toLowerCase()
              .includes(term),
          ),
        );
      } else if (filter.key === 'status') {
        if (filter.value === 'active') {
          data = data.filter((r) => r.status === true);
        } else if (filter.value === 'inactive') {
          data = data.filter((r) => r.status === false);
        }
      } else {
        const key = filter.key as keyof LoanProduct;
        const val = String(filter.value).toLowerCase();
        data = data.filter((r) =>
          String(r[key] ?? '')
            .toLowerCase()
            .includes(val),
        );
      }
    });

    const sort = this.sortState();

    if (sort) {
      data = [...data].sort((a, b) => {
        const aVal = a[sort.column];
        const bVal = b[sort.column];

        const result = this.compareValues(aVal, bVal);

        return sort.direction === 'asc' ? result : -result;
      });
    }

    return data;
  });

  private compareValues(a: unknown, b: unknown): number {
    // Null / undefined should always come last
    if (a == null && b == null) return 0;
    if (a == null) return 1;
    if (b == null) return -1;

    // Same reference / exact value
    if (a === b) return 0;

    // Numbers
    if (typeof a === 'number' && typeof b === 'number') {
      if (Number.isNaN(a) && Number.isNaN(b)) return 0;
      if (Number.isNaN(a)) return 1;
      if (Number.isNaN(b)) return -1;

      return a - b;
    }

    // Booleans
    if (typeof a === 'boolean' && typeof b === 'boolean') {
      return Number(a) - Number(b);
    }

    // Date values
    if (this.isDateValue(a) && this.isDateValue(b)) {
      return new Date(String(a)).getTime() - new Date(String(b)).getTime();
    }

    // Numeric strings
    // Example: "2", "10", "100"
    if (this.isNumeric(a) && this.isNumeric(b)) {
      return Number(a) - Number(b);
    }

    // Everything else → string comparison
    return String(a).localeCompare(String(b), undefined, {
      numeric: true,
      sensitivity: 'base',
    });
  }

  private isNumeric(value: unknown): boolean {
    if (typeof value === 'number') {
      return !Number.isNaN(value);
    }

    if (typeof value !== 'string' || value.trim() === '') {
      return false;
    }

    return Number.isFinite(Number(value));
  }

  private isDateValue(value: unknown): boolean {
    if (value instanceof Date) {
      return !Number.isNaN(value.getTime());
    }

    if (typeof value !== 'string') {
      return false;
    }

    // Avoid treating normal numbers like "123" as dates
    if (/^\d+$/.test(value.trim())) {
      return false;
    }

    const timestamp = Date.parse(value);

    return !Number.isNaN(timestamp);
  }

  // ---- PAGINATION (computed) ----
  currentPage = signal(1);
  // pageSize = signal(2);
  // readonly pageSizeOptions = [10, 25, 50];

  paginatedRecords = computed(() => {
    const all = this.filteredQualifications();
    const size = this.pageSize() > 0 ? this.pageSize() : 10;
    const start = (this.currentPage() - 1) * size;
    return all.slice(start, start + size);
  });

  onPageChange(page: number): void {
    this.currentPage.set(page);
  }

  onPageSizeChange(size: number): void {
    this.pageSize.set(size);
    this.currentPage.set(1);
  }

  setSort(column: keyof LoanProduct): void {
    this.sortState.update((state) => {
      if (state?.column === column) {
        return { column, direction: state.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { column, direction: 'asc' };
    });
  }

  updateFilter(key: FilterKey, label: string, value: string | boolean): void {
    this.activeFilters.update((filters) => {
      const others = filters.filter((f) => f.key !== key);
      return value ? [...others, { key, label, value }] : others;
    });
    this.page.set(1);
  }

  removeFilter(key: FilterKey): void {
    this.activeFilters.update((filters) => filters.filter((f) => f.key !== key));
  }

  clearFilters(): void {
    this.activeFilters.set([]);
    this.searchTerm = '';
    this.page.set(1);
  }

  // ---- SEARCH (now just wires into activeFilters) ----
  onSearchTable(): void {
    const term = this.searchTerm.trim().toLowerCase();
    this.updateFilter(SEARCH_KEY, 'Search', term);
  }

  matchedColumns() {
    const term = this.searchTerm.trim().toLowerCase();
    if (!term) return [];

    return this.tableColumns.filter((col) => {
      if (col.key === 'drag' || col.key === 'actions') return false;

      return this.loanProdectsData().some((row) =>
        String(row[col.key as keyof LoanProduct] ?? '')
          .toLowerCase()
          .includes(term),
      );
    });
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.removeFilter(SEARCH_KEY);
  }

  // ---- CRUD ----
  editRecord(row: LoanProduct): void {
    this.isEditMode = true;
    this.editingId = row.id;

    this.loanProductForm.patchValue({
      option_name: row.option_name,
      loan_product_code: String(row.loan_product_code).replace(/\D/g, ''),
      status: row.status,
    });

    this.loanProductForm.get('loan_product_code')?.updateValueAndValidity();
  }

  saveRecord(): void {
    if (this.loanProductForm.invalid) {
      this.loanProductForm.markAllAsTouched();
      return;
    }

    const value = this.loanProductForm.getRawValue();
    const now = new Date().toISOString();

    // Base product fields
    const productPayload: LoanProduct = {
      id: this.isEditMode ? this.editingId : null,
      option_name: value.option_name,
      loan_product_code: value.loan_product_code,
      status: value.status,
      created_by: this.isEditMode ? 'Admin' : 'Admin',
      created_on: this.isEditMode ? String(Date.now()) : String(Date.now()),
      last_updated_by: 'Admin',
      last_updated_on: now,
    };

    const action$ = this.isEditMode
      ? this.loanProductState.updateLoanProduct(productPayload)
      : this.loanProductState.saveLoanProduct(productPayload);

    const actionLabel = this.isEditMode ? 'Loan Product updated' : 'Loan Product added';

    action$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (): void => {
        this.loanProductState.invalidate();
        this.loadLoanProductData();
        this.resetLoanProductForm();
        // this.formInvalid.set(true);  //add it when API connect
        this.handleSuccess(actionLabel);
      },
      error: (): void => {
        this.handleError(actionLabel, 'Unable to save Loan Product. Please try again.');
      },
    });
    this.formInvalid.set(true);
  }

  resetLoanProductForm(): void {
    this.isEditMode = false;
    this.editingId = null;
    this.loanProductForm.reset();
    this.formInvalid.set(true);
    this.loanProductForm.markAsPristine();
    this.loanProductForm.markAsUntouched();
    this.loanProductForm.updateValueAndValidity();
  }

  deleteLoanProduct(row: LoanProduct): void {
    this.modalService.open({
      icon: this.img.HOLLOW_DELETE,
      title: 'Delete Loan Product?',
      subtitle: `Are you sure you want to delete the "${row.option_name}"?`,
      highlitedsubtitle: 'This action cannot be undone and may affect associated records.',
      confirmLabel: 'Confirm Delete',
      iconClass: 'text-red-500 bg-red-50',
      confirmButtonClass: 'bg-red-700 hover:bg-red-600',

      onConfirm: () => {
        if (!row.id) {
          return;
        }
        this.loanProductState
          .deleteLoanProduct(row.id)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: (): void => {
              // Clear cached GET response
              this.loanProductState.invalidate();
              this.loadLoanProductData();
              this.resetLoanProductForm();
              this.handleSuccess('Loan Product deleted');
            },
            error: (): void => {
              this.handleError(`Delete`, 'Unable to delete the Loan Product. Please try again.');
            },
          });
      },
    });
  }

  toggleStatus(row: LoanProduct): void {
    const newStatus = !row.status;
    this.modalService.open({
      title: newStatus ? 'Enable Loan Product?' : 'Disable Loan Product?',
      subtitle: `Are you sure you want to ${newStatus ? 'enable' : 'disable'} "${row.option_name}"?`,
      highlitedsubtitle: newStatus
        ? 'The loan product will become available for use.'
        : 'The loan product will no longer be available for use.',
      confirmLabel: newStatus ? 'Enable' : 'Disable',
      confirmButtonClass: newStatus
        ? 'bg-green-600 hover:bg-green-700'
        : 'bg-red-700 hover:bg-red-600',

      onConfirm: () => {
        this.updateLoanProductStatus(row, newStatus);
      },
    });
  }

  private updateLoanProductStatus(row: LoanProduct, status: boolean): void {
    if (row.id === null) {
      return;
    }
    const updatedProduct: LoanProduct = {
      ...row,
      status: status,
      last_updated_by: 'Admin',
      last_updated_on: new Date().toISOString(),
    };
    this.loanProductState
      .updateLoanProduct(updatedProduct)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (): void => {
          this.loanProductState.invalidate(); // Clear cached GET response
          this.loadLoanProductData();
          this.handleSuccess(
            status ? 'Loan Product enabled ' : 'Loan Product disabled ',
            status
              ? 'The Loan Product is now available for use.'
              : 'The Loan Product will no longer be available for use.',
          );
        },
        error: (): void => {
          this.handleError(
            `update Status`,
            'Unable to update the Loan Product status. Please try again.',
          );
        },
      });
  }

  private handleSuccess(
    action: string,
    description: string = 'Your changes have been saved.',
  ): void {
    this.toastService.success(`${action} successfully!`, { description });
    this.onSearchTable();
    this.resetLoanProductForm();
  }

  private handleError(action: string, description: string = 'An error occurred.'): void {
    this.toastService.error(`${action} failed!`, { description });
  }
}
