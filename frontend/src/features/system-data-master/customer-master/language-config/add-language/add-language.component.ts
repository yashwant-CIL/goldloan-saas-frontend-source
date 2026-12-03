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

import { Language, TableColumn } from '../language.model';
import { LanguageStateService } from '../language-config.service';
import { ConfirmationModalService } from '../../../confirmation-model/confirmation-modal.service';
import { IMAGES } from '../../../../../utils/images.constants';
import { IconComponent } from '../../../../../shared/components/atomic/icon/icon.component';
import { ConfirmationModalComponent } from '../../../confirmation-model/confirmation-model.component';
import { ButtonComponent } from '../../../../../shared/components/atomic/buttons/button.component';
import { InputboxComponent } from '../../../../../shared/components/atomic/inputbox/inputbox.component';
import { DropdownComponent } from '../../../../../shared/components/atomic/dropdowns/dropdown.component';
import { TextTransformDirective } from '../../../../../shared/directives/appTextTransform.directive';
import { ToastService } from '../../../../../shared/services/toast.service';
import { Observable, startWith } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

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
  selector: 'app-add-language',
  templateUrl: './add-language.component.html',
  styleUrl: './add-language.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddLanguageComponent implements OnInit {
  private fb = inject(FormBuilder);
  private readonly languageState = inject(LanguageStateService);
  private modalService = inject(ConfirmationModalService);
  private toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  searchValue = '';
  statusValue = 'ALL';
  languages = signal<Language[]>([]);
  originalLanguages: Language[] = [];
  languageForm!: FormGroup;
  formInvalid = signal(true);
  isEditMode = false;
  selectedLanguageId: number | null = null;
  // Each filter has a column key, label, and value
  activeFilters = signal<{ key: keyof Language; label: string; value: string | boolean }[]>([]);
  // Track which column and direction is active
  sortState = signal<{ column: keyof Language; direction: 'asc' | 'desc' } | null>(null);
  sortableKeys: (keyof Language)[] = ['language_name', 'language_label', 'language_code', 'status'];
  page = signal(1);
  pageSize = signal(4);

  img = IMAGES;

  statusOptions = [
    { label: 'Active', value: 'active' },
    { label: 'Pending', value: 'pending' },
    { label: 'Inactive', value: 'inactive' },
  ];

  initLanguageForm(): void {
    this.languageForm = this.fb.group({
      language_name: ['', [Validators.pattern(/^[A-Za-zÀ-ÿ\s'-]{2,50}$/)]],
      language_label: ['', [Validators.pattern(/^[A-Za-zÀ-ÿ\s'-]{2,50}$/)]],
      language_code: [
        '',
        [Validators.required, Validators.maxLength(10), Validators.pattern(/^\d+$/)],
      ],
      status: [false],
    });
  }

  ngOnInit(): void {
    this.initLanguageForm();
    //  Subscription with next/error/complete
    this.languageForm.statusChanges
      .pipe(startWith(this.languageForm.status), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.formInvalid.set(this.languageForm.invalid),
        error: () =>
          this.handleError('Failed', 'Unable to change category status. Please try again.'),
      });

    // Load data from service with proper handling
    this.loadLanguageData();
  }

  loadLanguageData(): void {
    this.languageState
      .loadOnce()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data: Language[]): void => {
          this.originalLanguages = structuredClone(data);
          this.languages.set(structuredClone(data));
          this.page.set(1);
        },
        error: (): void => {
          this.handleError('Load failed', 'Unable to load Language/Vilage . Please try again.');
        },
      });
  }
  // Define error messages for each control
  errorMessages: Record<string, Record<string, string>> = {
    language_name: {
      required: 'Language Name is required',
      pattern:
        'Please enter a valid language name (letters, spaces, apostrophes, hyphens; 2–50 characters).',
    },
    language_label: {
      required: 'Language Label is required',
      pattern:
        'Please enter a valid language label (letters, spaces, apostrophes, hyphens; 2–50 characters).',
    },
    language_code: {
      required: 'Language Code is required',
      pattern: 'Language Code format is invalid. Enter digits only',
    },
  };

  getError(controlName: string): string {
    const control = this.languageForm.get(controlName);
    if (!control || !control.touched || !control.errors) return '';

    const firstErrorKey = Object.keys(control.errors)[0];
    return this.errorMessages[controlName]?.[firstErrorKey] ?? 'Invalid value.';
  }

  get statusControl() {
    return this.languageForm.get('status');
  }

  tableColum: TableColumn[] = [
    { key: 'id', header: '#', width: '100px' },
    { key: 'language_name', header: 'Language Name', sortable: true, width: '200px' },
    { key: 'language_label', header: 'Label', sortable: true, width: '200px' },
    { key: 'language_code', header: 'Language Code', sortable: true, width: '200px' },
    { key: 'status', header: 'Status', sortable: true, width: '200px' },
    { key: 'actions', header: 'Actions', width: '200px' },
  ];

  search = signal('');
  statusFilter = signal<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');

  pagedLanguages = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filteredLanguages().slice(start, start + this.pageSize());
  });

  showingTo = computed(() => Math.min(this.page() * this.pageSize(), this.totalRecords()));

  totalRecords = computed(() => this.filteredLanguages().length);

  saveLanguage(): void {
    if (this.languageForm.invalid) {
      this.languageForm.markAllAsTouched();
      return;
    }

    const formValue = this.languageForm.getRawValue();

    const languagePayload: Language = {
      id: this.isEditMode ? this.selectedLanguageId! : Date.now(),
      language_name: formValue.language_name.trim(),
      language_label: formValue.language_label.trim(),
      language_code: 'LAN_' + formValue.language_code,
      status: formValue.status,
      created_by: this.isEditMode
        ? this.languages().find((x) => x.id === this.selectedLanguageId)!.created_by
        : 'Admin',
      created_on: this.isEditMode
        ? this.languages().find((x) => x.id === this.selectedLanguageId)!.created_on
        : new Date().toISOString(),
      last_updated_by: 'Admin',
      last_updated_on: new Date().toISOString(),
    };
    const action$: Observable<Language> = this.isEditMode
      ? this.languageState.updateLanguage(languagePayload)
      : this.languageState.saveLanguage(languagePayload);
    const actionLabel: string = this.isEditMode ? 'Language updated' : 'Language added';
    action$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (): void => {
        this.languageState.invalidate();
        this.loadLanguageData();
        this.resetLanguageForm();
        // this.formInvalid.set(true);  //addCategory it when API connect
        this.handleSuccess(actionLabel);
      },
      error: (): void => {
        this.handleError(actionLabel, 'Unable to save Language. Please try again.');
      },
    });
    this.formInvalid.set(true);
  }

  editLanguage(row: Language): void {
    this.isEditMode = true;
    this.selectedLanguageId = row.id;

    this.languageForm.patchValue({
      language_name: row.language_name,
      language_label: row.language_label,
      language_code: String(row.language_code).replace(/\D/g, ''),
      status: row.status,
    });
  }

  deleteLanguage(row: Language): void {
    this.modalService.open({
      icon: this.img.HOLLOW_DELETE,
      title: 'Delete Language?',
      subtitle: `Are you sure you want to delete the "${row.language_name}"?`,
      highlitedsubtitle: 'This action cannot be undone and may affect associated employee records.',
      confirmLabel: 'Confirm Delete',
      iconClass: 'text-red-500 bg-red-50',
      confirmButtonClass: 'bg-red-700 hover:bg-red-600',
      onConfirm: (): void => {
        if (row.id === null) return;
        this.languageState
          .deleteLanguage(row.id)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: (): void => {
              this.languageState.invalidate();
              this.loadLanguageData();
              this.resetLanguageForm();
              this.handleSuccess('Language deleted', 'The Language has been deleted successfully.');
            },
            error: (): void => {
              this.handleError('Delete failed', 'Unable to delete the Language. Please try again.');
            },
          });
      },
    });

    this.resetLanguageForm();
  }

  resetLanguageForm(): void {
    this.isEditMode = false;
    this.selectedLanguageId = null;
    this.languageForm.reset();
  }

  toggleLanguageStatus(row: Language): void {
    const enable = !row.status;
    this.modalService.open({
      title: enable ? 'Enable Language?' : 'Disable Language?',
      subtitle: `Are you sure you want to ${enable ? 'enable' : 'disable'} "${row.language_label}"?`,
      highlitedsubtitle: enable
        ? 'The Language will become available for use.'
        : 'The Language will no longer be available for use.',
      confirmLabel: enable ? 'Enable' : 'Disable',
      confirmButtonClass: enable
        ? 'bg-green-600 hover:bg-green-700'
        : 'bg-red-700 hover:bg-red-600',
      onConfirm: (): void => this.updateLanguageStatus(row, enable),
    });
  }

  private updateLanguageStatus(row: Language, status: boolean): void {
    if (row.id === null) return;

    const updateLanguage: Language = {
      ...structuredClone(row),
      status,
      last_updated_by: 'Admin',
      last_updated_on: new Date().toISOString(),
    };

    this.languageState
      .updateLanguage(updateLanguage)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (): void => {
          this.languageState.invalidate();
          this.loadLanguageData();
          this.handleSuccess(
            status ? 'Language enabled ' : 'Language disabled ',
            status
              ? 'The Language is now available for use.'
              : 'The Language is no longer available for use.',
          );
        },
        error: (): void => {
          this.handleError(
            `Status Update`,
            'Unable to updateLanguageStatus the Language status. Please try again.',
          );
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

  updateFilter(key: keyof Language, label: string, value: string | boolean) {
    this.activeFilters.update((filters) => {
      const others = filters.filter((f) => f.key !== key);
      return value ? [...others, { key, label, value }] : others;
    });
  }

  removeFilter(key: keyof Language) {
    this.activeFilters.update((filters) => filters.filter((f) => f.key !== key));
  }

  setSort(column: keyof Language) {
    this.sortState.update((state) => {
      if (state?.column === column) {
        // toggle direction
        return { column, direction: state.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { column, direction: 'asc' };
    });
  }

  filteredLanguages = computed(() => {
    let data = [...this.languages()];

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
    if (sort && this.tableColum.find((c) => c.key === sort.column)?.sortable) {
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
    this.updateFilter('language_name', 'Language Name', value);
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

  private handleError(action: string, description: string = 'An error occurred.'): void {
    this.toastService.error(`${action!}`, { description });
  }

  private handleSuccess(
    action: string,
    description: string = 'Your changes have been saved.',
  ): void {
    this.toastService.success(`${action} successfully!`, { description });
    this.resetLanguageForm();
  }
}
