import { Component, EventEmitter, Input, Optional, Output, Self } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NgControl } from '@angular/forms';

@Component({
  selector: 'app-toggleswitch',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="inline-flex items-center gap-2.5">
      <button
        type="button"
        role="switch"
        [attr.aria-checked]="checked"
        [disabled]="disabled"
        (click)="toggle()"
        class="relative inline-flex shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
        [ngClass]="{
          'h-5 w-9': size === 'sm',
          'h-6 w-11': size !== 'sm',
          'bg-indigo-600': checked,
          'bg-slate-300': !checked,
          'opacity-50 cursor-not-allowed': disabled
        }"
      >
        <span
          class="pointer-events-none inline-block transform rounded-full bg-white shadow-sm transition duration-200"
          [ngClass]="{
            'h-4 w-4': size === 'sm',
            'h-5 w-5': size !== 'sm',
            'translate-x-4': checked && size === 'sm',
            'translate-x-5': checked && size !== 'sm',
            'translate-x-0': !checked
          }"
        ></span>
      </button>
      @if (label) {
        <span class="text-xs font-medium text-slate-700 cursor-pointer" (click)="toggle()">
          {{ label }}
        </span>
      }
    </div>
  `,
})
export class ToggleswitchComponent implements ControlValueAccessor {
  @Input() label = '';
  @Input() size: 'sm' | 'md' = 'md';
  @Output() change = new EventEmitter<boolean>();

  checked = false;
  disabled = false;
  private onChange: (val: boolean) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(@Optional() @Self() public ngControl: NgControl | null) {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }
  }

  writeValue(val: boolean): void {
    this.checked = Boolean(val);
  }

  registerOnChange(fn: (val: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  toggle(): void {
    if (this.disabled) return;
    this.checked = !this.checked;
    this.onChange(this.checked);
    this.onTouched();
    this.change.emit(this.checked);
  }
}

