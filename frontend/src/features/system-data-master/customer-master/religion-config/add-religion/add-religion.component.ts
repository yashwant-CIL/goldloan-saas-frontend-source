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

import { Religion, TableColumn } from '../religion.model';
import { ReligionStateService } from '../religion.service';
import { ConfirmationModalService } from '../../../confirmation-model/confirmation-modal.service';
import { IMAGES } from '../../../../../utils/images.constants';
import { IconComponent } from '../../../../../shared/components/atomic/icon/icon.component';
import { ConfirmationModalComponent } from '../../../confirmation-model/confirmation-model.component';
import { ButtonComponent } from '../../../../../shared/components/atomic/buttons/button.component';
import { InputboxComponent } from '../../../../../shared/components/atomic/inputbox/inputbox.component';
import { DropdownComponent } from '../../../../../shared/components/atomic/dropdowns/dropdown.component';
import { TextTransformDirective } from '../../../../../shared/directives/appTextTransform.directive';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ToastService } from '../../../../../shared/services/toast.service';
import { debounceTime, startWith } from 'rxjs';

@Component({
  selector: 'app-religion-management',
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
  templateUrl: './add-religion.component.html',
  styleUrl: './add-religion.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddReligionComponent implements OnInit {
  private fb = inject(FormBuilder);
  private readonly religionState = inject(ReligionStateService);
  private modalService = inject(ConfirmationModalService);
  private readonly destroyRef = inject(DestroyRef);
  private toastService = inject(ToastService);
  formInvalid = signal(true);
  searchValue = '';
  statusValue = 'ALL';
  religionForm!: FormGroup;
  religions = signal<Religion[]>([]);
  isEditMode = false;
  selectedReligionId: number | null = null;
  // Each filter has a column key, label, and value
  activeFilters = signal<{ key: keyof Religion; label: string; value: string | boolean }[]>([]);
  // Track which column and direction is active
  sortState = signal<{ column: keyof Religion; direction: 'asc' | 'desc' } | null>(null);
  sortableKeys: (keyof Religion)[] = ['religion_name', 'religion_label', 'religion_code', 'status'];
  page = signal(1);
  pageSize = signal(4);

  img = IMAGES;

  statusOptions = [
    { label: 'Active', value: 'active' },
    { label: 'Pending', value: 'pending' },
    { label: 'Inactive', value: 'inactive' },
  ];

  initReligionForm(): void {
    this.religionForm = this.fb.group({
      religion_name: ['', [Validators.required, Validators.pattern(/^[A-Za-zÀ-ÿ\s'-]{2,50}$/)]],
      religion_label: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(20),
          Validators.pattern(/^[A-Za-zÀ-ÿ\s'-]{2,50}$/),
        ],
      ],
      religion_code: [
        '',
        [Validators.required, Validators.maxLength(10), Validators.pattern(/^\d+$/)],
      ],
      status: [false],
    });
  }

  ngOnInit(): void {
    this.initReligionForm();
    //  Subscription with next/error/complete
    this.religionForm.statusChanges
      .pipe(startWith(this.religionForm.status), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.formInvalid.set(this.religionForm.invalid),
        error: (): void => this.handleError('Form status stream error:'),
      });

    // Load data from service with proper handling
    this.loadReligionData();
  }

  loadReligionData(): void {
    this.religionState
      .loadOnce()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.religions.set(structuredClone(data));
        },
        error: (): void => {
          this.handleError('Load failed', 'Unable to load Religion . Please try again.');
        },
      });
  }

  // Define error messages for each control
  errorMessages: Record<string, Record<string, string>> = {
    religion_name: {
      required: 'Religion Name is required',
      minlength: 'Religion Name must be at least 3 characters',
      maxlength: 'Religion Name must be at most 20 characters',
      pattern:
        'Please enter a valid religion name (letters, spaces, apostrophes, hyphens; 2–50 characters).',
    },
    religion_label: {
      required: 'Religion Label is required',
      minlength: 'Enter at least 2 characters.',
      maxlength: 'Maximum 20 characters allowed.',
      pattern:
        'Please enter a valid religion label (letters, spaces, apostrophes, hyphens; 2–50 characters).',
    },
    religion_code: {
      required: 'Religion Code is required',
      maxlength: 'Maximum 10 digit allowed.',
      pattern: 'Religion Code format is invalid. Enter numbers only',
    },
  };

  getError(controlName: string): string {
    const control = this.religionForm.get(controlName);
    if (!control || !control.touched || !control.errors) return '';

    const firstErrorKey = Object.keys(control.errors)[0];
    return this.errorMessages[controlName]?.[firstErrorKey] ?? 'Invalid value.';
  }

  get statusControl() {
    return this.religionForm.get('status');
  }

  tableColumns: TableColumn[] = [
    { key: 'id', header: '#', width: '100px' },
    { key: 'religion_name', header: 'Religion Name', sortable: true, width: '200px' },
    { key: 'religion_label', header: 'Label', sortable: true, width: '200px' },
    { key: 'religion_code', header: 'Religion Code', sortable: true, width: '200px' },
    { key: 'status', header: 'Status', sortable: true, width: '200px' },
    { key: 'actions', header: 'Actions', width: '200px' },
  ];

  search = signal('');
  statusFilter = signal<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');

  pagedReligions = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filteredReligions().slice(start, start + this.pageSize());
  });

  showingTo = computed(() => Math.min(this.page() * this.pageSize(), this.totalRecords()));

  totalRecords = computed(() => this.filteredReligions().length);

  saveReligion(): void {
    if (this.religionForm.invalid) {
      this.religionForm.markAllAsTouched();
      return;
    }

    const formValue = this.religionForm.getRawValue();
    const existingRecord = this.isEditMode
      ? this.religions().find((record: Religion) => record.id === this.selectedReligionId)
      : null;
    const now = new Date().toISOString();
    const religionPayload: Religion = {
      id: this.isEditMode ? this.selectedReligionId! : Date.now(),
      religion_name: formValue.religion_name.trim(),
      religion_label: formValue.religion_label.trim(),
      religion_code: formValue.religion_code,
      status: formValue.status,
      created_by: existingRecord?.created_by ?? 'Admin',
      created_on: existingRecord?.created_on ?? now,
      last_updated_by: 'Admin',
      last_updated_on: now,
    };

    const action$ = this.isEditMode
      ? this.religionState.updateReligion(religionPayload)
      : this.religionState.saveReligion(religionPayload);

    const actionLabel = this.isEditMode ? 'Religion updated' : 'Religion added';

    action$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (): void => {
        this.religionState.invalidate();
        this.loadReligionData();
        this.resetReligionForm();
        // this.formInvalid.set(true);  //add it when API connect
        this.handleSuccess(actionLabel);
      },
      error: (): void => {
        this.handleError(actionLabel, 'Unable to save Religion. Please try again.');
      },
    });
    this.formInvalid.set(true);
  }

  editReligion(row: Religion): void {
    this.isEditMode = true;
    this.selectedReligionId = row.id;

    this.religionForm.patchValue({
      religion_name: row.religion_name,
      religion_label: row.religion_label,
      religion_code: row.religion_code,
      status: row.status,
    });
  }

  deleteReligion(row: Religion): void {
    this.modalService.open({
      icon: this.img.HOLLOW_DELETE,
      title: 'Delete Religion?',
      subtitle: `Are you sure you want to delete the "${row.religion_name}"?`,
      highlitedsubtitle: 'This action cannot be undone and may affect associated employee records.',
      confirmLabel: 'Delete',
      iconClass: 'text-red-500 bg-red-50',
      confirmButtonClass: 'bg-red-700 hover:bg-red-600',
      onConfirm: () => {
        if (!row.id) {
          return;
        }
        this.religionState
          .deleteReligion(row.id)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: (): void => {
              // Clear cached GET response
              this.religionState.invalidate();
              this.loadReligionData();
              this.resetReligionForm();
              this.handleSuccess('Religion deleted');
            },
            error: (): void => {
              this.handleError(`Delete`, 'Unable to delete the Religion. Please try again.');
            },
          });
      },
    });

    this.resetReligionForm(); //remove from here after conecting api
  }

  resetReligionForm(): void {
    this.isEditMode = false;
    this.selectedReligionId = null;
    this.religionForm.reset();
    this.religionForm.markAsPristine();
    this.religionForm.markAsUntouched();
    this.religionForm.updateValueAndValidity();
    this.formInvalid.set(true);
  }

  toggleReligionStatus(row: Religion): void {
    const enable = !row.status;
    this.modalService.open({
      title: enable ? 'Enable Religion?' : 'Disable Religion?',
      subtitle: `Are you sure you want to ${enable ? 'enable' : 'disable'} "${row.religion_label}"?`,
      highlitedsubtitle: enable
        ? 'The religion will become available for use.'
        : 'The religion will no longer be available for use.',
      confirmLabel: enable ? 'Enable' : 'Disable',
      confirmButtonClass: enable
        ? 'bg-green-600 hover:bg-green-700'
        : 'bg-red-700 hover:bg-red-600',
      onConfirm: () => {
        this.updateReligionStatus(row, enable);
      },
    });
  }

  private updateReligionStatus(row: Religion, status: boolean): void {
    if (row.id === null) {
      return;
    }

    const updatedNamePrefix: Religion = {
      ...structuredClone(row),
      status,
      last_updated_by: 'Admin',
      last_updated_on: new Date().toISOString(),
    };

    this.religionState
      .updateReligion(updatedNamePrefix)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (): void => {
          this.religionState.invalidate(); // Clear cached GET response
          this.loadReligionData();
          this.handleSuccess(
            status ? 'Religion enabled ' : 'Religion disabled ',
            status
              ? 'The Religion is now available for use.'
              : 'The Religion will no longer be available for use.',
          );
        },
        error: (): void => {
          this.handleError(
            `update Status`,
            'Unable to update the Religion status. Please try again.',
          );
        },
      });
  }

  private handleSuccess(
    action: string,
    description: string = 'Your changes have been saved.',
  ): void {
    this.loadReligionData();
    this.toastService.success(`${action} successfully!`, { description });
  }

  private handleError(action: string, description: string = 'An error occurred.'): void {
    this.toastService.error(`${action} failed!`, { description });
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

  updateFilter(key: keyof Religion, label: string, value: string | boolean) {
    this.activeFilters.update((filters) => {
      const others = filters.filter((f) => f.key !== key);
      return value ? [...others, { key, label, value }] : others;
    });
  }

  removeFilter(key: keyof Religion) {
    this.activeFilters.update((filters) => filters.filter((f) => f.key !== key));
  }

  setSort(column: keyof Religion) {
    //  if (!this.sortableKeys.includes(column)) {
    //   return; // ignore clicks on non-sortable tableColumns
    // }
    this.sortState.update((state) => {
      if (state?.column === column) {
        // toggle direction
        return { column, direction: state.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { column, direction: 'asc' };
    });
  }

  filteredReligions = computed(() => {
    let data = [...this.religions()];

    this.activeFilters().forEach((filter) => {
      if (filter.key === 'status') {
        if (filter.value === 'active') {
          data = data.filter((r) => r.status === true);
        } else if (filter.value === 'inactive') {
          data = data.filter((r) => r.status === false);
        }
      } else {
        data = data.filter((r) =>
          String(r[filter.key]).toLowerCase().includes(String(filter.value).toLowerCase()),
        );
      }
    });

    const sort = this.sortState();
    if (sort && this.tableColumns.find((c) => c.key === sort.column)?.sortable) {
      data.sort((a, b) => {
        const aVal = String(a[sort.column]).toLowerCase();
        const bVal = String(b[sort.column]).toLowerCase();
        if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return data;
  });

  onSearch(value: string) {
    this.searchValue = value;
    this.updateFilter('religion_name', 'Religion Name', value);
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
    this.searchValue = '';
    this.statusValue = 'ALL';
  }
}
