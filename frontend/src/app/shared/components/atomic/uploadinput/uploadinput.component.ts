import { Component, Input, Optional, Self } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NgControl } from '@angular/forms';

@Component({
  selector: 'app-uploadinput',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col gap-1.5">
      <label
        class="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-center hover:border-indigo-400 hover:bg-indigo-50/40 transition-colors cursor-pointer"
      >
        <input
          type="file"
          class="hidden"
          [accept]="accept"
          [multiple]="multiple"
          [disabled]="disabled"
          (change)="handleFile($event)"
        />
        <span class="text-xs font-semibold text-indigo-700">{{ label }}</span>
        @if (fileName) {
          <span class="mt-1 text-xs font-medium text-emerald-700">Selected: {{ fileName }}</span>
        } @else if (helperText) {
          <span class="mt-1 text-[11px] text-slate-500">{{ helperText }}</span>
        }
      </label>
      @if (sizeError) {
        <span class="text-[11px] font-medium text-rose-600">{{ sizeError }}</span>
      }
    </div>
  `,
})
export class UploadinputComponent implements ControlValueAccessor {
  @Input() label = 'Upload File';
  @Input() helperText = '';
  @Input() accept = '*';
  @Input() multiple = false;
  @Input() maxFiles = 1;
  @Input() maxSize = 5 * 1024 * 1024;

  fileName = '';
  sizeError = '';
  disabled = false;
  private onChange: (val: string | File | null) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(@Optional() @Self() public ngControl: NgControl | null) {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }
  }

  writeValue(val: string | File | null): void {
    if (!val) {
      this.fileName = '';
    } else if (typeof val === 'string') {
      this.fileName = val;
    } else {
      this.fileName = val.name;
    }
  }

  registerOnChange(fn: (val: string | File | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  handleFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = input.files;
    this.sizeError = '';
    if (!files || !files.length) return;
    const file = files[0];
    if (file.size > this.maxSize) {
      this.sizeError = `File exceeds ${(this.maxSize / (1024 * 1024)).toFixed(1)} MB limit`;
      return;
    }
    this.fileName = file.name;
    this.onChange(`uploads/brand/${file.name}`);
    this.onTouched();
  }
}

