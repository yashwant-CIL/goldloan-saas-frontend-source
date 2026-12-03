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
import {
  Category,
  CASTE_RESPONSE,
  RELIGION_RESPONSE,
  TableColumn,
  ActiveFilter,
  FilterKey,
} from '../category-config.model';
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
import { CategoryesStateService } from '../category-config.service';
import { TextTransformDirective } from '../../../../../shared/directives/appTextTransform.directive';
import { Observable, startWith } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ToastService } from '../../../../../shared/services/toast.service';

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
  selector: 'app-add-category',
  templateUrl: './add-category.component.html',
  styleUrl: './add-category.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddCategoryComponent implements OnInit {
  private fb = inject(FormBuilder);
  private readonly categoryState = inject(CategoryesStateService);
  private modalService = inject(ConfirmationModalService);
  private toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  // private now = new Date().toISOString();
  religionOptions = RELIGION_RESPONSE.data;
  castesOptions = CASTE_RESPONSE.data;
  selectedOptions: Record<string, DropdownOption> = {};
  categoryForm!: FormGroup;
  formInvalid = signal(true);
  filteredCastes: typeof this.castesOptions = [];
  searchValue = '';
  categorys = signal<Category[]>([]);
  originalCategory: Category[] = [];
  newCategory: Category[] = [];
  isEditMode = false;
  selectedCategoryId: number | null = null;
  // Each filter has a column key, label, and value
  model: Record<'religion' | 'caste' | 'status' | 'search', string> = {
    religion: '',
    caste: '',
    status: '',
    search: '',
  };

  activeFilters = signal<ActiveFilter[]>([]);
  // Track which column and direction is active
  sortState = signal<{ column: keyof Category; direction: 'asc' | 'desc' } | null>(null);
  sortableKeys: (keyof Category)[] = ['religion', 'caste', 'category_code', 'status'];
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
      control: 'caste',
      dependsOn: ['religion'],
    },
    {
      control: 'category_name',
      dependsOn: ['religion', 'caste'],
    },
    {
      control: 'category_code',
      dependsOn: ['religion', 'caste'],
    },
    {
      control: 'status',
      dependsOn: ['religion', 'caste'],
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

  initCategoryForm(): void {
    this.categoryForm = this.fb.group({
      religion: ['', Validators.required],
      caste: ['', Validators.required],
      category_name: ['', [Validators.required, Validators.pattern(/^[A-Za-zÀ-ÿ\s()-]{2,50}$/)]],
      category_code: [
        '',
        [Validators.required, Validators.maxLength(10), Validators.pattern(/^\d+$/)],
      ],
      status: [false],
    });
  }

  ngOnInit(): void {
    this.initCategoryForm();
    //  Subscription with next/error/complete
    this.categoryForm.statusChanges
      .pipe(startWith(this.categoryForm.status), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.formInvalid.set(this.categoryForm.invalid),
        error: () =>
          this.handleError('Failed', 'Unable to change category status. Please try again.'),
      });

    // Load data from service with proper handling
    this.loadCategoryData();
    this.updateControlStates();
  }

  loadCategoryData(): void {
    this.categoryState
      .loadOnce()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data: Category[]): void => {
          this.originalCategory = structuredClone(data);
          this.categorys.set(structuredClone(data));
          this.page.set(1);
        },
        error: (): void => {
          this.handleError('Load failed', 'Unable to load Category categorys. Please try again.');
        },
      });
  }
  // Define error messages for each control
  errorMessages: Record<string, Record<string, string>> = {
    religion: {
      required: 'Religion Name is required',
    },
    caste: {
      required: 'Category is required',
    },
    category_name: {
      required: 'Category is required',
      pattern:
        'Only letters, spaces, hyphens (-), and parentheses ( ) are allowed. The length must be between 2 and 50 characters.',
    },
    category_code: {
      required: 'Category Code is required',
      maxlength: 'Maximum 10 digits allowed.',
      pattern: 'Only digits are allowed.',
    },
  };

  getError(controlName: string): string {
    const control = this.categoryForm.get(controlName);
    if (!control || !control.touched || !control.errors) return '';

    const firstErrorKey = Object.keys(control.errors)[0];
    return this.errorMessages[controlName]?.[firstErrorKey] ?? 'Invalid value.';
  }

  get f() {
    return this.categoryForm.controls;
  }

  columns: TableColumn[] = [
    { key: 'id', header: '#', width: '100px' },
    { key: 'religion', header: 'Religion Name', sortable: true, width: '200px' },
    { key: 'caste', header: 'Category', sortable: true, width: '200px' },
    { key: 'category_name', header: 'Category Name', sortable: true, width: '200px' },
    { key: 'category_code', header: 'Category Code', sortable: true, width: '200px' },
    { key: 'status', header: 'Status', sortable: true, width: '200px' },
    { key: 'actions', header: 'Actions', width: '200px' },
  ];

  search = signal('');
  statusFilter = signal<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');

  pagedCategory = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filteredCategorys().slice(start, start + this.pageSize());
  });

  showingTo = computed(() => Math.min(this.page() * this.pageSize(), this.totalRecords()));
  totalRecords = computed(() => this.filteredCategorys().length);

  saveCategory(): void {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    const formValue = this.categoryForm.getRawValue();
    const existingRecord = this.isEditMode
      ? this.categorys().find((record: Category) => record.id === this.selectedCategoryId)
      : null;
    const now = new Date().toISOString();
    const categoryPayload: Category = {
      id: this.isEditMode ? this.selectedCategoryId! : null,
      religion: formValue.religion,
      caste: formValue.caste,
      category_name: formValue.category_name.trim(),
      category_code: 'CAT_' + formValue.category_code,
      status: formValue.status,
      created_by: existingRecord?.created_by ?? 'Admin',
      created_on: existingRecord?.created_on ?? now,
      last_updated_by: 'Admin',
      last_updated_on: now,
    };

    const action$: Observable<Category> = this.isEditMode
      ? this.categoryState.updateCategory(categoryPayload)
      : this.categoryState.addCategory(categoryPayload);
    const actionLabel: string = this.isEditMode ? 'Category updated' : 'Category added';
    action$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (): void => {
        this.categoryState.invalidate();
        this.loadCategoryData();
        this.resetCategoryForm();
        // this.formInvalid.set(true);  //addCategory it when API connect
        this.handleSuccess(actionLabel);
      },
      error: (): void => {
        this.handleError(actionLabel, 'Unable to save Category. Please try again.');
      },
    });
    this.formInvalid.set(true);
  }

  editCategory(row: Category): void {
    this.isEditMode = true;
    this.selectedCategoryId = row.id;

    this.categoryForm.patchValue({
      religion: row.religion,
      caste: row.caste,
      category_name: row.category_name,
      category_code: String(row.category_code).replace(/\D/g, ''), // Remove non-digit characters for editing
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
          this.filteredCastes = [];
          this.categoryForm.controls['caste'].reset();
          this.categoryForm.controls['caste'].disable();
          delete this.selectedOptions['caste'];
          break;
      }

      return;
    }

    // Store selected option
    this.selectedOptions[type] = value;

    switch (type) {
      case 'religion':
        this.filteredCastes = this.castesOptions.filter(
          (caste) => caste.religionId === value.value,
        );

        this.categoryForm.controls['caste'].reset();
        this.categoryForm.controls['caste'].enable();
        delete this.selectedOptions['caste'];

        break;
    }
    this.updateControlStates();
  }

  deleteCategory(row: Category): void {
    this.modalService.open({
      icon: this.img.HOLLOW_DELETE,
      title: 'Delete Category?',
      subtitle: `Are you sure you want to delete the "${row.category_name}"?`,
      highlitedsubtitle:
        ' This action cannot be undone and may affect associated Category and Category categorys.',
      confirmLabel: 'Delete',
      iconClass: 'text-red-500 bg-red-50',
      confirmButtonClass: 'bg-red-700 hover:bg-red-600',
      onConfirm: (): void => {
        if (row.id === null) return;
        this.categoryState
          .removeCategory(row.id)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: (): void => {
              this.categoryState.invalidate();
              this.loadCategoryData();
              this.resetCategoryForm();
              this.updateControlStates();
              this.toastService.success('Category deleted', {
                description: 'The Category has been deleted successfully.',
              });
            },
            error: (): void => {
              this.handleError('Delete failed', 'Unable to delete the Category. Please try again.');
            },
          });
      },
    });
  }

  getOptionLabel(options: DropdownOption[], value: string | number): string {
    const option = options.find((opt) => opt.value === value);
    return option ? option.label : String(value);
  }

  resetCategoryForm(): void {
    this.isEditMode = false;
    this.selectedCategoryId = null;
    this.categoryForm.reset();
    this.updateControlStates();
  }

  toggleCategoryStatus(row: Category): void {
    const enable = !row.status;
    this.modalService.open({
      title: enable ? 'Enable Category?' : 'Disable Category?',
      subtitle: `Are you sure you want to ${enable ? 'enable' : 'disable'} "${row.category_name}"?`,
      highlitedsubtitle: enable
        ? 'The category will become available for use.'
        : 'The category will no longer be available for use.',
      confirmLabel: enable ? 'Enable' : 'Disable',
      confirmButtonClass: enable
        ? 'bg-green-600 hover:bg-green-700'
        : 'bg-red-700 hover:bg-red-600',
      onConfirm: (): void => this.updateCategoryStatus(row, enable),
    });
    this.updateControlStates();
  }

  private updateCategoryStatus(row: Category, status: boolean): void {
    if (row.id === null) return;

    const updatedCategory: Category = {
      ...structuredClone(row),
      status,
      last_updated_by: 'Admin',
      last_updated_on: new Date().toISOString(),
    };

    this.categoryState
      .updateCategory(updatedCategory)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (): void => {
          this.categoryState.invalidate();
          this.loadCategoryData();
          this.toastService.success(status ? 'Category enabled ' : 'Category disabled ', {
            description: status
              ? 'The Category is now available for use.'
              : 'The Category is no longer available for use.',
          });
        },
        error: (): void => {
          this.toastService.error(`Update Status`, {
            description: 'Unable to updateCategory the Category status. Please try again.',
          });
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

  setSort(column: keyof Category) {
    //  if (!this.sortableKeys.includes(column)) {
    //   return; // ignore clicks on non-sortable columns
    // }
    this.sortState.update((categoryState) => {
      if (categoryState?.column === column) {
        // toggle direction
        return { column, direction: categoryState.direction === 'asc' ? 'desc' : 'asc' };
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
    this.model = { religion: '', caste: '', status: '', search: '' };
  }

  private readonly matchers: Partial<Record<FilterKey, (row: Category, value: string) => boolean>> =
    {
      status: (row, value) => {
        if (!value) return true;
        return row.status === (value.toLowerCase() === 'active');
      },
      search: (row, value) =>
        // row.religion.toLowerCase().includes(value.toLowerCase()) ||
        row.category_name.toLowerCase().includes(value.toLowerCase()),
    };

  filteredCategorys = computed(() => {
    const data = this.activeFilters().reduce((rows, filter) => {
      const match =
        this.matchers[filter.key] ??
        ((row: Category, value: string) => {
          const rowVal = row[filter.key as keyof Category];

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
    }, this.categorys());

    return this.sortRows(data);
  });

  private sortRows(data: Category[]): Category[] {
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
    // this.onSearchTable();
    this.resetCategoryForm();
  }
}
