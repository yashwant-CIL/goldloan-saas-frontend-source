import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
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
import { NameSuffix } from '../name-suffix.model';
import { NameSuffixStateService } from '../name-suffix-config.service';
import { ConfirmationModalService } from '../../../confirmation-model/confirmation-modal.service';
import { ConfirmationModalComponent } from '../../../confirmation-model/confirmation-model.component';
import { BreadcrumbComponent } from '../../../breadcrumb/breadcrumb.component';
import { BreadcrumbItems } from '../../../breadcrumb/breadcrumb-module';
import { ToggleswitchComponent } from '../../../../../shared/components/atomic/toggleswitch/toggleswitch.component';
import { debounceTime, startWith, Subject } from 'rxjs';
import { TextTransformDirective } from '../../../../../shared/directives/appTextTransform.directive';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ToastService } from '../../../../../shared/services/toast.service';
const SEARCH_DEBOUNCE_MS = 300;
type SearchableColumnKey = 'option_name' | 'name_suffix_code' | 'created_by' | 'last_updated_by';

interface MatchedColumn {
  key: SearchableColumnKey;
  label: string;
  value: string;
}
@Component({
  selector: 'app-add-name-suffix',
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
  ],
  templateUrl: './add-name-suffix.component.html',
  styleUrl: './add-name-suffix.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddNameSuffixComponent implements OnInit {
  private modalService = inject(ConfirmationModalService);
  private fb = inject(FormBuilder);
  private nameSuffixState = inject(NameSuffixStateService);
  private readonly destroyRef = inject(DestroyRef);
  private toastService = inject(ToastService);
  // originalNameSuffixs: NameSuffix[] = [];
  nameSuffixs = signal<NameSuffix[]>([]);

  searchRecords = signal<NameSuffix[]>([]);
  searchTerm = '';
  excludedSearchColumns: SearchableColumnKey[] = [];
  activeSearchTerm = '';
  private searchInput$ = new Subject<string>();
  readonly searchableColumns: { key: SearchableColumnKey; label: string }[] = [
    { key: 'option_name', label: 'Option Name' },
    { key: 'name_suffix_code', label: 'Name suffix Code' },
    { key: 'created_by', label: 'Created By' },
    { key: 'last_updated_by', label: 'Last Updated By' },
  ];
  selectedEditId: number | null = null;
  isEditMode = false;
  nameSuffixForm!: FormGroup;
  img = IMAGES;
  formInvalid = signal(true);

  breadcrumbPath = signal<BreadcrumbItems[]>([
    { title: 'Configuration', url: '/maintenance' },
    {
      title: 'Master',
      url: '/maintenance/customer-master/name-suffix-config',
    }, // Final item doesn't need a URL
    {
      title: 'Name Suffix Configuration',
      url: '/maintenance/customer-master/name-suffix-config/add-name-suffix',
    }, // Final item doesn't need a URL
  ]);

  private errorMessages: Record<string, Record<string, string>> = {
    option_name: {
      required: 'Option label is required.',
      maxlength: 'Max 5 characters allowed.',
      minlength: 'Name suffix must be at least 2 characters.',
      pattern: 'Name suffix must start with an letter and contain only letters and periods.',
    },
    name_suffix_code: {
      required: 'Suffix code is required.',
      maxlength: 'Max 15 digits allowed.',
      // pattern: 'Format must be like SUF_001 (1–4 letters, underscore, then number).',
      pattern: 'Only numeric values are allowed.',
      duplicateCode: 'This suffix code already exists.',
    },
  };

  getError(controlName: string): string {
    const control = this.nameSuffixForm.get(controlName);
    if (!control || !control.touched || !control.errors) return '';

    const firstErrorKey = Object.keys(control.errors)[0];
    return this.errorMessages[controlName]?.[firstErrorKey] ?? 'Invalid value.';
  }

  get statusControl() {
    return this.nameSuffixForm.get('status');
  }

  initNameSuffixForm() {
    this.nameSuffixForm = this.fb.group({
      option_name: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(5),
          Validators.pattern(/^[A-Za-z][A-Za-z.]*$/), // letters, numbers, spaces, dot, hyphen
        ],
      ],
      name_suffix_code: [
        '',
        [
          Validators.required,
          Validators.maxLength(15),
          Validators.pattern(/^\d+$/), // only numeric values
          // e.g. SUF_001 — caps, digits, underscore only
        ],
      ],
      status: [false], // give it a real boolean default
    });
  }

  ngOnInit(): void {
    this.initNameSuffixForm();
    //  Subscription with next/error/complete
    this.nameSuffixForm.statusChanges
      .pipe(startWith(this.nameSuffixForm.status), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.formInvalid.set(this.nameSuffixForm.invalid),
        error: (): void => this.handleError('Form status stream error:'),
      });

    // Load data from service with proper handling
    this.loadNameSufixData();
    // Search input subscription
    this.searchInput$
      .pipe(debounceTime(SEARCH_DEBOUNCE_MS), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (term) => this.applySearch(term),
        error: (): void => this.handleError('Search input stream error:'),
      });
  }

  loadNameSufixData(): void {
    this.nameSuffixState
      .loadOnce()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          // this.originalNameSuffixs = structuredClone(data);
          this.nameSuffixs.set(structuredClone(data));
          this.searchRecords.set([...this.nameSuffixs()]);
        },
        error: (): void => {
          this.handleError('Load failed', 'Unable to load name suffix . Please try again.');
        },
      });
  }

  tableColumns: TableColumn<NameSuffix>[] = [
    { key: 'drag', label: '', template: 'dragTpl', sortable: false, headerClass: 'w-10' },
    {
      key: 'option_name',
      label: 'OPTION NAME',
      template: 'optionNameTpl',
      sortable: true,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-left',
    },
    {
      key: 'name_suffix_code',
      label: 'Suffix CODE',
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
      this.searchRecords.set([...this.nameSuffixs()]);
      return;
    }

    const normalized = trimmed.toLowerCase();

    this.searchRecords.set(this.nameSuffixs().filter((row) => this.matchesSearch(row, normalized)));
  }

  private matchesSearch(row: NameSuffix, term: string): boolean {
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
        const matchingRow = this.nameSuffixs().find((row) =>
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
    this.searchRecords.set([...this.nameSuffixs()]);
    // Cancel any pending debounced search from a previous keystroke.
    this.searchInput$.next('');
  }

  editNameSuffix(row: NameSuffix): void {
    this.isEditMode = true;
    this.selectedEditId = row.id;
    this.nameSuffixForm.patchValue({
      option_name: row.option_name,
      name_suffix_code: String(row.name_suffix_code).replace(/\D/g, ''), // Remove non-digit characters for editing
      status: row.status,
    });
    this.nameSuffixForm.get('name_suffix_code')?.updateValueAndValidity();
  }

  saveNameSuffix(): void {
    if (this.nameSuffixForm.invalid) {
      this.nameSuffixForm.markAllAsTouched();
      return;
    }

    const value = this.nameSuffixForm.value;
    const now = new Date().toISOString();

    const nameSuffixPayload: NameSuffix = {
      id: this.isEditMode ? this.selectedEditId! : null, // null means new record
      option_name: value.option_name,
      name_suffix_code: 'SUF_' + value.name_suffix_code,
      status: value.status,
      created_by: 'Admin',
      created_on: this.isEditMode
        ? (this.nameSuffixs().find((x) => x.id === this.selectedEditId)?.created_on ?? now)
        : now,
      last_updated_by: 'Admin',
      last_updated_on: now,
    };

    const action$ = this.isEditMode
      ? this.nameSuffixState.updateNameSuffix(nameSuffixPayload)
      : this.nameSuffixState.saveNameSuffix(nameSuffixPayload);

    const actionLabel = this.isEditMode ? 'Name suffix updated' : 'Name suffix added';

    action$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (): void => {
        this.nameSuffixState.invalidate();
        this.loadNameSufixData();
        this.resetNameSuffixForm();
        // this.formInvalid.set(true);  //add it when API connect
        this.handleSuccess(actionLabel);
      },
      error: (): void => {
        this.handleError(actionLabel, 'Unable to save Name Suffix. Please try again.');
      },
    });
    this.formInvalid.set(true);
  }

  resetNameSuffixForm(): void {
    this.isEditMode = false;
    this.selectedEditId = null;
    this.nameSuffixForm.reset();
    this.nameSuffixForm.markAsPristine();
    this.nameSuffixForm.markAsUntouched();
    this.nameSuffixForm.updateValueAndValidity();
    this.formInvalid.set(true);
  }

  deleteNameSuffix(row: NameSuffix): void {
    this.modalService.open({
      icon: this.img.HOLLOW_DELETE,
      title: 'Delete Name Suffix?',
      subtitle: `Are you sure you want to delete the "${row.option_name}" Suffix?`,
      highlitedsubtitle: ` This action cannot be undone and may affect associated user profile data.`,
      confirmLabel: 'Confirm Delete',
      iconClass: 'text-red-500 bg-red-50',
      confirmButtonClass: 'bg-red-700 hover:bg-red-600',

      onConfirm: () => {
        if (!row.id) {
          return;
        }
        this.nameSuffixState
          .deleteNameSuffix(row.id)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: (): void => {
              // Clear cached GET response
              this.nameSuffixState.invalidate();
              this.loadNameSufixData();
              this.resetNameSuffixForm();
              this.clearSearch();
              this.handleSuccess('Name Suffix deleted');
            },
            error: (): void => {
              this.handleError(`Delete`, 'Unable to delete the Name Suffix. Please try again.');
            },
          });
      },
    });
  }

  toggleNameSufixStatus(row: NameSuffix): void {
    const enable = !row.status;
    this.modalService.open({
      title: enable ? 'Enable Name Suffix?' : 'Disable Name Suffix?',
      subtitle: `Are you sure you want to ${enable ? 'enable' : 'disable'} "${row.option_name}"?`,
      highlitedsubtitle: enable
        ? ' The Name Suffix will become available for use.'
        : ' The Name Suffix will no longer be available for use.',
      confirmLabel: enable ? 'Enable' : 'Disable',
      confirmButtonClass: enable
        ? 'bg-green-600 hover:bg-green-700'
        : 'bg-red-700 hover:bg-red-600',

      onConfirm: () => {
        this.updateNameSuffixStatus(row, enable);
      },
    });
  }

  private updateNameSuffixStatus(row: NameSuffix, status: boolean): void {
    if (row.id === null) {
      return;
    }

    const updatedNamePrefix: NameSuffix = {
      ...structuredClone(row),
      status,
      last_updated_by: 'Admin',
      last_updated_on: new Date().toISOString(),
    };

    this.nameSuffixState
      .updateNameSuffix(updatedNamePrefix)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (): void => {
          this.nameSuffixState.invalidate(); // Clear cached GET response
          this.loadNameSufixData();
          this.handleSuccess(
            status ? 'Name Suffix enabled ' : 'Name Suffix disabled ',
            status
              ? 'The Name Suffix is now available for use.'
              : 'The Name Suffix will no longer be available for use.',
          );
        },
        error: (): void => {
          this.handleError(
            'Update Sttus',
            'Unable to update the Name Suffix status. Please try again.',
          );
        },
      });
  }

  private handleSuccess(
    action: string,
    description: string = 'Your changes have been saved.',
  ): void {
    this.onSearchTable();
    this.loadNameSufixData();
    this.toastService.success(`${action} successfully!`, { description });
  }

  private handleError(action: string, description: string = 'An error occurred.'): void {
    this.toastService.error(action + `${action} failed!`, { description });
  }
}
