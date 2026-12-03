import {
  Component,
  Input,
  Output,
  EventEmitter,
  forwardRef,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
  FormsModule,
} from '@angular/forms';

export interface RadioOption {
  label: string;
  value: string | number | boolean;
  disabled?: boolean;
  description?: string;
  icon?: string;
}

export type RadioValue = string | number | boolean | null;

@Component({
  selector: 'app-radiobutton',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './radiobutton.component.html',
  styleUrl: './radiobutton.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => RadiobuttonComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RadiobuttonComponent implements ControlValueAccessor {
  @Input() options: RadioOption[] = [];
  @Input() label: string = '';
  @Input() helperText: string = '';
  @Input() name: string = `radio-group-${Math.random().toString(36).substr(2, 9)}`;
  @Input() layout: 'vertical' | 'horizontal' | 'card' = 'vertical';
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() disabled: boolean = false;
  @Input() required: boolean = false;
  @Input() loading: boolean = false;
  @Input() error: string | boolean = '';

  // UI Customization Inputs
  @Input() indicatorColor: string = 'bg-gradient-to-r from-indigo-500 to-purple-500';
  @Input() borderColor: string = 'border-gray-300';
  @Input() selectedBorderColor: string = 'border-indigo-500';
  @Input() hoverBgColor: string = 'hover:bg-indigo-50';
  @Input() cardSelectedBgColor: string = 'bg-gradient-to-br from-indigo-50 to-purple-50';
  @Input() labelClassName: string = '';
  @Input() optionClassName: string = '';

  @Output() valueChange = new EventEmitter<RadioValue>();
  @Output() touched = new EventEmitter<void>();

  value: RadioValue = null;
  onTouch: () => void = () => {};
  onChange: (value: RadioValue) => void = () => {};

  private cdr = inject(ChangeDetectorRef);

  writeValue(value: RadioValue): void {
    this.value = value;
    this.cdr.markForCheck();
  }

  registerOnChange(fn: (value: RadioValue) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouch = fn;
  }

  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.cdr.markForCheck();
  }

  onOptionSelect(optionValue: string | number | boolean): void {
    if (this.disabled) return;
    const option = this.options.find((o) => o.value === optionValue);
    if (option?.disabled) return;

    if (this.value !== optionValue) {
      this.value = optionValue;
      this.onChange(optionValue);
      this.valueChange.emit(optionValue);
      this.onBlur();
    }
  }

  onBlur(): void {
    this.onTouch();
    this.touched.emit();
  }

  isOptionSelected(optionValue: string | number | boolean): boolean {
    return this.value === optionValue;
  }

  trackByValue(index: number, item: RadioOption): string | number | boolean {
    return item.value;
  }

  // Size helpers
  get indicatorSizeClass(): string {
    return { sm: 'w-4 h-4', md: 'w-5 h-5', lg: 'w-6 h-6' }[this.size];
  }

  get dotSizeClass(): string {
    return { sm: 'w-2 h-2', md: 'w-2.5 h-2.5', lg: 'w-3 h-3' }[this.size];
  }

  get labelSizeClass(): string {
    return { sm: 'text-xs', md: 'text-sm', lg: 'text-base' }[this.size];
  }
}
