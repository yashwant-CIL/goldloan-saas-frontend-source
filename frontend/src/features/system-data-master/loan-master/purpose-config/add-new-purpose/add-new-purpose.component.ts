import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  OnInit,
  DestroyRef,
  ViewChild,
  TemplateRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import { Purpose, TableColumn } from '../purpose.model';
import { PurposeStateService } from '../purpose.service';
import {
  ConfirmationModalService,
  ModalTemplateContext,
} from '../../../confirmation-model/confirmation-modal.service';
import { IMAGES } from '../../../../../utils/images.constants';
import { IconComponent } from '../../../../../shared/components/atomic/icon/icon.component';
import { ConfirmationModalComponent } from '../../../confirmation-model/confirmation-model.component';
import { ButtonComponent } from '../../../../../shared/components/atomic/buttons/button.component';
import { InputboxComponent } from '../../../../../shared/components/atomic/inputbox/inputbox.component';
import { DropdownComponent } from '../../../../../shared/components/atomic/dropdowns/dropdown.component';
import { TextTransformDirective } from '../../../../../shared/directives/appTextTransform.directive';
import { debounceTime, distinctUntilChanged, startWith, Subject } from 'rxjs';
import { ToastService } from '../../../../../shared/services/toast.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
const SEARCH_KEY = '__search__' as const;
type FilterKey = keyof Purpose | typeof SEARCH_KEY;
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
  selector: 'app-add-new-purpose',
  templateUrl: './add-new-purpose.component.html',
  styleUrl: './add-new-purpose.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddNewPurposeComponent implements OnInit {
  private fb = inject(FormBuilder);
  private readonly state = inject(PurposeStateService);
  private modalService = inject(ConfirmationModalService);
  private readonly destroyRef = inject(DestroyRef);
  private toastService = inject(ToastService);
  formInvalid = signal(true);
  searchValue = '';
  statusValue = 'ALL';
  purposeData = signal<Purpose[]>([]);
  purposeForm!: FormGroup;

  isEditMode = false;
  selectedPurposeId: number | null = null;
  // Each filter has a column key, label, and value
  activeFilters = signal<{ key: FilterKey; label: string; value: string | boolean }[]>([]);
  searchableKeys: (keyof Purpose)[] = ['purpose_name', 'purpose_label', 'purpose_code'];
  // Track which column and direction is active
  sortState = signal<{ column: keyof Purpose; direction: 'asc' | 'desc' } | null>(null);
  sortableKeys: (keyof Purpose)[] = ['purpose_name', 'purpose_label', 'purpose_code', 'status'];
  page = signal(1);
  pageSize = signal(4);

  img = IMAGES;
  private searchInput$ = new Subject<string>();

  @ViewChild('deletePurposeTemplate')
  deletePurposeTemplate!: TemplateRef<ModalTemplateContext<Purpose>>;

  constructor() {
    this.searchInput$
      .pipe(debounceTime(250), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.updateFilter(SEARCH_KEY, 'Search', value));
  }

  statusOptions = [
    { label: 'Active', value: 'active' },
    { label: 'Pending', value: 'pending' },
    { label: 'Inactive', value: 'inactive' },
  ];

  initPurposeForm(): void {
    this.purposeForm = this.fb.group({
      purpose_name: ['', [Validators.required, Validators.pattern(/^[A-Za-zÀ-ÿ\s'-]{2,50}$/)]],
      purpose_label: ['', [Validators.required, Validators.pattern(/^[A-Za-zÀ-ÿ\s'-]{2,50}$/)]],
      purpose_code: [
        null,
        [Validators.required, Validators.maxLength(10), Validators.pattern(/^\d+$/)],
      ],
      status: [false],
    });
  }

  ngOnInit(): void {
    this.initPurposeForm();

    this.purposeForm.statusChanges
      .pipe(startWith(this.purposeForm.status), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.formInvalid.set(this.purposeForm.invalid),
        error: (): void =>
          this.handleError('Load failed', 'Unable to load purpose. Please try again.'),
      });

    // Load data from service with proper handling
    this.loadPurposeData();
  }

  loadPurposeData(): void {
    this.state
      .loadOnce()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.purposeData.set(structuredClone(data));
        },
        error: (): void => {
          this.handleError('Load failed', 'Unable to load pupose . Please try again.');
        },
      });
  }

  // Define error messages for each control
  errorMessages: Record<string, Record<string, string>> = {
    purpose_name: {
      required: 'Purpose Name is required',
      pattern:
        'Please enter a valid Purpose name (letters, spaces, apostrophes, hyphens; 2–50 characters).',
    },
    purpose_label: {
      required: 'Purpose Label is required',
      pattern:
        'Please enter a valid label (letters, spaces, apostrophes, hyphens; 2–50 characters).',
    },
    purpose_code: {
      required: 'Purpose Code is required',
      pattern: 'Enter a valid Number.',
    },
  };

  getError(controlName: string): string {
    const control = this.purposeForm.get(controlName);
    if (!control || !control.touched || !control.errors) return '';

    const firstErrorKey = Object.keys(control.errors)[0];
    return this.errorMessages[controlName]?.[firstErrorKey] ?? 'Invalid value.';
  }

  get statusControl() {
    return this.purposeForm.get('status');
  }

  columns: TableColumn[] = [
    { key: 'id', header: '#', width: '100px' },
    { key: 'purpose_name', header: 'Purpose Name', sortable: true, width: '200px' },
    { key: 'purpose_label', header: 'Label', sortable: true, width: '200px' },
    { key: 'purpose_code', header: 'Purpose Code', sortable: true, width: '200px' },
    { key: 'status', header: 'Status', sortable: true, width: '200px' },
    { key: 'actions', header: 'Actions', width: '200px' },
  ];

  pagedPurposes = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filteredPurposes().slice(start, start + this.pageSize());
  });

  showingTo = computed(() => Math.min(this.page() * this.pageSize(), this.totalRecords()));

  totalRecords = computed(() => this.filteredPurposes().length);

  savePurpose(): void {
    if (this.purposeForm.invalid) {
      this.purposeForm.markAllAsTouched();
      return;
    }

    const formValue = this.purposeForm.getRawValue();

    const purposePayload: Purpose = {
      id: this.isEditMode ? this.selectedPurposeId! : Date.now(),
      purpose_name: formValue.purpose_name,
      purpose_label: formValue.purpose_label,
      purpose_code: 'PUR_' + formValue.purpose_code,
      status: formValue.status,
      created_by: this.isEditMode
        ? this.purposeData().find((x) => x.id === this.selectedPurposeId)!.created_by
        : 'Admin',
      created_on: this.isEditMode
        ? this.purposeData().find((x) => x.id === this.selectedPurposeId)!.created_on
        : new Date().toISOString(),
      last_updated_by: 'Admin',
      last_updated_on: new Date().toISOString(),
    };

    const action$ = this.isEditMode
      ? this.state.updatePurpose(purposePayload)
      : this.state.savePurpose(purposePayload);

    const actionLabel = this.isEditMode ? 'Purpose updated' : 'Purpose added';

    action$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (): void => {
        this.state.invalidate();
        this.loadPurposeData();
        this.resetPurposeForm();
        // this.formInvalid.set(true);  //add it when API connect
        this.handleSuccess(actionLabel);
      },
      error: (): void => {
        this.handleError(actionLabel, 'Unable to save Purpose. Please try again.');
      },
    });
    this.formInvalid.set(true);
  }

  editPurpose(row: Purpose): void {
    this.isEditMode = true;
    this.selectedPurposeId = row.id;

    this.purposeForm.patchValue({
      purpose_name: row.purpose_name,
      purpose_label: row.purpose_label,
      purpose_code: String(row.purpose_code).replace(/\D/g, ''),
      status: row.status,
    });
  }

  deletePurpose(row: Purpose): void {
    this.modalService.open<Purpose>({
      title: `Delete "${row.purpose_name}"`,
      subtitle: '',
      data: row,
      template: this.deletePurposeTemplate,
      onConfirm: (): void => {
        if (row.id === null) return;
        this.state
          .deletePurpose(row.id)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: (): void => {
              this.state.invalidate();
              this.loadPurposeData();
              this.resetPurposeForm();
              this.handleSuccess('Purpose deleted', 'The Purpose has been deleted successfully.');
            },
            error: (): void => {
              this.handleError('Delete failed', 'Unable to delete the Purpose. Please try again.');
            },
          });
      },
    });

    this.formInvalid.set(true);
  }

  resetPurposeForm(): void {
    this.isEditMode = false;
    this.selectedPurposeId = null;
    this.purposeForm.reset();
    this.purposeForm.markAsPristine();
    this.purposeForm.markAsUntouched();
    this.purposeForm.updateValueAndValidity();
    this.formInvalid.set(true);
  }

  toggleStatus(row: Purpose): void {
    const enable = !row.status;
    this.modalService.open({
      title: enable ? 'Enable Purpose?' : 'Disable Purpose?',
      subtitle: `Are you sure you want to ${enable ? 'enable' : 'disable'} "${row.purpose_label}"?`,
      highlitedsubtitle: enable
        ? 'The Purpose will become available for use.'
        : 'The Purpose will no longer be available for use.',
      confirmLabel: enable ? 'Enable' : 'Disable',
      confirmButtonClass: enable
        ? 'bg-green-600 hover:bg-green-700'
        : 'bg-red-700 hover:bg-red-600',
      onConfirm: (): void => this.updatePurposeStatus(row, enable),
    });
  }

  private updatePurposeStatus(row: Purpose, status: boolean): void {
    if (row.id === null) return;

    const updatePurpose: Purpose = {
      ...structuredClone(row),
      status,
      last_updated_by: 'Admin',
      last_updated_on: new Date().toISOString(),
    };

    this.state
      .updatePurpose(updatePurpose)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (): void => {
          this.state.invalidate();
          this.loadPurposeData();
          this.toastService.success(status ? 'Purpose enabled ' : 'Purpose disabled ', {
            description: status
              ? 'The Purpose is now available for use.'
              : 'The Purpose is no longer available for use.',
          });
        },
        error: (): void => {
          this.toastService.error(`Update Status`, {
            description: 'Unable to updatePurposeStatus the Purpose status. Please try again.',
          });
        },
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

  private customMatchers: Partial<
    Record<FilterKey, (row: Purpose, value: string | boolean) => boolean>
  > = {
    [SEARCH_KEY]: (row, value) => {
      const term = String(value).toLowerCase();
      return this.searchableKeys.some((key) => String(row[key]).toLowerCase().includes(term));
    },
    status: (row, value) =>
      value === 'active' ? row.status === true : value === 'inactive' ? row.status === false : true,
  };

  // --- generic fallback matcher for plain column filters ---
  private defaultMatch = (row: Purpose, key: keyof Purpose, value: string | boolean) =>
    String(row[key]).toLowerCase().includes(String(value).toLowerCase());

  filteredPurposes = computed(() => {
    let data = [...this.purposeData()];

    this.activeFilters().forEach(({ key, value }) => {
      const match = this.customMatchers[key];
      data = data.filter((r) =>
        match ? match(r, value) : this.defaultMatch(r, key as keyof Purpose, value),
      );
    });

    const sort = this.sortState();
    if (sort && this.columns.find((c) => c.key === sort.column)?.sortable) {
      data = [...data].sort((a, b) => {
        const aVal = String(a[sort.column]).toLowerCase();
        const bVal = String(b[sort.column]).toLowerCase();
        return aVal < bVal
          ? sort.direction === 'asc'
            ? -1
            : 1
          : aVal > bVal
            ? sort.direction === 'asc'
              ? 1
              : -1
            : 0;
      });
    }
    return data;
  });

  updateFilter(key: FilterKey, label: string, value: string | boolean) {
    this.activeFilters.update((filters) => {
      const others = filters.filter((f) => f.key !== key);
      return value ? [...others, { key, label, value }] : others;
    });
  }

  removeFilter(key: FilterKey) {
    this.activeFilters.update((filters) => filters.filter((f) => f.key !== key));
  }

  onSearch(value: string) {
    this.searchValue = value;
    this.searchInput$.next(value);
  }

  setSort(column: keyof Purpose) {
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
