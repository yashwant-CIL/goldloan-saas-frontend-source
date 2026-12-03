import { Component, Input, Optional, Self } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NgControl } from '@angular/forms';

@Component({
  selector: 'app-dateinput',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col gap-1">
      @if (label) {
        <label class="text-xs font-semibold text-slate-700">{{ label }}</label>
      }
      <input
        type="date"
        [value]="value"
        [placeholder]="placeholder"
        [disabled]="disabled"
        (input)="handleInput($event)"
        (blur)="handleBlur()"
        class="w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 transition-colors focus:outline-none focus:ring-2"
        [ngClass]="
          showError
            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
            : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'
        "
      />
      @if (showError) {
        <span class="text-[11px] font-medium text-rose-600">Please enter a valid date</span>
      } @else if (helperText) {
        <span class="text-[11px] text-slate-500">{{ helperText }}</span>
      }
    </div>
  `,
})
export class DateinputComponent implements ControlValueAccessor {
  @Input() label = '';
  @Input() placeholder = 'YYYY-MM-DD';
  @Input() helperText = '';
  @Input() required = false;

  value = '';
  disabled = false;
  private onChange: (val: string | null) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(@Optional() @Self() public ngControl: NgControl | null) {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }
  }

  get showError(): boolean {
    const c = this.ngControl?.control;
    return Boolean(c && c.invalid && (c.dirty || c.touched));
  }

  writeValue(val: string | null): void {
    if (!val) {
      this.value = '';
      return;
    }
    this.value = String(val).slice(0, 10);
  }

  registerOnChange(fn: (val: string | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  handleInput(event: Event): void {
    const next = (event.target as HTMLInputElement).value;
    this.value = next;
    this.onChange(next || null);
  }

  handleBlur(): void {
    this.onTouched();
  }
}

