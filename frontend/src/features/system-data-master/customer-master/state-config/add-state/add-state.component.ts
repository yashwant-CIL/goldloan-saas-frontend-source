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
import { CommonModule, TitleCasePipe } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { State, State_RESPONSE, COUNTRY_RESPONSE, TableColumn } from '../state.model';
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
import { StateStateService } from '../state-config.service';
import { debounceTime, distinctUntilChanged, Observable, startWith, Subject } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TextTransformDirective } from '../../../../../shared/directives/appTextTransform.directive';
import { ToastService } from '../../../../../shared/services/toast.service';

interface FilterModel {
  country: string;
  state_name: string;
  status: string;
  search: string;
}

type FilterKey = keyof FilterModel | 'search';

interface ActiveFilter {
  key: FilterKey;
  label: string;
  value: string;
}

const INITIAL_MODEL: FilterModel = { country: '', state_name: '', status: '', search: '' };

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
  providers: [TitleCasePipe],
  selector: 'app-add-state',
  templateUrl: './add-state.component.html',
  styleUrl: './add-state.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddStateComponent implements OnInit {
  private fb = inject(FormBuilder);
  private readonly stateService = inject(StateStateService);
  private modalService = inject(ConfirmationModalService);
  private titleCasePipe = inject(TitleCasePipe);
  private toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  formInvalid = signal(true);
  countryOptions = COUNTRY_RESPONSE.data;
  StatesOptions = State_RESPONSE.data;
  selectedOptions: Record<string, DropdownOption> = {};

  filteredStates: typeof this.StatesOptions = [];
  searchValue = '';
  // statusValue = 'ALL';
  stateData = signal<State[]>([]);
  isEditMode = false;
  stateForm!: FormGroup;
  selectedStateId: number | null = null;
  private readonly DEBOUNCE_MS = 300;
  private readonly DEBOUNCED_KEYS: ReadonlySet<FilterKey> = new Set(['search']);
  private readonly searchableColumns: readonly (keyof State)[] = [
    'country',
    'state_name',
    'state_iso_code',
  ];
  private readonly filterChange$ = new Subject<ActiveFilter>();
  public model: FilterModel = { ...INITIAL_MODEL };

  @ViewChild('deleteStateTemplate')
  deleteStateTemplate!: TemplateRef<ModalTemplateContext<State>>;

  activeFilters = signal<ActiveFilter[]>([]);
  // Track which column and direction is active
  sortState = signal<{ column: keyof State; direction: 'asc' | 'desc' } | null>(null);
  sortableKeys: (keyof State)[] = ['country', 'state_name', 'state_iso_code', 'status'];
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
      control: 'state_name',
      dependsOn: ['country'],
    },
    {
      control: 'state_iso_code',
      dependsOn: ['country'],
    },
    {
      control: 'status',
      dependsOn: ['country'],
    },
    {
      control: 'state_code',
      dependsOn: ['country'],
    },
    {
      control: 'gst_numeric_code',
      dependsOn: ['country'],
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

  constructor() {
    this.filterChange$
      .pipe(
        debounceTime(this.DEBOUNCE_MS),
        distinctUntilChanged((prev, curr) => prev.key === curr.key && prev.value === curr.value),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: ({ key, label, value }) => {
          try {
            this.applyFilter(key, label, value);
          } catch (err) {
            console.error('applyFilter failed for', key, err);
          }
        },
        error: (err) => this.handleError('Failed!', 'Please try again'),
      });
  }

  initStateForm() {
    this.stateForm = this.fb.group({
      country: ['', Validators.required],
      state_name: ['', [Validators.required, Validators.pattern(/^[A-Za-zÀ-ÿ\s'-]{2,50}$/)]],
      state_iso_code: [
        '',
        [
          Validators.required,
          Validators.maxLength(2),
          Validators.minLength(2),
          Validators.pattern(/^[A-Za-z]{2}$/),
        ],
      ],
      state_code: [
        '',
        [Validators.required, Validators.maxLength(10), Validators.pattern(/^\d+$/)],
      ],
      gst_numeric_code: [
        '',
        [Validators.required, Validators.maxLength(10), Validators.pattern(/^\d+$/)],
      ],
      status: [false],
    });
  }

  ngOnInit(): void {
    this.initStateForm();
    this.stateForm.statusChanges
      .pipe(startWith(this.stateForm.status), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.formInvalid.set(this.stateForm.invalid),
        error: () =>
          this.handleError('Failed', 'Unable to change category status. Please try again.'),
      });

    // Load data from service with proper handling
    this.loadStateData();
    this.updateControlStates();
  }

  loadStateData(): void {
    this.stateService
      .loadOnce()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data: State[]): void => {
          // this.originalDistrict = structuredClone(data);
          this.stateData.set(structuredClone(data));
          this.page.set(1);
        },
        error: (): void => {
          this.handleError('Load failed', 'Unable to load State districtsData. Please try again.');
        },
      });
  }
  // Define error messages for each control
  errorMessages: Record<string, Record<string, string>> = {
    country: {
      required: 'Country Name is required',
    },
    state_name: {
      required: 'State is required',
      minlength: 'State name must be at least 2 characters.',
      maxlength: 'State name cannot exceed 50 characters.',
      pattern:
        'Please enter a valid state name (letters, spaces, apostrophes, hyphens; 2–50 characters).',
    },
    state_iso_code: {
      required: 'State ISO code is required.',
      minlength: 'State ISO code must be exactly 2 characters.',
      maxlength: 'State ISO code must be exactly 2 characters.',
      pattern: 'State ISO code must contain exactly 2 uppercase letters (e.g., MH).',
    },
  };

  getError(controlName: string): string {
    const control = this.stateForm.get(controlName);
    if (!control || !control.touched || !control.errors) return '';

    const firstErrorKey = Object.keys(control.errors)[0];
    return this.errorMessages[controlName]?.[firstErrorKey] ?? 'Invalid value.';
  }

  get f() {
    return this.stateForm?.controls;
  }

  columns: TableColumn[] = [
    { key: 'id', header: '#', width: '100px' },
    { key: 'country', header: 'Country Name', sortable: true, width: '300px' },
    { key: 'state_name', header: 'State Name', sortable: true, width: '290px' },
    { key: 'state_iso_code', header: 'State ISO Code', sortable: true, width: '360px' },
    { key: 'state_code', header: 'State Code', sortable: true, width: '290px' },
    { key: 'gst_numeric_code', header: 'GST/Numeric Code', sortable: true, width: '360px' },
    { key: 'status', header: 'Status', sortable: true, width: '200px' },
    { key: 'actions', header: 'Actions', width: '200px' },
  ];

  search = signal('');
  statusFilter = signal<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');

  pagedReligions = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filteredState().slice(start, start + this.pageSize());
  });

  showingTo = computed(() => Math.min(this.page() * this.pageSize(), this.totalRecords()));

  totalRecords = computed(() => this.filteredState().length);

  saveRecord(): void {
    if (this.stateForm?.invalid) {
      this.stateForm.markAllAsTouched();
      return;
    }

    const formValue = this.stateForm.getRawValue();

    const statePayload: State = {
      id: this.isEditMode ? this.selectedStateId! : Date.now(),
      country: formValue.country,
      // State: formValue.State,
      state_name: formValue.state_name.trim(),
      state_iso_code: formValue.state_iso_code.trim().toUpperCase(),
      state_code: Number(formValue.state_code),
      gst_numeric_code: Number(formValue.gst_numeric_code),
      status: formValue.status,
      created_by: this.isEditMode
        ? this.stateData().find((x) => x.id === this.selectedStateId)!.created_by
        : 'Admin',
      created_on: this.isEditMode
        ? this.stateData().find((x) => x.id === this.selectedStateId)!.created_on
        : new Date().toISOString(),
      last_updated_by: 'Admin',
      last_updated_on: new Date().toISOString(),
    };

    const action$: Observable<State> = this.isEditMode
      ? this.stateService.updateState(statePayload)
      : this.stateService.addState(statePayload);
    const actionLabel: string = this.isEditMode ? 'State updated' : 'State added';
    action$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (): void => {
        this.stateService.invalidate();
        this.loadStateData();
        this.resetStateForm();
        // this.formInvalid.set(true);  //addCategory it when API connect
        this.handleSuccess(actionLabel);
      },
      error: (): void => {
        this.handleError(actionLabel, 'Unable to save state. Please try again.');
      },
    });
    this.formInvalid.set(true);
  }

  editRecord(row: State): void {
    this.isEditMode = true;
    this.selectedStateId = row.id;

    this.stateForm.patchValue({
      country: row.country,
      // State: row.State,
      state_name: row.state_name,
      state_iso_code: row.state_iso_code,
      state_code: String(row.state_code),
      gst_numeric_code: String(row.gst_numeric_code),
      status: row.status,
    });

    this.updateControlStates();
  }

  dropdownValueChange(type: string, value: DropdownOption | DropdownOption[] | null): void {
    // Clear selected option if value is null or multi-select
    if (!value || Array.isArray(value)) {
      delete this.selectedOptions[type];
      return;
    }

    // Store selected option
    this.selectedOptions[type] = value;
    this.updateControlStates();
  }

  deleteState(row: State): void {
    this.modalService.open<State>({
      title: `Delete "${row.state_name}"`,
      subtitle: '',
      data: row,
      template: this.deleteStateTemplate,
      onConfirm: (): void => {
        if (row.id === null) return;
        this.stateService
          .removeState(row.id)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: (): void => {
              this.stateService.invalidate();
              this.loadStateData();
              this.resetStateForm();
              this.updateControlStates();
              this.toastService.success('State deleted', {
                description: 'The State has been deleted successfully.',
              });
            },
            error: (): void => {
              this.handleError('Delete failed', 'Unable to delete the State. Please try again.');
            },
          });
      },
    });

    this.resetStateForm();
    this.updateControlStates();
  }

  getOptionLabel(options: DropdownOption[], value: string | number): string {
    const option = options.find((opt) => opt.value === value);
    return option ? option.label : String(value);
  }

  resetStateForm(): void {
    this.isEditMode = false;
    this.selectedStateId = null;

    // Reset with default values to preserve validators
    this.stateForm.reset({
      country: '',
      state_name: '',
      state_iso_code: '',
      state_code: '',
      gst_numeric_code: '',
      status: false,
    });

    // Clear dropdown selections
    this.selectedOptions = {};

    // Reapply control enable/disable logic
    this.updateControlStates();

    // Mark form pristine and untouched for clean UI state
    this.stateForm.markAsPristine();
    this.stateForm.markAsUntouched();
  }

  toggleStateStatus(row: State): void {
    const enable = !row.status;
    this.modalService.open({
      title: enable ? 'Enable State?' : 'Disable State?',
      subtitle: `Are you sure you want to ${enable ? 'enable' : 'disable'} "${row.state_name}"?`,
      highlitedsubtitle: enable
        ? 'The State will become available for use.'
        : 'The State will no longer be available for use.',
      confirmLabel: enable ? 'Enable' : 'Disable',
      confirmButtonClass: enable
        ? 'bg-green-600 hover:bg-green-700'
        : 'bg-red-700 hover:bg-red-600',
      onConfirm: (): void => this.updatedStateStatus(row, enable),
    });
    this.updateControlStates();
  }

  private updatedStateStatus(row: State, status: boolean): void {
    if (row.id === null) return;

    const updatedState: State = {
      ...structuredClone(row),
      status,
      last_updated_by: 'Admin',
      last_updated_on: new Date().toISOString(),
    };

    this.stateService
      .updateState(updatedState)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (): void => {
          this.stateService.invalidate();
          this.loadStateData();
          this.handleSuccess(
            status ? 'State enabled ' : 'State disabled ',
            status
              ? 'The State is now available for use.'
              : 'The State is no longer available for use.',
          );
        },
        error: (): void => {
          this.handleError(`Update Status`, 'Unable to State the State status. Please try again.');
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

  public onFilterChange(key: FilterKey, label: string, value: string): void {
    this.model[key] = value;

    const normalized = key === 'status' && value === 'ALL' ? '' : value;

    if (this.DEBOUNCED_KEYS.has(key)) {
      this.filterChange$.next({ key, label, value: normalized });
    } else {
      this.applyFilter(key, label, normalized);
    }
  }

  private applyFilter(key: FilterKey, label: string, value: string): void {
    const currentNormalized = key === 'status' && this.model[key] === 'ALL' ? '' : this.model[key];
    if (currentNormalized !== value) return;

    this.activeFilters.update((filters) => {
      const others = filters.filter((f) => f.key !== key);
      return value ? [...others, { key, label, value }] : others;
    });
  }

  public removeFilter(key: FilterKey): void {
    this.activeFilters.update((filters) => filters.filter((f) => f.key !== key));
    this.model[key] = '';
  }

  public clearFilters(): void {
    this.activeFilters.set([]);
    this.model = { ...INITIAL_MODEL };
  }

  public setSort(column: keyof State): void {
    this.sortState.update((state) => {
      if (state?.column === column) {
        return { column, direction: state.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { column, direction: 'asc' };
    });
  }

  private readonly matchers: Partial<Record<FilterKey, (row: State, value: string) => boolean>> = {
    status: (row, value) => {
      if (!value) return true;
      return row.status === (value.toLowerCase() === 'active');
    },

    search: (row, value) => {
      if (!value) return true;
      const needle = value.toLowerCase();
      return (
        this.searchableColumns.some((key) => String(row[key]).toLowerCase().includes(needle)) ||
        this.getOptionLabel(this.countryOptions, row.country).toLowerCase() === value.toLowerCase()
      );
    },
  };

  public filteredState = computed(() => {
    const activeCriteria = this.activeFilters();
    const sourceRows = this.stateData();

    if (activeCriteria.length === 0) {
      return this.sortRows(sourceRows);
    }

    // Pre-resolve evaluators once per recompute, not once per row.
    const evaluators = activeCriteria.map((filter) => {
      const specificMatcher = this.matchers[filter.key];
      if (specificMatcher) {
        return (row: State) => specificMatcher(row, filter.value);
      }
      return (row: State) => {
        const fieldValue = row[filter.key as keyof State];
        if (typeof fieldValue === 'number') return fieldValue === Number(filter.value);
        if (typeof fieldValue === 'boolean')
          return fieldValue === (filter.value.toLowerCase() === 'active');
        return String(fieldValue).toLowerCase().includes(filter.value.toLowerCase());
      };
    });

    const result = sourceRows.filter((row) => evaluators.every((evaluate) => evaluate(row)));
    return this.sortRows(result);
  });

  private sortRows(data: State[]): State[] {
    const sort = this.sortState();
    if (!sort || !this.columns.find((c) => c.key === sort.column)?.sortable) return data;

    return [...data].sort((a, b) => {
      const aVal = String(a[sort.column]).toLowerCase();
      const bVal = String(b[sort.column]).toLowerCase();
      if (aVal === bVal) return 0;
      return (aVal < bVal ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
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
}
