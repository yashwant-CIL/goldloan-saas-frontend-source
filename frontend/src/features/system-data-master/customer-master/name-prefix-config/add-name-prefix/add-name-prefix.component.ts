import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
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
import { NamePrefix } from '../name-prefix.model';
import { NamePrefixStateService } from '../name-prefix-congif.service';
import { ConfirmationModalService } from '../../../confirmation-model/confirmation-modal.service';
import { ConfirmationModalComponent } from '../../../confirmation-model/confirmation-model.component';
import { BreadcrumbComponent } from '../../../breadcrumb/breadcrumb.component';
import { BreadcrumbItems } from '../../../breadcrumb/breadcrumb-module';
import { ToggleswitchComponent } from '../../../../../shared/components/atomic/toggleswitch/toggleswitch.component';
import { debounceTime, startWith, Subject } from 'rxjs';
import { TextTransformDirective } from '../../../../../shared/directives/appTextTransform.directive';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ToastService } from '../../../../../shared/services/toast.service';
import { PaginationComponent } from '../../../pagination/pagination.component';
const SEARCH_DEBOUNCE_MS = 300;
type SearchableColumnKey = 'option_name' | 'name_prefix_code' | 'created_by' | 'last_updated_by';

interface MatchedColumn {
  key: SearchableColumnKey;
  label: string;
  value: string;
}
@Component({
  selector: 'app-add-name-prefix',
  standalone: true,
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
  templateUrl: './add-name-prefix.component.html',
  styleUrl: './add-name-prefix.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddNamePrefixComponent implements OnInit {
  private modalService = inject(ConfirmationModalService);
  private fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly toastService = inject(ToastService);
  private namePrefixState = inject(NamePrefixStateService);
  namePrefixs = signal<NamePrefix[]>([]);
  searchNamePrefix = signal<NamePrefix[]>([]);
  searchTerm = '';
  excludedSearchColumns: SearchableColumnKey[] = [];
  activeSearchTerm = '';
  private searchInput$ = new Subject<string>();
  selectedEditId: number | null = null;
  isEditMode = false;
  namePrefixForm!: FormGroup;
  img = IMAGES;
  formInvalid = signal(true);

  readonly searchableColumns: { key: SearchableColumnKey; label: string }[] = [
    { key: 'option_name', label: 'Option Name' },
    { key: 'name_prefix_code', label: 'Name Prefix Code' },
    { key: 'created_by', label: 'Created By' },
    { key: 'last_updated_by', label: 'Last Updated By' },
  ];

  breadcrumbPath = signal<BreadcrumbItems[]>([
    { title: 'Configuration', url: '/maintenance' },
    {
      title: 'Master',
      url: '/maintenance/customer-master/name-prefix-config',
    }, // Final item doesn't need a URL
    {
      title: 'Name Prefix Configuration',
      url: '/maintenance/customer-master/name-prefix-config/add-name-prefix',
    }, // Final item doesn't need a URL
  ]);

  private errorMessages: Record<string, Record<string, string>> = {
    option_name: {
      required: 'Option label is required.',
      maxlength: 'Max 5 characters allowed.',
      minlength: 'Name prefix must be at least 2 characters.',
      pattern: 'Should contain only letters. An optional period is allowed (e.g., Mr, Mrs, Dr.).',
    },
    name_prefix_code: {
      required: 'Prefix code is required.',
      maxlength: 'Max 15 characters allowed.',
      // pattern: 'Format must be like PER_001 (1–4 letters, underscore, then number).',
      pattern: 'Only numeric values are allowed.',
    },
  };

  getError(controlName: string): string {
    const control = this.namePrefixForm.get(controlName);
    if (!control || !control.touched || !control.errors) return '';

    const firstErrorKey = Object.keys(control.errors)[0];
    return this.errorMessages[controlName]?.[firstErrorKey] ?? 'Invalid value.';
  }

  get statusControl() {
    return this.namePrefixForm.get('status');
  }
  initNamePrefixForm() {
    this.namePrefixForm = this.fb.group({
      option_name: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(5),
          Validators.pattern(/^[A-Za-z][A-Za-z.]*$/),
        ],
      ],
      name_prefix_code: [
        '',
        [Validators.required, Validators.maxLength(15), Validators.pattern(/^[0-9]+$/)],
      ],
      status: [false], // give it a real boolean default
    });
  }

  ngOnInit(): void {
    this.initNamePrefixForm();
    this.namePrefixForm.statusChanges
      .pipe(startWith(this.namePrefixForm.status), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.formInvalid.set(this.namePrefixForm.invalid),
        error: () =>
          this.handleError('Failed', 'Unable to change category status. Please try again.'),
      });

    this.loadNamePrefixData();

    this.searchInput$
      .pipe(debounceTime(SEARCH_DEBOUNCE_MS), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (term) => this.applySearch(term),
        error: (): void => {
          this.handleError('Load failed', 'Unable to load Name Prefix . Please try again.');
        },
      });
  }

  loadNamePrefixData(): void {
    this.namePrefixState
      .loadOnce()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data: NamePrefix[]): void => {
          this.namePrefixs.set(structuredClone(data));
          this.searchNamePrefix.set([...this.namePrefixs()]);
          this.currentPage.set(1);
        },
        error: (): void => {
          this.handleError('Load failed', 'Unable to load Name Prefix . Please try again.');
        },
      });
  }

  tableColumns: TableColumn<NamePrefix>[] = [
    { key: 'drag', label: '', template: 'dragTpl', sortable: false, headerClass: 'w-10' },
    {
      key: 'option_name',
      label: 'OPTION NAME',
      template: 'optionNameTpl',
      sortable: true,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-left',
    },
    {
      key: 'name_prefix_code',
      label: 'PREFIX CODE',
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

  onSearchInput(): void {
    if (!this.searchTerm) {
      this.searchInput$.next('');
      this.applySearch('');
      return;
    }
    this.searchInput$.next(this.searchTerm);
  }
  /** Enter key — apply immediately, no need to wait for the debounce. */
  onSearchTable(): void {
    this.applySearch(this.searchTerm);
  }

  private applySearch(term: string): void {
    const trimmed = (term ?? '').trim();
    this.activeSearchTerm = trimmed;

    if (!trimmed) {
      this.searchNamePrefix.set([...this.namePrefixs()]);
      return;
    }

    const normalized = trimmed.toLowerCase();

    this.searchNamePrefix.set(
      this.namePrefixs().filter((row) => this.matchesSearch(row, normalized)),
    );
  }

  private matchesSearch(row: NamePrefix, term: string): boolean {
    const keys = this.searchableColumns
      .map((c) => c.key)
      .filter((key) => !this.excludedSearchColumns.includes(key));

    return keys.some((key) =>
      String(row[key] ?? '')
        .toLowerCase()
        .includes(term),
    );
  }
  /**
   * Columns that actually produced a match for the current search term
   * (skipping any the user has already excluded). Drives the chip row —
   * each chip shows the column label + the value that matched.
   */
  matchedColumns(): MatchedColumn[] {
    if (!this.activeSearchTerm) return [];
    const term = this.activeSearchTerm.toLowerCase();

    return this.searchableColumns
      .filter((col) => !this.excludedSearchColumns.includes(col.key))
      .map((col) => {
        const matchingRow = this.namePrefixs().find((row) =>
          String(row[col.key] ?? '')
            .toLowerCase()
            .includes(term),
        );
        return matchingRow
          ? { key: col.key, label: col.label, value: String(matchingRow[col.key]) }
          : null;
      })
      .filter((entry): entry is MatchedColumn => entry !== null);
  }
  /** Chip "x" — stop considering this column for the current (and future) searches. */
  excludeSearchColumn(key: SearchableColumnKey): void {
    if (!this.excludedSearchColumns.includes(key)) {
      this.excludedSearchColumns = [...this.excludedSearchColumns, key];
    }
    // Deliberate scope change, not typing — apply immediately, skip the debounce.
    this.applySearch(this.searchTerm);
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.activeSearchTerm = '';
    this.excludedSearchColumns = [];
    this.searchNamePrefix.set([...this.namePrefixs()]);
    // Cancel any pending debounced search from a previous keystroke.
    this.searchInput$.next('');
  }

  editNamePrefix(row: NamePrefix): void {
    this.isEditMode = true;
    this.selectedEditId = row.id;
    this.namePrefixForm.patchValue({
      option_name: row.option_name,
      name_prefix_code: String(row.name_prefix_code).replace(/\D/g, ''), // Remove non-digit characters for editing
      status: row.status,
    });
    this.namePrefixForm.get('name_prefix_code')?.updateValueAndValidity();
  }

  saveNamePrefix(): void {
    if (this.namePrefixForm.invalid || this.formInvalid()) {
      this.namePrefixForm.markAllAsTouched();
      return;
    }

    const value = this.namePrefixForm.value;
    const now = new Date().toISOString();

    const namePrefixPayload: NamePrefix = {
      id: this.isEditMode ? this.selectedEditId : null,
      option_name: value.option_name,
      name_prefix_code: 'PRE_' + value.name_prefix_code,
      status: value.status,
      created_by: 'Admin',
      created_on: this.isEditMode
        ? (this.namePrefixs().find((x) => x.id === this.selectedEditId)?.created_on ?? now)
        : now,
      last_updated_by: 'Admin',
      last_updated_on: now,
    };

    const action$ = this.isEditMode
      ? this.namePrefixState.updateNamePrefix(namePrefixPayload)
      : this.namePrefixState.saveNamePrefix(namePrefixPayload);

    const actionLabel = this.isEditMode ? 'Name Prefix updated' : 'Name Prefix added';

    action$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (): void => {
        this.namePrefixState.invalidate();
        this.loadNamePrefixData();
        this.resetNamePrefixForm();
        // this.formInvalid.set(true);  //add it when API connect
        this.handleSuccess(actionLabel);
      },
      error: (): void => {
        this.handleError(actionLabel, 'Unable to save Name Prefix. Please try again.');
      },
    });
    this.formInvalid.set(true);
  }

  resetNamePrefixForm(): void {
    this.isEditMode = false;
    this.selectedEditId = null;
    this.namePrefixForm.reset({
      option_name: null,
      name_prefix_code: null,
      status: false,
    });
    this.namePrefixForm.markAsPristine();
    this.namePrefixForm.markAsUntouched();
    this.namePrefixForm.updateValueAndValidity();
    this.formInvalid.set(true);
  }

  deleteNamePrefix(row: NamePrefix): void {
    this.modalService.open({
      icon: this.img.HOLLOW_DELETE,
      title: 'Delete Name Prefix?',
      subtitle: `Are you sure you want to delete the "${row.option_name}" Prefix?`,
      highlitedsubtitle: ` This action cannot be undone and may affect associated user profile data.`,
      confirmLabel: 'Confirm Delete',
      iconClass: 'text-red-500 bg-red-50',
      confirmButtonClass: 'bg-red-700 hover:bg-red-600',

      onConfirm: () => {
        if (!row.id) {
          return;
        }
        this.namePrefixState
          .deleteNamePrefix(row.id)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: (): void => {
              // Clear cached GET response
              this.namePrefixState.invalidate();
              this.loadNamePrefixData();
              this.resetNamePrefixForm();
              this.clearSearch();
              this.handleSuccess('Name Prefix deleted');
            },
            error: (): void => {
              this.handleError(`Delete`, 'Unable to delete the Name Prefix. Please try again.');
            },
          });
      },
    });
  }

  toggleNamePrefixStatus(row: NamePrefix): void {
    const newStatus = !row.status;

    this.modalService.open({
      title: newStatus ? 'Enable Name Prefix?' : 'Disable Name Prefix?',
      subtitle: `Are you sure you want to ${newStatus ? 'enable' : 'disable'} "${row.option_name}"?`,
      highlitedsubtitle: newStatus
        ? ' The Name Prefix will become available for use.'
        : ' The Name Prefix will no longer be available for use.',
      confirmLabel: newStatus ? 'Enable' : 'Disable',
      confirmButtonClass: newStatus
        ? 'bg-green-600 hover:bg-green-700'
        : 'bg-red-700 hover:bg-red-600',

      onConfirm: () => {
        this.updateNamePrefixStatus(row, newStatus);
      },
    });
  }

  private updateNamePrefixStatus(row: NamePrefix, status: boolean): void {
    if (row.id === null) {
      return;
    }

    const updatedNamePrefix: NamePrefix = {
      ...structuredClone(row),
      status,
      last_updated_by: 'Admin',
      last_updated_on: new Date().toISOString(),
    };

    this.namePrefixState
      .updateNamePrefix(updatedNamePrefix)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (): void => {
          this.namePrefixState.invalidate(); // Clear cached GET response
          this.loadNamePrefixData();
          this.handleSuccess(
            status ? 'Name Prefix enabled ' : 'Name Prefix disabled ',
            status
              ? 'The Name Prefix is now available for use.'
              : 'The Name Prefix will no longer be available for use.',
          );
        },
        error: (): void => {
          this.handleError(
            'Update Sttus',
            'Unable to update the Name Prefix status. Please try again.',
          );
        },
      });
  }

  currentPage = signal(1);
  pageSize = signal(2);
  // readonly pageSizeOptions = [10, 25, 50];

  paginatedRecords = computed(() => {
    const all = this.searchNamePrefix();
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

  private handleSuccess(
    action: string,
    description: string = 'Your changes have been saved.',
  ): void {
    this.toastService.success(`${action} successfully!`, { description });
    this.onSearchTable();
    this.resetNamePrefixForm();
  }

  private handleError(action: string, description: string = 'An error occurred.'): void {
    this.toastService.error(`${action} Failed!`, { description });
  }
}
