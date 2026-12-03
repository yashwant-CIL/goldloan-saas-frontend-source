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
import { Relation } from '../relations.model';
import { RelatitonStateService } from '../relation-config.service';
import { ConfirmationModalService } from '../../../confirmation-model/confirmation-modal.service';
import { ConfirmationModalComponent } from '../../../confirmation-model/confirmation-model.component';
import { BreadcrumbComponent } from '../../../breadcrumb/breadcrumb.component';
import { BreadcrumbItems } from '../../../breadcrumb/breadcrumb-module';
import { ToggleswitchComponent } from '../../../../../shared/components/atomic/toggleswitch/toggleswitch.component';
import { debounceTime, Observable, startWith, Subject } from 'rxjs';
import { TextTransformDirective } from '../../../../../shared/directives/appTextTransform.directive';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ToastService } from '../../../../../shared/services/toast.service';
import { PaginationComponent } from '../../../pagination/pagination.component';
const SEARCH_DEBOUNCE_MS = 300;
type SearchableColumnKey = 'option_name' | 'relation_code' | 'created_by' | 'last_updated_by';

interface MatchedColumn {
  key: SearchableColumnKey;
  label: string;
  value: string;
}
@Component({
  selector: 'app-add-relation-config',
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
  templateUrl: './add-relation-config.component.html',
  styleUrl: './add-relation-config.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddRelationConfigComponent implements OnInit {
  private modalService = inject(ConfirmationModalService);
  private fb = inject(FormBuilder);
  private relationState = inject(RelatitonStateService);
  private destroyRef = inject(DestroyRef);
  private toastService = inject(ToastService);
  relationsData = signal<Relation[]>([]);
  searchRecords = signal<Relation[]>([]);
  searchTerm = '';
  editingId: number | null = null;
  isEditMode = false;
  relationForm!: FormGroup;
  img = IMAGES;
  excludedSearchColumns: SearchableColumnKey[] = [];
  //  The term actually applied to results (post-debounce). Drives the chips so nothing flickers mid-typing.
  activeSearchTerm = '';
  private searchInput$ = new Subject<string>();
  readonly searchableColumns: { key: SearchableColumnKey; label: string }[] = [
    { key: 'option_name', label: 'Option Name' },
    { key: 'relation_code', label: 'Relation Code' },
    { key: 'created_by', label: 'Created By' },
    { key: 'last_updated_by', label: 'Last Updated By' },
  ];

  breadcrumbPath = signal<BreadcrumbItems[]>([
    { title: 'System', url: '/maintenance' },
    { title: 'Master', url: '/maintenance/customer-master/relations-config' },
    {
      title: 'Relations List',
      url: '/maintenance/customer-master/relation-config/add-relations-list',
    }, // Final item doesn't need a URL
  ]);

  formInvalid = signal(true);
  private errorMessages: Record<string, Record<string, string>> = {
    option_name: {
      required: 'Option label is required.',
      minlength: 'Enter at least 2 characters.',
      maxlength: 'Maximum 20 characters allowed.',
      pattern:
        'Please enter a valid option name (letters, spaces, apostrophes, hyphens; 2–20 characters).',
    },
    relation_code: {
      required: 'Relation code is required.',
      maxlength: 'Max 15 characters allowed.',
      pattern: 'Please enter a valid relation code (numbers only).',
      duplicateCode: 'This relation code already exists.',
    },
  };

  getError(controlName: string): string {
    const control = this.relationForm.get(controlName);
    if (!control || !control.touched || !control.errors) return '';

    const firstErrorKey = Object.keys(control.errors)[0];
    return this.errorMessages[controlName]?.[firstErrorKey] ?? 'Invalid value.';
  }

  get statusControl() {
    return this.relationForm.get('status');
  }

  initRelationForm(): void {
    this.relationForm = this.fb.group({
      option_name: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.pattern(/^[A-Za-zÀ-ÿ\s'-]{2,20}$/),
        ],
      ],
      relation_code: [
        '',
        [Validators.required, Validators.maxLength(15), Validators.pattern(/^[0-9]+$/)],
      ],
      status: [false], // give it a real boolean default
    });
  }
  ngOnInit(): void {
    this.initRelationForm();
    this.relationForm.statusChanges
      .pipe(startWith(this.relationForm.status), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.formInvalid.set(this.relationForm.invalid),
        error: () => this.handleError('Form status stream error'),
      });
    this.loadRelationData();

    this.searchInput$
      .pipe(debounceTime(SEARCH_DEBOUNCE_MS), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (term) => this.applySearch(term),
        error: (err) => this.handleError('Search Failed!'),
      });
  }

  loadRelationData(): void {
    this.relationState
      .loadOnce()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.relationsData.set(structuredClone(data));
          this.searchRecords.set([...this.relationsData()]);
        },
        error: (err) => {
          this.handleError('Failed to load records:', err);
        },
      });
  }

  tableColumns: TableColumn<Relation>[] = [
    { key: 'drag', label: '', template: 'dragTpl', sortable: false, headerClass: 'w-10' },
    {
      key: 'option_name',
      label: 'OPTION NAME',
      template: 'optionNameTpl',
      sortable: true,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-left',
    },
    {
      key: 'relation_code',
      label: 'RELATION CODE',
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

  /** Fired on every keystroke. */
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
      this.searchRecords.set([...this.relationsData()]);
      this.currentPage.set(1);
      return;
    }

    const normalized = trimmed.toLowerCase();
    this.searchRecords.set(
      this.relationsData().filter((row) => this.matchesSearch(row, normalized)),
    );
    this.currentPage.set(1);
  }

  private matchesSearch(row: Relation, term: string): boolean {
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
        const matchingRow = this.relationsData().find((row) =>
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
    this.searchRecords.set([...this.relationsData()]);
    this.currentPage.set(1);
    this.searchInput$.next('');
  }

  editRelation(row: Relation): void {
    this.isEditMode = true;
    this.editingId = row.id;
    this.relationForm.patchValue({
      option_name: row.option_name,
      relation_code: String(row.relation_code).replace(/\D/g, ''), // Remove non-digit characters for editing
      status: row.status,
    });
  }

  saveRelation(): void {
    if (this.relationForm.invalid) {
      this.relationForm.markAllAsTouched();
      return;
    }

    const formValue = this.relationForm.value;
    const existingRecord = this.isEditMode
      ? this.relationsData().find((record: Relation) => record.id === this.editingId)
      : null;
    const now = new Date().toISOString();
    const relationPayload: Relation = {
      id: this.isEditMode ? this.editingId! : null, // null means new record
      option_name: formValue.option_name,
      relation_code: `EDU_${formValue.relation_code}`,
      status: formValue.status,
      created_by: existingRecord?.created_by ?? 'Admin',
      created_on: existingRecord?.created_on ?? now,
      last_updated_by: 'Admin',
      last_updated_on: now,
    };

    const action$: Observable<Relation> = this.isEditMode
      ? this.relationState.updateRelation(relationPayload)
      : this.relationState.addRelation(relationPayload);
    const actionLabel: string = this.isEditMode ? 'Relation updated' : 'Relation added';
    action$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (): void => {
        this.relationState.invalidate();
        this.loadRelationData();
        this.resetRelationForm();
        // this.formInvalid.set(true);  //addCategory it when API connect
        this.handleSuccess(actionLabel);
      },
      error: (): void => {
        this.handleError(actionLabel, 'Unable to save Relation. Please try again.');
      },
    });
    this.formInvalid.set(true);
  }

  resetRelationForm(): void {
    this.isEditMode = false;
    this.editingId = null;

    this.relationForm.reset({
      option_name: null,
      relation_code: null,
      status: false,
    });

    // Clear validation state so errors don’t linger
    this.relationForm.markAsPristine();
    this.relationForm.markAsUntouched();
    this.relationForm.updateValueAndValidity();
    this.formInvalid.set(true);
  }

  deleteRelation(row: Relation): void {
    this.modalService.open({
      icon: this.img.HOLLOW_DELETE,
      title: 'Delete Relations?',
      subtitle: `Are you sure you want to delete the "${row.option_name}" relation?`,
      highlitedsubtitle: ` This action cannot be undone and may affect associated user profile data.`,
      confirmLabel: 'Confirm Delete',
      iconClass: 'text-red-500 bg-red-50',
      confirmButtonClass: 'bg-red-700 hover:bg-red-600',
      onConfirm: (): void => {
        if (row.id === null) return;
        this.relationState
          .deleteRelation(row.id)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: (): void => {
              this.relationState.invalidate();
              this.loadRelationData();
              this.resetRelationForm();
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

  toggleRelationStatus(row: Relation): void {
    const enable = !row.status;

    this.modalService.open({
      title: enable ? 'Enable Relation?' : 'Disable Relation?',
      subtitle: `Are you sure you want to ${enable ? 'enable' : 'disable'} "${row.option_name}"?`,
      highlitedsubtitle: enable
        ? ' The relation will become available for use.'
        : ' The relation will no longer be available for use.',
      confirmLabel: enable ? 'Enable' : 'Disable',
      confirmButtonClass: enable
        ? 'bg-green-600 hover:bg-green-700'
        : 'bg-red-700 hover:bg-red-600',
      onConfirm: (): void => this.updateRelationStatus(row, enable),
    });
  }

  private updateRelationStatus(row: Relation, status: boolean): void {
    if (row.id === null) return;

    const updatedRelation: Relation = {
      ...structuredClone(row),
      status,
      last_updated_by: 'Admin',
      last_updated_on: new Date().toISOString(),
    };

    this.relationState
      .updateRelation(updatedRelation)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (): void => {
          this.relationState.invalidate();
          this.loadRelationData();
          this.handleSuccess(
            status ? 'Relation enabled ' : 'Relation disabled ',
            status
              ? 'The Relation is now available for use.'
              : 'The Relation is no longer available for use.',
          );
        },
        error: (): void => {
          this.handleError(
            'Update Sttus',
            'Unable to updateRelationStatus the Relation status. Please try again.',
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
    this.resetRelationForm();
  }

  private handleError(action: string, description?: string): void {
    this.toastService.error(action + `${action} failed!`, { description });
  }

  currentPage = signal(1);
  pageSize = signal(2);
  // readonly pageSizeOptions = [10, 25, 50];

  paginatedRecords = computed(() => {
    const all = this.searchRecords();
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
}
