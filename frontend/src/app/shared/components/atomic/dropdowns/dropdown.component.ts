import { Component, Input, Optional, Self } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NgControl } from '@angular/forms';

export interface DropdownOption<T = string> {
  label: string;
  value: T;
  description?: string;
  disabled?: boolean;
}

@Component({
  selector: 'app-dropdown',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col gap-1">
      @if (label) {
        <label class="text-xs font-semibold text-slate-700">
          {{ label }}
        </label>
      }
      <select
        [disabled]="disabled"
        [value]="serializedValue"
        (change)="handleSelect($event)"
        (blur)="handleBlur()"
        class="w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 transition-colors focus:outline-none focus:ring-2"
        [ngClass]="
          showError
            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
            : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'
        "
      >
        <option value="">{{ placeholder || 'Select an option' }}</option>
        @for (opt of options; track opt.label) {
          <option
            [value]="stringify(opt.value)"
            [disabled]="opt.disabled"
            [selected]="stringify(opt.value) === serializedValue"
          >
            {{ opt.label }}
          </option>
        }
      </select>
      @if (showError) {
        <span class="text-[11px] font-medium text-rose-600">Please select a valid option</span>
      } @else if (helperText) {
        <span class="text-[11px] text-slate-500">{{ helperText }}</span>
      }
    </div>
  `,
})
export class DropdownComponent implements ControlValueAccessor {
  @Input() label = '';
  @Input() placeholder = 'Select an option';
  @Input() options: DropdownOption<unknown>[] = [];
  @Input() helperText = '';
  @Input() required = false;

  rawValue: unknown = null;
  disabled = false;
  private onChange: (val: unknown) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(@Optional() @Self() public ngControl: NgControl | null) {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }
  }

  get serializedValue(): string {
    return this.stringify(this.rawValue);
  }

  get showError(): boolean {
    const c = this.ngControl?.control;
    return Boolean(c && c.invalid && (c.dirty || c.touched));
  }

  stringify(val: unknown): string {
    if (val === null || val === undefined || val === '') return '';
    return JSON.stringify(val);
  }

  writeValue(val: unknown): void {
    this.rawValue = val;
  }

  registerOnChange(fn: (val: unknown) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  handleSelect(event: Event): void {
    const raw = (event.target as HTMLSelectElement).value;
    if (!raw) {
      this.rawValue = null;
      this.onChange(null);
      return;
    }
    try {
      this.rawValue = JSON.parse(raw);
    } catch {
      this.rawValue = raw;
    }
    this.onChange(this.rawValue);
  }

  handleBlur(): void {
    this.onTouched();
  }
}

