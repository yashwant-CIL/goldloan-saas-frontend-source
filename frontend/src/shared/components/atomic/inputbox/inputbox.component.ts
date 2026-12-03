import { Component, Input, Output, EventEmitter, forwardRef, OnInit } from '@angular/core';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  ValidatorFn,
  ValidationErrors,
  AbstractControl,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-inputbox',
  imports: [CommonModule, IconComponent],
  templateUrl: './inputbox.component.html',
  styleUrl: './inputbox.component.scss',
  exportAs: 'appInputbox',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputboxComponent),
      multi: true,
    },
  ],
})
export class InputboxComponent implements ControlValueAccessor, OnInit {
  @Input() label: string = '';
  @Input() type: string = 'text';
  @Input() placeholder: string = '';
  @Input() id: string = '';
  @Input() helperText: string = '';
  @Input() error: string | boolean = false;
  @Input() success: boolean = false;
  @Input() disabled: boolean = false;
  @Input() readOnly: boolean = false;
  @Input() required: boolean = false;
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() leftIcon: string = '';
  @Input() leftIconColor?: string;
  @Input() rightIcon: string = '';
  @Input() rightIconColor?: string;
  @Input() loading: boolean = false;
  @Input() labelClassName: string = '';
  @Input() containerClassName: string = '';
  @Input() validators: ValidatorFn[] = [];

  @Output() rightIconClick = new EventEmitter<void>();
  @Output() valueChange = new EventEmitter<string>();

  value: string = '';
  generatedId: string = '';
  isPasswordVisible: boolean = false;

  touched: boolean = false;
  dirty: boolean = false;
  internalErrors: ValidationErrors | null = null;

  onChange: (value: string) => void = () => {};
  onTouched: () => void = () => {};

  ngOnInit() {
    this.generatedId = this.id || `input-${Math.random().toString(36).substr(2, 9)}`;
  }

  // ControlValueAccessor methods
  writeValue(value: string): void {
    this.value = value || '';
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  // Form-like features
  get valid(): boolean {
    return !this.internalErrors;
  }

  get invalid(): boolean {
    return !!this.internalErrors;
  }

  get pristine(): boolean {
    return !this.dirty;
  }

  get untouched(): boolean {
    return !this.touched;
  }

  get errors(): ValidationErrors | null {
    return this.internalErrors;
  }

  validate(): void {
    if (!this.validators.length) {
      this.internalErrors = null;
      return;
    }

    // Create a mock control to pass to validators
    const control = { value: this.value } as AbstractControl;
    let errors: ValidationErrors | null = null;

    for (const validator of this.validators) {
      const error = validator(control);
      if (error) {
        errors = { ...(errors || {}), ...error };
      }
    }

    this.internalErrors = errors;
  }

  markAsTouched(): void {
    this.touched = true;
  }

  markAsDirty(): void {
    this.dirty = true;
  }

  reset(): void {
    this.value = '';
    this.touched = false;
    this.dirty = false;
    this.internalErrors = null;
    this.onChange(this.value);
    this.valueChange.emit(this.value);
  }

  disable(): void {
    this.disabled = true;
  }

  enable(): void {
    this.disabled = false;
  }

  patchValue(value: string): void {
    this.value = value;
    this.onChange(value);
    this.validate();
  }

  setErrors(errors: ValidationErrors | null): void {
    this.internalErrors = errors;
  }

  // Event handlers
  onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.value = target.value;
    this.onChange(this.value);
    this.markAsDirty();
    this.validate();
    this.valueChange.emit(this.value);
  }

  onBlur(): void {
    this.onTouched();
    this.markAsTouched();
    this.validate();
  }

  handleRightIconClick(): void {
    if (this.loading) return;
    this.rightIconClick.emit();
  }

  get inputType(): string {
    if (this.type === 'password' && this.isPasswordVisible) {
      return 'text';
    }
    return this.type;
  }

  togglePasswordVisibility(): void {
    this.isPasswordVisible = !this.isPasswordVisible;
  }

  get isLeftIconImage(): boolean {
    return this.leftIcon.includes('/') || this.leftIcon.includes('.');
  }

  get isRightIconImage(): boolean {
    return this.rightIcon.includes('/') || this.rightIcon.includes('.');
  }

  get errorMessage(): string {
    if (typeof this.error === 'string' && this.error) {
      return this.error;
    }

    // Return first internal error message if available
    if (this.internalErrors) {
      const firstKey = Object.keys(this.internalErrors)[0];
      // Basic default messages - can be expanded
      if (firstKey === 'required') return 'This field is required';
      if (firstKey === 'email') return 'Invalid email address';
      if (firstKey === 'minlength')
        return `Minimum length is ${this.internalErrors['minlength'].requiredLength}`;
      if (firstKey === 'maxlength')
        return `Maximum length is ${this.internalErrors['maxlength'].requiredLength}`;

      // Fallback for custom errors
      return 'Invalid value';
    }

    return '';
  }
}
