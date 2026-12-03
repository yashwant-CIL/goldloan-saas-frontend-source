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
import { ConfirmationModalService } from '../../../confirmation-model/confirmation-modal.service';
import { ConfirmationModalComponent } from '../../../confirmation-model/confirmation-model.component';
import { BreadcrumbComponent } from '../../../breadcrumb/breadcrumb.component';
import { BreadcrumbItems } from '../../../breadcrumb/breadcrumb-module';
import { ToggleswitchComponent } from '../../../../../shared/components/atomic/toggleswitch/toggleswitch.component';
import {
  IncomeSlab,
  MatchedColumn,
  SEARCH_DEBOUNCE_MS,
  SearchableColumnKey,
} from '../income-slab.model';
import { debounceTime, Observable, of, startWith, Subject, take } from 'rxjs';
import { IncomeSlabStateService } from '../income-slab-config.service';
import { TextTransformDirective } from '../../../../../shared/directives/appTextTransform.directive';
import { ToastService } from '../../../../../shared/services/toast.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-add-income-slab-config',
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
  templateUrl: './add-income-slab-config.component.html',
  styleUrl: './add-income-slab-config.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddIncomeSlabConfigComponent implements OnInit {
  private modalService = inject(ConfirmationModalService);
  state = inject(IncomeSlabStateService);
  private toastService = inject(ToastService);
  private destroyRef = inject(DestroyRef);
  addNewCategory = false;
  originalIncomeSlabs: IncomeSlab[] = []; // Original data received from API
  incomeSlabs = signal<IncomeSlab[]>([]); // Data shown in table (editable)
  searchIncSlab = signal<IncomeSlab[]>([]);
  searchTerm = '';
  excludedSearchColumns: SearchableColumnKey[] = [];
  activeSearchTerm = '';
  private searchInput$ = new Subject<string>();
  readonly searchableColumns: { key: SearchableColumnKey; label: string }[] = [
    { key: 'slabLabel', label: 'Slab Name' },
    { key: 'income_slab_code', label: 'Slab Code' },
    { key: 'created_by', label: 'Created By' },
    { key: 'last_updated_by', label: 'Last Updated By' },
  ];

  editingId: number | null = null;
  isEditMode = false;
  formInvalid = signal(true);
  incomeSlabForm!: FormGroup;
  private fb = inject(FormBuilder);
  img = IMAGES;
  private errorMessages: Record<string, Record<string, string>> = {
    slabLabel: {
      required: 'Slab name is required.',
      maxlength: 'Max 30 characters allowed.',
      pattern: "Only letters, numbers, spaces, '.', and '-' are allowed.",
    },
    income_slab_code: {
      required: 'Slab code is required.',
      maxlength: 'Max 15 digits allowed.',
      pattern: 'Only numeric values are allowed.',
      duplicateCode: 'This slab code already exists.',
    },
    min_income: {
      required: 'Minimum income is required.',
      min: 'Value cannot be negative.',
    },
    max_income: {
      required: 'Maximum income is required.',
      min: 'Value cannot be negative.',
    },
  };

  getError(controlName: string): string {
    const control = this.incomeSlabForm.get(controlName);
    if (!control || !control.touched) return '';
    if (control.errors) {
      const firstErrorKey = Object.keys(control.errors)[0];
      return this.errorMessages[controlName]?.[firstErrorKey] ?? 'Invalid value.';
    }
    // Form-level validation
    if (
      this.incomeSlabForm.hasError('invalidIncomeRange') &&
      (controlName === 'min_income' || controlName === 'max_income')
    ) {
      return 'Maximum income must be greater than minimum income.';
    }
    return '';
  }

  initIncomeSlabForm(): void {
    this.incomeSlabForm = this.fb.group(
      {
        slabLabel: [
          null,
          [Validators.required, Validators.maxLength(30), Validators.pattern(/^[a-zA-Z0-9\s]+$/)],
        ],
        min_income: [
          null,
          [Validators.required, Validators.min(0), Validators.pattern(/^(0|[1-9]\d*)$/)],
        ],
        max_income: [
          null,
          [Validators.required, Validators.min(0), Validators.pattern(/^(0|[1-9]\d*)$/)],
        ],
        income_slab_code: [null, [Validators.required, Validators.pattern(/^[0-9]+$/)]],
        status: [false],
      },
      {
        validators: this.incomeRangeValidator(),
      },
    );
  }

  ngOnInit(): void {
    this.initIncomeSlabForm();
    //  Subscription with next/error/complete
    this.incomeSlabForm.statusChanges
      .pipe(startWith(this.incomeSlabForm.status), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.formInvalid.set(this.incomeSlabForm.invalid),
        error: () => this.handleError('Failed'),
        complete: () => this.handleError('Completed'),
      });

    // Load data from service with proper handling
    this.loadIncomeSlabData();
    // Search input subscription
    this.searchInput$
      .pipe(debounceTime(SEARCH_DEBOUNCE_MS), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (term) => this.applySearch(term),
        error: () => this.handleError('Failed'),
        complete: () => this.handleSuccess('Completed'),
      });
  }

  loadIncomeSlabData(): void {
    this.state
      .loadOnce()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.originalIncomeSlabs = structuredClone(data);
          this.incomeSlabs.set(structuredClone(data));
          this.searchIncSlab.set([...this.incomeSlabs()]);
        },
        error: () => {
          this.handleError('Failed');
        },
        complete: () => this.handleSuccess('Completed'),
      });
  }

  private incomeRangeValidator(): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
      const minValue = group.get('min_income')?.value;
      const maxValue = group.get('max_income')?.value;
      if (minValue === '' || maxValue === '') {
        return null;
      }
      const min = Number(minValue);
      const max = Number(maxValue);
      return min >= max ? { invalidIncomeRange: true } : null;
    };
  }

  breadcrumbPath = signal<BreadcrumbItems[]>([
    { title: 'Settings', url: '/maintenance' },
    { title: 'Masters', url: '/maintenance/customer-master/income-slab-config' },
    {
      title: 'Income Slabs Configuration',
      url: '/maintenance/customer-master/income-slab-config/add-income-slab',
    },
  ]);

  tableColumns: TableColumn<IncomeSlab>[] = [
    {
      key: 'drag',
      label: '',
      template: 'dragTpl',
      sortable: false,
      headerClass: 'w-10',
    },
    {
      key: 'slabLabel',
      label: 'SLAB LABEL',
      template: 'slabLabelTpl',
      sortable: true,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-left',
    },
    {
      key: 'income_slab_code',
      label: 'SLAB CODE',
      template: 'systemCodeTpl',
      sortable: true,
      headerClass: 'text-xs font-semibold text-gray-600 uppercase text-left',
    },
    {
      key: 'incomRange',
      label: 'INCOME RANGE',
      template: 'incomRangeTpl',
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

  saveIncomeSlab(): void {
    if (this.incomeSlabForm.invalid) {
      this.incomeSlabForm.markAllAsTouched();
      return;
    }

    const value = this.incomeSlabForm.value;
    const now = new Date().toISOString();

    const incomeSlabPayload: IncomeSlab = {
      id: this.isEditMode ? this.editingId! : null,
      slabLabel: value.slabLabel || null,
      income_slab_code: 'INC_' + value.income_slab_code,
      min_income: value.min_income || null,
      max_income: value.max_income || null,
      status: value.status,
      created_by: 'Admin',
      created_on: now,
      last_updated_by: 'Admin',
      last_updated_on: now,
    };

    const action$: Observable<IncomeSlab> = this.isEditMode
      ? this.state.update(incomeSlabPayload)
      : this.state.add(incomeSlabPayload);
    const actionLabel: string = this.isEditMode ? 'Income Slab updated' : 'Income Slab added';
    action$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (): void => {
        this.state.invalidate();
        this.loadIncomeSlabData();
        this.resetIncomeSlabForm();
        // this.formInvalid.set(true);  //add it when API connect
        this.handleSuccess(actionLabel);
      },
      error: (): void => {
        this.handleError(actionLabel, 'Unable to save Income Slab. Please try again.');
      },
    });
    this.formInvalid.set(true); //remove it when API connect
  }

  onSearchInput(): void {
    if (!this.searchTerm) {
      this.searchInput$.next('');
      this.applySearch('');
      return;
    }
    this.searchInput$.next(this.searchTerm);
  }

  // Enter key — apply immediately, no need to wait for the debounce. */
  onSearchTable(): void {
    this.applySearch(this.searchTerm);
  }

  private applySearch(term: string): void {
    const trimmed = (term ?? '').trim();
    this.activeSearchTerm = trimmed;
    if (!trimmed) {
      this.searchIncSlab.set([...this.incomeSlabs()]);
      return;
    }
    const normalized = trimmed.toLowerCase();
    this.searchIncSlab.set(this.incomeSlabs().filter((row) => this.matchesSearch(row, normalized)));
  }

  private matchesSearch(row: IncomeSlab, term: string): boolean {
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
        const matchingRow = this.incomeSlabs().find((row) =>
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

  //Chip "x" — stop considering this column for the current (and future) searches. */
  excludeSearchColumn(key: SearchableColumnKey): void {
    if (!this.excludedSearchColumns.includes(key)) {
      this.excludedSearchColumns = [...this.excludedSearchColumns, key];
    }
    this.searchInput$.next(this.searchTerm);
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.activeSearchTerm = '';
    this.excludedSearchColumns = [];
    this.searchIncSlab.set([...this.incomeSlabs()]);
    this.searchInput$.next('');
  }

  resetIncomeSlabForm() {
    this.isEditMode = false;
    this.incomeSlabForm.reset();
    this.incomeSlabForm.markAsPristine();
    this.incomeSlabForm.markAsUntouched();
    this.incomeSlabForm.updateValueAndValidity();
    this.formInvalid.set(true);
  }

  editIncomeSlab(row: IncomeSlab): void {
    this.isEditMode = true;
    this.editingId = row.id;
    this.incomeSlabForm.patchValue({
      slabLabel: row.slabLabel,
      income_slab_code: String(row.income_slab_code).replace(/\D/g, ''),
      min_income: row.min_income,
      max_income: row.max_income,
      status: row.status ? true : false,
    });
    this.onSearchTable();
  }

  get statusControl() {
    return this.incomeSlabForm.get('status');
  }

  deleteIncomeSlab(row: IncomeSlab): void {
    this.modalService.open({
      title: 'Delete Income Slab?',
      icon: this.img.HOLLOW_DELETE,
      subtitle: `Are you sure you want to delete the "${row.slabLabel}" slab?`,
      highlitedsubtitle:
        ' This action cannot be undone and may affect associated employee records.',
      confirmLabel: 'Confirm Delete',
      iconClass: 'text-red-500 bg-red-100',
      confirmButtonClass: 'bg-red-700 hover:bg-red-600 focus:ring-red-500',
      onConfirm: (): void => {
        if (row.id === null) {
          return;
        }
        this.state
          .remove(row.id)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: (): void => {
              // Clear cached GET response
              this.state.invalidate();
              this.loadIncomeSlabData();
              this.resetIncomeSlabForm();
              this.clearSearch();
              this.toastService.success('Income Slab deleted');
            },
            error: (): void => {
              this.handleError(`Delete`, 'Unable to delete the Income Slab. Please try again.');
            },
          });
      },
    });
  }

  toggleIncomeSlabStatus(row: IncomeSlab): void {
    const enable: boolean = !row.status;
    this.modalService.open({
      title: enable ? 'Enable Income Slab?' : 'Disable Income Slab?',
      subtitle: `Are you sure you want to ${enable ? 'enable' : 'disable'} "${row.slabLabel}"?`,
      highlitedsubtitle: enable
        ? ' The Income Slab will become available for use.'
        : ' The Income Slab will no longer be available for use.',
      confirmLabel: enable ? 'Enable' : 'Disable',
      confirmButtonClass: enable
        ? 'bg-green-600 hover:bg-green-700'
        : 'bg-red-700 hover:bg-red-600',
      onConfirm: (): void => {
        this.updateIncomeSlabStatus(row, enable);
      },
    });
  }

  private updateIncomeSlabStatus(row: IncomeSlab, status: boolean): void {
    if (row.id === null) {
      return;
    }

    const updatedIncomeSlab: IncomeSlab = {
      ...structuredClone(row),
      status,
      last_updated_by: 'Admin',
      last_updated_on: new Date().toISOString(),
    };

    this.state
      .update(updatedIncomeSlab)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (): void => {
          this.state.invalidate(); // Clear cached GET response
          this.loadIncomeSlabData();
          this.toastService.success(status ? 'Income Slab enabled ' : 'Income Slab disabled ', {
            description: status
              ? 'The Income Slab is now available for use.'
              : 'The Income Slab will no longer be available for use.',
          });
        },
        error: (): void => {
          this.handleError(
            `Status Update`,
            'Unable to update the Income Slab status. Please try again.',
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
    this.resetIncomeSlabForm();
  }

  private handleError(action: string, description: string = 'An error occurred.'): void {
    this.toastService.error(`${action} failed!`, { description });
  }
}
