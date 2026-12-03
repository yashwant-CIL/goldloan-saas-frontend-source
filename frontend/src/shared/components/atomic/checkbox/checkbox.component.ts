import { Component, Input, Output, EventEmitter, forwardRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';

@Component({
  selector: 'app-checkbox',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './checkbox.component.html',
  styleUrl: './checkbox.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CheckboxComponent),
      multi: true,
    },
  ],
})
export class CheckboxComponent implements ControlValueAccessor, OnInit {
  @Input() label: string = '';
  @Input() description: string = '';
  @Input() name: string = '';
  @Input() variant: 'primary' | 'secondary' | 'success' | 'danger' = 'primary';
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() indeterminate: boolean = false;
  @Input() disabled: boolean = false;
  @Input() readOnly: boolean = false;
  @Input() required: boolean = false;
  @Input() error: string | boolean = '';
  @Input() className: string = '';
  @Input() checked: boolean = false; // Added Input to support [checked] binding

  @Output() valueChange = new EventEmitter<boolean>();
  generatedId: string = '';

  onChange: (value: boolean) => void = () => {};
  onTouched: () => void = () => {};

  ngOnInit() {
    this.generatedId = `checkbox-${Math.random().toString(36).substr(2, 9)}`;
  }

  // ControlValueAccessor implementation
  writeValue(value: boolean): void {
    this.checked = !!value;
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  handleChange(event: Event) {
    if (this.disabled || this.readOnly) {
      event.preventDefault();
      return;
    }
    const target = event.target as HTMLInputElement;
    this.checked = target.checked;
    this.onChange(this.checked);
    this.valueChange.emit(this.checked);
  }

  // Helper to get variants styles
  get boxClasses(): string {
    const base =
      'relative flex items-center justify-center border rounded transition-all duration-200 ease-in-out cursor-pointer peer-focus:ring-2 peer-focus:ring-offset-2';

    const sizeStyles = {
      sm: 'w-4 h-4',
      md: 'w-5 h-5',
      lg: 'w-6 h-6',
    }[this.size];

    let colorStyles = 'bg-white border-gray-300';

    if (this.checked || this.indeterminate) {
      switch (this.variant) {
        case 'primary':
          colorStyles = 'bg-blue-600 border-blue-600 text-white peer-focus:ring-blue-500';
          break;
        case 'secondary':
          colorStyles = 'bg-gray-600 border-gray-600 text-white peer-focus:ring-gray-500';
          break;
        case 'success':
          colorStyles = 'bg-green-600 border-green-600 text-white peer-focus:ring-green-500';
          break;
        case 'danger':
          colorStyles = 'bg-red-600 border-red-600 text-white peer-focus:ring-red-500';
          break;
      }
    } else if (this.error) {
      colorStyles = 'bg-red-50 border-red-500 peer-focus:ring-red-500';
    }

    return `${base} ${sizeStyles} ${colorStyles}`;
  }
}
