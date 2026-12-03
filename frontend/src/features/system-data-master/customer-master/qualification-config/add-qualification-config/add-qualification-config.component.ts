import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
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
import { Qualification } from '../qualification-config.component';
import { QualificationStateService } from '../qualification-quanfig.service';
import { ConfirmationModalService } from '../../../confirmation-model/confirmation-modal.service';
import { ConfirmationModalComponent } from '../../../confirmation-model/confirmation-model.component';
import { BreadcrumbComponent } from '../../../breadcrumb/breadcrumb.component';
import { BreadcrumbItems } from '../../../breadcrumb/breadcrumb-module';
import { ToggleswitchComponent } from '../../../../../shared/components/atomic/toggleswitch/toggleswitch.component';
import { debounceTime, distinctUntilChanged, Observable, startWith, Subject } from 'rxjs';
import { TextTransformDirective } from '../../../../../shared/directives/appTextTransform.directive';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ToastService } from '../../../../../shared/services/toast.service';
import { PaginationComponent } from '../../../pagination/pagination.component';

const SEARCH_DEBOUNCE_MS = 300;
type SearchableColumnKey = 'option_name' | 'qualification_code' | 'created_by' | 'last_updated_by';

interface MatchedColumn {
  key: SearchableColumnKey;
  label: string;
  value: string;
}
@Component({
  selector: 'app-add-qualification-config',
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
  templateUrl: './add-qualification-config.component.html',
  styleUrl: './add-qualification-config.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddQualificationConfigComponent implements OnInit {
  private modalService = inject(ConfirmationModalService);
  private fb = inject(FormBuilder);
  private qualificationState = inject(QualificationStateService);
  private toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  // originalQualification: Qualification[] = [];
  qualificationsData = signal<Qualification[]>([]); //when Api connect we can use this

  searchQualification = signal<Qualification[]>([]);
  searchTerm = '';
  //  The term actually applied to results (post-debounce). Drives the chips so nothing flickers mid-typing.
  /** Columns the user has removed from consideration via a chip's "x". Resets on clearSearch. */
  excludedSearchColumns: SearchableColumnKey[] = [];
  activeSearchTerm = '';
  private searchInput$ = new Subject<string>();
  readonly searchableColumns: { key: SearchableColumnKey; label: string }[] = [
    { key: 'option_name', label: 'Option Name' },
    { key: 'qualification_code', label: 'Qualification Code' },
    { key: 'created_by', label: 'Created By' },
    { key: 'last_updated_by', label: 'Last Updated By' },
  ];
  editingId: number | null = null;
  isEditMode = false;
  qualificationForm!: FormGroup;
  img = IMAGES;
  formInvalid = signal(true);

  breadcrumbPath = signal<BreadcrumbItems[]>([
    { title: 'Configuration', url: '/maintenance' },
    {
      title: 'Qualification Categories',
      url: '/maintenance/customer-master/qualificationsData-config',
    }, // Final item doesn't need a URL
  ]);

  private errorMessages: Record<string, Record<string, string>> = {
    option_name: {
      required: 'Option label is required.',
      maxlength: 'Max 30 characters allowed.',
      minlength: 'At least 2 characters required.',
      pattern:
        'Please enter a valid option name (letters, spaces, apostrophes, hyphens; 2–20 characters).',
    },
    qualification_code: {
      required: 'Qualification code is required.',
      maxlength: 'Max 15 Digits allowed.',
      pattern: 'Only numeric values are allowed.',
      duplicateCode: 'This qualificationsData code already exists.',
    },
  };

  getError(controlName: string): string {
    const control = this.qualificationForm.get(controlName);
    if (!control || !control.touched || !control.errors) return '';

    const firstErrorKey = Object.keys(control.errors)[0];
    return this.errorMessages[controlName]?.[firstErrorKey] ?? 'Invalid value.';
  }

  get statusControl() {
    return this.qualificationForm.get('status');
  }

  initQualificationForm(): void {
    this.qualificationForm = this.fb.group({
      option_name: ['', [Validators.required, Validators.pattern(/^[A-Za-zÀ-ÿ\s'-]{2,20}$/)]],
      qualification_code: [
        '',
        [Validators.required, Validators.maxLength(15), Validators.pattern(/^[0-9]+$/)],
      ],
      status: [false],
    });
  }

  ngOnInit(): void {
    this.initQualificationForm();
    //  Subscription with next/error/complete
    this.qualificationForm.statusChanges
      .pipe(startWith(this.qualificationForm.status), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.formInvalid.set(this.qualificationForm.invalid),
        error: (err) => console.error('Form status stream error:', err),
        complete: () => console.log('Form status stream completed.'),
      });

    // Load data from service with proper handling
    this.loadQualificationData();
    // Search input subscription
    this.searchInput$
      .pipe(debounceTime(SEARCH_DEBOUNCE_MS), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (term) => this.applySearch(term),
        error: (): void => {
          this.handleError('Load failed', 'Unable to load Qualification . Please try again.');
        },
      });
  }

  loadQualificationData(): void {
    this.qualificationState
      .loadOnce()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          // this.originalQualification = structuredClone(data);
          this.qualificationsData.set(structuredClone(data));
          this.searchQualification.set([...this.qualificationsData()]);
        },
        error: (err) => {
          console.error('Failed to load qualificationsData:', err);
        },
      });
  }

  tableColumns: TableColumn<Qualification>[] = [
    { key: 'drag', label: '', template: 'dragTpl', sortable: false, headerClass: 'w-10' },
    {
      key: 'option_name',
      label: 'OPTION NAME',
      template: 'optionNameTpl',
      sortable: true,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-left',
    },
    {
      key: 'qualification_code',
      label: 'Qualification CODE',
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
      this.searchQualification.set([...this.qualificationsData()]);
      this.currentPage.set(1);
      return;
    }

    const normalized = trimmed.toLowerCase();
    this.searchQualification.set(
      this.qualificationsData().filter((row) => this.matchesSearch(row, normalized)),
    );
    this.currentPage.set(1);
  }

  private matchesSearch(row: Qualification, term: string): boolean {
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
        const matchingRow = this.qualificationsData().find((row) =>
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
    this.searchQualification.set([...this.qualificationsData()]);
    this.currentPage.set(1);
    this.searchInput$.next('');
  }

  editQualification(row: Qualification): void {
    this.isEditMode = true;
    this.editingId = row.id;
    this.qualificationForm.patchValue({
      option_name: row.option_name,
      qualification_code: String(row.qualification_code).replace(/\D/g, ''),
      status: row.status ? true : false,
    });
    this.qualificationForm.get('qualification_code')?.updateValueAndValidity();
    this.onSearchTable();
  }

  saveQualification(): void {
    if (this.qualificationForm.invalid) {
      this.qualificationForm.markAllAsTouched();
      return;
    }

    const value = this.qualificationForm.value;
    const now = new Date().toISOString();

    const qualificationPayload: Qualification = {
      id: this.isEditMode ? this.editingId! : null, // null means new record
      option_name: value.option_name,
      qualification_code: `EDU_${value.qualification_code}`,
      status: value.status,
      created_by: 'Admin',
      created_on: now,
      last_updated_by: 'Admin',
      last_updated_on: now,
    };

    const action$: Observable<Qualification> = this.isEditMode
      ? this.qualificationState.updateQualification(qualificationPayload)
      : this.qualificationState.saveQualification(qualificationPayload);
    const actionLabel: string = this.isEditMode ? 'Qualification updated' : 'Qualification added';
    action$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (): void => {
        this.qualificationState.invalidate();
        this.loadQualificationData();
        this.resetQualificationForm();
        // this.formInvalid.set(true);  //add it when API connect
        this.handleSuccess(actionLabel);
      },
      error: (): void => {
        this.handleError(actionLabel, 'Unable to save Qualification. Please try again.');
      },
    });
    this.formInvalid.set(true);
  }

  resetQualificationForm(): void {
    this.isEditMode = false;
    this.editingId = null;
    this.qualificationForm.reset({
      option_name: null,
      qualification_code: null,
      status: false,
    });
    this.qualificationForm.markAsPristine();
    this.qualificationForm.markAsUntouched();
    this.qualificationForm.updateValueAndValidity();
    this.formInvalid.set(true);
  }

  deleteQualification(row: Qualification): void {
    this.modalService.open({
      icon: this.img.HOLLOW_DELETE,
      title: 'Delete Qualification Category?',
      subtitle: `Are you sure you want to delete the "${row.option_name}"?`,
      highlitedsubtitle: `This action cannot be undone and may affect associated employee qualificationsData.`,
      confirmLabel: 'Confirm Delete',
      iconClass: 'text-red-500 bg-red-50',
      confirmButtonClass: 'bg-red-700 hover:bg-red-600',

      onConfirm: (): void => {
        if (row.id === null) {
          return;
        }
        this.qualificationState
          .deleteQualification(row.id)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: (): void => {
              // Clear cached GET response
              this.qualificationState.invalidate();
              this.loadQualificationData();
              this.resetQualificationForm();
              this.clearSearch();
              this.toastService.success('Qualification deleted');
            },
            error: (): void => {
              this.handleError(`Delete`, 'Unable to delete the Qualification. Please try again.');
            },
          });
      },
    });
  }

  toggleQualificationStatus(row: Qualification): void {
    const enable = !row.status;

    this.modalService.open({
      title: enable ? 'Enable Qualification?' : 'Disable Qualification?',
      subtitle: `Are you sure you want to ${enable ? 'enable' : 'disable'} "${row.option_name}"?`,
      highlitedsubtitle: enable
        ? ' The qualificationsData will become available for use.'
        : ' The qualificationsData will no longer be available for use.',
      confirmLabel: enable ? 'Enable' : 'Disable',
      confirmButtonClass: enable
        ? 'bg-green-600 hover:bg-green-700'
        : 'bg-red-700 hover:bg-red-600',

      onConfirm: () => {
        this.updateQualificationStatus(row, enable);
      },
    });
  }

  private updateQualificationStatus(row: Qualification, status: boolean): void {
    if (row.id === null) {
      return;
    }

    const updatedQualification: Qualification = {
      ...structuredClone(row),
      status,
      last_updated_by: 'Admin',
      last_updated_on: new Date().toISOString(),
    };

    this.qualificationState
      .updateQualification(updatedQualification)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (): void => {
          this.qualificationState.invalidate(); // Clear cached GET response
          this.loadQualificationData();
          this.toastService.success(status ? 'Qualification enabled ' : 'Qualification disabled ', {
            description: status
              ? 'The Qualification is now available for use.'
              : 'The Qualification will no longer be available for use.',
          });
        },
        error: (): void => {
          this.handleError(
            `Status Update`,
            'Unable to update the Qualification status. Please try again.',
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
    this.resetQualificationForm();
  }

  private handleError(action: string, description: string = 'An error occurred.'): void {
    this.toastService.error(`${action} Failed!`, { description });
  }

  currentPage = signal(1);
  pageSize = signal(2);
  // readonly pageSizeOptions = [10, 25, 50];

  paginatedRecords = computed(() => {
    const all = this.searchQualification();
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
