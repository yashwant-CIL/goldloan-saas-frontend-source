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

export type ToggleSwitchSize = 'sm' | 'md' | 'lg';
export type ToggleLabelPosition = 'left' | 'right';
export type ToggleIconType = 'none' | 'check' | 'theme' | 'custom';

@Component({
  selector: 'app-toggleswitch',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './toggleswitch.component.html',
  styleUrl: './toggleswitch.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ToggleswitchComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToggleswitchComponent implements ControlValueAccessor {
  // Core State
  @Input() checked: boolean = false;
  @Input() disabled: boolean = false;
  @Input() readonly: boolean = false;
  @Input() loading: boolean = false;

  // Sizing
  @Input() size: ToggleSwitchSize = 'md';

  // Labels
  @Input() label: string = '';
  @Input() labelPosition: ToggleLabelPosition = 'right';
  @Input() showDualLabels: boolean = false;
  @Input() onLabel: string = 'On';
  @Input() offLabel: string = 'Off';
  @Input() ariaLabel: string = '';

  // Icons
  @Input() iconType: ToggleIconType = 'none';
  @Input() customOnIcon: string = '';
  @Input() customOffIcon: string = '';

  // Customization
  @Input() trackOnColor: string = 'bg-gradient-to-r from-indigo-500 to-purple-500';
  @Input() trackOffColor: string = 'bg-gray-300';
  @Input() thumbColor: string = 'bg-white';

  // Before Change Guard
  @Input() useBeforeChangeGuard: boolean = false;

  // Events
  @Output() toggled = new EventEmitter<boolean>();
  @Output() valueChange = new EventEmitter<boolean>();
  @Output() beforeChange = new EventEmitter<{
    currentValue: boolean;
    proposedValue: boolean;
    confirm: () => void;
    cancel: () => void;
  }>();

  // Internal state
  isFocused: boolean = false;

  private cdr = inject(ChangeDetectorRef);

  // ControlValueAccessor methods
  onTouch: () => void = () => {};
  onChange: (value: boolean) => void = () => {};

  writeValue(value: boolean): void {
    this.checked = !!value;
    this.cdr.markForCheck();
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouch = fn;
  }

  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.cdr.markForCheck();
  }

  // Toggle Logic
  toggle(): void {
    if (this.disabled || this.readonly || this.loading) return;

    const proposedValue = !this.checked;

    if (this.useBeforeChangeGuard) {
      this.beforeChange.emit({
        currentValue: this.checked,
        proposedValue,
        confirm: () => this.applyChange(proposedValue),
        cancel: () => {},
      });
    } else {
      this.applyChange(proposedValue);
    }
  }

  private applyChange(newValue: boolean): void {
    this.checked = newValue;
    this.onChange(newValue);
    this.toggled.emit(newValue);
    this.valueChange.emit(newValue);
    this.onTouch();
    this.cdr.markForCheck();
  }

  // Keyboard Handler
  onKeydown(event: KeyboardEvent): void {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      this.toggle();
    }
  }

  onFocus(): void {
    this.isFocused = true;
  }

  onBlur(): void {
    this.isFocused = false;
    this.onTouch();
  }

  // Size helpers for Track
  get trackSizeClass(): string {
    const sizes: Record<ToggleSwitchSize, string> = {
      sm: 'h-5 w-9',
      md: 'h-6 w-11',
      lg: 'h-7 w-14',
    };
    return sizes[this.size];
  }

  // Size helpers for Thumb (slightly smaller than track height for padding)
  get thumbSizeClass(): string {
    const sizes: Record<ToggleSwitchSize, string> = {
      sm: 'h-4 w-4',
      md: 'h-5 w-5',
      lg: 'h-6 w-6',
    };
    return sizes[this.size];
  }

  // Thumb translate position (start with small margin, end at track width minus thumb width)
  get thumbTranslateClass(): string {
    if (!this.checked) return 'translate-x-0.5';
    // Translate = track width - thumb width - margin (0.5 = 2px)
    const translates: Record<ToggleSwitchSize, string> = {
      sm: 'translate-x-[1.125rem]', // 9 (w-9=2.25rem) - 4 (w-4=1rem) - margin = 1.125rem
      md: 'translate-x-[1.375rem]', // 11 (w-11=2.75rem) - 5 (w-5=1.25rem) - margin = 1.375rem
      lg: 'translate-x-[1.875rem]', // 14 (w-14=3.5rem) - 6 (w-6=1.5rem) - margin = 1.875rem
    };
    return translates[this.size];
  }

  // Active (pressed) thumb expansion
  get thumbActiveClass(): string {
    const activeWidths: Record<ToggleSwitchSize, string> = {
      sm: 'active:w-5',
      md: 'active:w-6',
      lg: 'active:w-7',
    };
    return activeWidths[this.size];
  }

  // Label size class
  get labelSizeClass(): string {
    const sizes: Record<ToggleSwitchSize, string> = {
      sm: 'text-xs',
      md: 'text-sm',
      lg: 'text-base',
    };
    return sizes[this.size];
  }

  // Icon size class
  get iconSizeClass(): string {
    const sizes: Record<ToggleSwitchSize, string> = {
      sm: 'w-2.5 h-2.5',
      md: 'w-3 h-3',
      lg: 'w-4 h-4',
    };
    return sizes[this.size];
  }

  // Spinner size class
  get spinnerSizeClass(): string {
    const sizes: Record<ToggleSwitchSize, string> = {
      sm: 'w-3 h-3',
      md: 'w-4 h-4',
      lg: 'w-5 h-5',
    };
    return sizes[this.size];
  }
}
