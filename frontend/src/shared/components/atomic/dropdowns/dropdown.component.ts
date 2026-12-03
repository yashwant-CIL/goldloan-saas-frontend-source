import {
  Component,
  Input,
  Output,
  EventEmitter,
  forwardRef,
  ElementRef,
  HostListener,
  OnInit,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';
import { IconComponent } from '../icon/icon.component';

export interface DropdownOption<T = unknown> {
  label: string;
  value: T;
  icon?: string;
  disabled?: boolean;
}

@Component({
  selector: 'app-dropdown',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent],
  templateUrl: './dropdown.component.html',
  styleUrl: './dropdown.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DropdownComponent),
      multi: true,
    },
  ],
})
export class DropdownComponent<T = unknown> implements ControlValueAccessor, OnInit {
  protected readonly Array = Array; // Expose Array to template
  @Input() label: string = '';
  @Input() options: DropdownOption<T>[] = [];
  @Input() placeholder: string = 'Select an option';
  @Input() helperText: string = '';
  @Input() error: string | boolean = '';
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() className: string = '';
  @Input() leftIcon: string = '';
  @Input() leftIconColor?: string;
  @Input() isLoading: boolean = false;
  @Input() disabled: boolean = false;
  @Input() required: boolean = false;
  @Input() isSearchable: boolean = false;
  @Input() isClearable: boolean = false;
  @Input() isMulti: boolean = false;
  @Input() maxHeight: string = 'max-h-60';
  @Input() placement: 'top' | 'bottom' | 'auto' = 'bottom';

  @Input() allowCustomValue: boolean = false;

  @Output() selectionChange = new EventEmitter<DropdownOption<T> | DropdownOption<T>[] | null>();
  @Output() valueChange = new EventEmitter<T | T[] | null>();

  value: T | T[] | null = null; // Single value or array of values
  isOpen: boolean = false;
  searchTerm: string = '';
  generatedId: string = '';

  onChange: (value: T | T[] | null) => void = () => {};
  onTouched: () => void = () => {};

  private elementRef = inject(ElementRef);

  ngOnInit() {
    this.generatedId = `dropdown-${Math.random().toString(36).substr(2, 9)}`;
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.closeDropdown();
    }
  }

  // ControlValueAccessor implementation
  writeValue(value: T | T[] | null): void {
    this.value = value;
  }

  registerOnChange(fn: (value: T | T[] | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  toggleDropdown() {
    if (this.disabled || this.isLoading) return;
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      // Focus search if searchable?
    } else {
      this.onTouched();
    }
  }

  closeDropdown() {
    if (this.isOpen) {
      this.isOpen = false;
      this.onTouched();
      this.searchTerm = ''; // Clear search on close
    }
  }

  selectOption(option: DropdownOption<T>, event?: Event) {
    if (event) {
      event.stopPropagation();
    }
    if (option.disabled) return;

    if (this.isMulti) {
      // Multi-select logic
      const currentValues = Array.isArray(this.value) ? (this.value as T[]) : [];
      const index = currentValues.indexOf(option.value);

      let newValues: T[];
      if (index > -1) {
        newValues = [...currentValues];
        newValues.splice(index, 1);
      } else {
        newValues = [...currentValues, option.value];
      }

      this.value = newValues;
      this.onChange(this.value);

      // Map values back to options for emission
      const selectedOptions = this.options.filter((o) => newValues.includes(o.value));
      this.selectionChange.emit(selectedOptions);

      this.valueChange.emit(this.value);
      // Keep open for multi-select convenience
    } else {
      // Single-select logic
      this.value = option.value;
      this.onChange(this.value);
      this.selectionChange.emit(option);
      this.valueChange.emit(this.value);
      this.closeDropdown();
    }
  }

  isSelected(option: DropdownOption<T>): boolean {
    if (this.isMulti) {
      return Array.isArray(this.value) && (this.value as T[]).includes(option.value);
    }
    return this.value === option.value;
  }

  get filteredOptions(): DropdownOption<T>[] {
    if (!this.searchTerm) return this.options;
    return this.options.filter((opt) =>
      opt.label.toLowerCase().includes(this.searchTerm.toLowerCase()),
    );
  }

  get displayLabel(): string {
    if (this.isMulti) {
      if (!this.value || !Array.isArray(this.value) || (this.value as T[]).length === 0)
        return this.placeholder;
      const count = (this.value as T[]).length;
      return `${count} selected`; // Logic can be improved to show labels
    } else {
      const selected = this.options.find((opt) => opt.value === this.value);
      if (selected) {
        return selected.label;
      }
      // If allowCustomValue is true and value is set but not in options, display the value itself
      if (this.allowCustomValue && this.value) {
        return String(this.value);
      }
      return this.placeholder;
    }
  }

  get selectedOptionsLabels(): string[] {
    if (!this.isMulti || !Array.isArray(this.value)) return [];
    return (this.value as T[])
      .map((v) => this.options.find((o) => o.value === v)?.label)
      .filter((l) => !!l) as string[];
  }

  clearSelection(event: Event) {
    event.stopPropagation();
    this.value = this.isMulti ? [] : null;
    this.onChange(this.value);
    this.selectionChange.emit(this.isMulti ? [] : null);
    this.valueChange.emit(this.value);
  }

  addNewOption(event?: Event) {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }

    if (!this.searchTerm) return;

    // Create new option from search term
    // Assuming value type T can be string for custom values
    const newValue = this.searchTerm as unknown as T;

    // Check if it already exists to avoid duplicates
    const existingOption = this.options.find(
      (opt) => opt.label.toLowerCase() === this.searchTerm.toLowerCase(),
    );

    if (existingOption) {
      this.selectOption(existingOption);
      return;
    }

    const newOption: DropdownOption<T> = {
      label: this.searchTerm,
      value: newValue,
    };

    // We don't add to options array permanently, just set the value
    this.selectOption(newOption);
  }

  get showAddOption(): boolean {
    if (!this.allowCustomValue || !this.searchTerm) return false;

    // Check if exact match exists
    const exactMatch = this.options.some(
      (opt) => opt.label.toLowerCase() === this.searchTerm.toLowerCase(),
    );

    return !exactMatch;
  }

  get errorMessage(): string {
    return typeof this.error === 'string' ? this.error : '';
  }
}
