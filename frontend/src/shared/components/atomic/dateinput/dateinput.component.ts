import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  forwardRef,
  HostListener,
  Input,
  OnInit,
  Output,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';

interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  isDisabled: boolean;
}

@Component({
  selector: 'app-dateinput',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dateinput.component.html',
  styleUrl: './dateinput.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DateinputComponent),
      multi: true,
    },
  ],
})
export class DateinputComponent implements ControlValueAccessor, OnInit {
  @Input() label: string = '';
  @Input() placeholder: string = 'DD/MM/YYYY';
  @Input() helperText: string = '';
  @Input() error: string = '';
  @Input() required: boolean = false;
  @Input() minDate?: Date;
  @Input() maxDate?: Date;
  @Input() disabledDates: Date[] = [];
  @Input() isDateDisabled?: (date: Date) => boolean;
  @Input() mode: 'single' | 'range' = 'single';
  @Input() showQuickSelect: boolean = false;

  @Output() dateChange = new EventEmitter<Date | { start: Date | null; end: Date | null } | null>();

  value: Date | { start: Date | null; end: Date | null } | null = null;
  inputValue: string = '';
  isOpen: boolean = false;
  currentViewDate: Date = new Date();
  position: 'top' | 'bottom' = 'bottom';

  // Range State
  rangeStart: Date | null = null;
  rangeEnd: Date | null = null;
  hoverDate: Date | null = null;

  currentView: 'day' | 'month' | 'year' = 'day';
  months: string[] = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  years: number[] = [];

  weekDays: string[] = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  daysInMonth: CalendarDay[] = [];
  inputId = `date-input-${Math.random().toString(36).substr(2, 9)}`;

  onChange: (value: Date | { start: Date | null; end: Date | null } | null) => void = () => {};
  onTouched: () => void = () => {};
  isDisabled: boolean = false;

  private elementRef = inject(ElementRef);

  ngOnInit(): void {
    this.generateCalendar();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen = false;
      this.currentView = 'day'; // Reset view on close
    }
  }

  toggleCalendar(): void {
    if (this.isDisabled) return;
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      this.calculatePosition();
      if (this.value && this.mode === 'single' && this.value instanceof Date) {
        this.currentViewDate = new Date(this.value);
      } else if (
        this.value &&
        this.mode === 'range' &&
        this.value !== null &&
        'start' in this.value &&
        this.value.start
      ) {
        this.currentViewDate = new Date(this.value.start);
      } else {
        this.currentViewDate = new Date();
      }
      this.currentView = 'day';
      this.generateCalendar();
    }
  }

  calculatePosition(): void {
    const rect = this.elementRef.nativeElement.getBoundingClientRect();
    const popoverHeight = 300; // Approximate max height of popover
    const spaceBelow = window.innerHeight - rect.bottom;

    if (spaceBelow < popoverHeight) {
      this.position = 'top';
    } else {
      this.position = 'bottom';
    }
  }

  setCurrentView(view: 'day' | 'month' | 'year'): void {
    this.currentView = view;
    if (view === 'year') {
      this.generateYears();
    }
  }

  selectMonth(monthIndex: number): void {
    this.currentViewDate = new Date(this.currentViewDate.getFullYear(), monthIndex, 1);
    this.currentView = 'day';
    this.generateCalendar();
  }

  selectYear(year: number): void {
    this.currentViewDate = new Date(year, this.currentViewDate.getMonth(), 1);
    this.currentView = 'month';
  }

  generateYears(): void {
    const currentYear = this.currentViewDate.getFullYear();
    this.years = [];
    const startYear = currentYear - 10;
    for (let i = 0; i < 20; i++) {
      this.years.push(startYear + i);
    }
  }

  navigate(delta: number): void {
    if (this.currentView === 'day') {
      this.changeMonth(delta);
    } else if (this.currentView === 'month') {
      this.changeYear(delta);
    } else if (this.currentView === 'year') {
      this.currentViewDate = new Date(
        this.currentViewDate.getFullYear() + delta * 20,
        this.currentViewDate.getMonth(),
        1,
      );
      this.generateYears();
    }
  }

  writeValue(obj: Date | { start: Date | null; end: Date | null } | null): void {
    if (obj) {
      if (this.mode === 'single' && obj instanceof Date) {
        this.value = new Date(obj);
        this.inputValue = this.formatDate(this.value);
        this.currentViewDate = new Date(this.value);
      } else if (this.mode === 'range' && typeof obj === 'object' && 'start' in obj) {
        // Range Mode Init
        if (obj.start && obj.end) {
          this.value = obj;
          this.rangeStart = new Date(obj.start);
          this.rangeEnd = new Date(obj.end);
          this.inputValue = `${this.formatDate(this.rangeStart)} - ${this.formatDate(this.rangeEnd)}`;
          this.currentViewDate = new Date(this.rangeStart);
        }
      }
    } else {
      this.value = null;
      this.inputValue = '';
      this.rangeStart = null;
      this.rangeEnd = null;
    }
    this.generateCalendar();
  }

  registerOnChange(
    fn: (value: Date | { start: Date | null; end: Date | null } | null) => void,
  ): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled = isDisabled;
  }

  onInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    let value = input.value;

    // Masking logic: insert slashes
    if (value.length === 2 || value.length === 5) {
      if ((event as InputEvent).inputType !== 'deleteContentBackward') {
        value += '/';
      }
    }

    this.inputValue = value;

    if (value.length === 10 && this.mode === 'single') {
      const parts = value.split('/');
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const year = parseInt(parts[2], 10);

      const date = new Date(year, month, day);

      if (date.getFullYear() === year && date.getMonth() === month && date.getDate() === day) {
        if (!this.checkIsDateDisabled(date)) {
          this.selectDate(date, false);
        } else {
          // Handle disabled date input if needed (e.g. set invalid)
          this.value = null;
          this.onChange(null); // Invalid or disabled
        }
      } else {
        this.value = null;
        this.onChange(null); // Invalid date
      }
    } else if (value === '' && this.mode === 'single') {
      this.selectDate(null, false);
    }
  }

  selectDate(date: Date | null, updateInput: boolean = true): void {
    if (date && this.checkIsDateDisabled(date)) return;

    if (this.mode === 'single') {
      this.value = date;
      if (updateInput && date) {
        this.inputValue = this.formatDate(date);
      } else if (!date) {
        this.inputValue = '';
      }
      this.onChange(this.value);
      this.dateChange.emit(this.value);
      this.isOpen = false;
    } else {
      // Range Mode Logic
      if (!date) return;

      if (!this.rangeStart || (this.rangeStart && this.rangeEnd)) {
        // Start new range
        this.rangeStart = date;
        this.rangeEnd = null;
        this.inputValue = this.formatDate(date) + ' - ';
      } else if (this.rangeStart && !this.rangeEnd) {
        // Complete range
        if (date < this.rangeStart) {
          this.rangeEnd = this.rangeStart;
          this.rangeStart = date;
        } else {
          this.rangeEnd = date;
        }
        this.value = { start: this.rangeStart, end: this.rangeEnd };
        this.inputValue = `${this.formatDate(this.rangeStart!)} - ${this.formatDate(this.rangeEnd!)}`;
        this.onChange(this.value);
        this.dateChange.emit(this.value);
        this.isOpen = false;
      }
    }

    this.generateCalendar();
  }

  isDateInRange(date: Date): boolean {
    if (this.mode !== 'range') return false;

    // Range check
    if (this.rangeStart && this.rangeEnd) {
      return date > this.rangeStart && date < this.rangeEnd;
    }

    // Hover check (optional, requires handling mouseover on days)
    return false;
  }

  isRangeStart(date: Date): boolean {
    if (this.mode !== 'range' || !this.rangeStart) return false;
    return this.isSameDate(date, this.rangeStart);
  }

  isRangeEnd(date: Date): boolean {
    if (this.mode !== 'range' || !this.rangeEnd) return false;
    return this.isSameDate(date, this.rangeEnd);
  }

  changeMonth(delta: number): void {
    this.currentViewDate = new Date(
      this.currentViewDate.getFullYear(),
      this.currentViewDate.getMonth() + delta,
      1,
    );
    this.generateCalendar();
  }

  changeYear(delta: number): void {
    this.currentViewDate = new Date(
      this.currentViewDate.getFullYear() + delta,
      this.currentViewDate.getMonth(),
      1,
    );
    this.generateCalendar();
  }

  checkIsDateDisabled(date: Date): boolean {
    if (this.minDate && date < this.minDate) return true;
    if (this.maxDate && date > this.maxDate) return true;
    if (this.disabledDates.some((d) => d.toDateString() === date.toDateString())) return true;
    if (this.isDateDisabled && this.isDateDisabled(date)) return true;
    return false;
  }

  formatDate(date: Date): string {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  generateCalendar(): void {
    const year = this.currentViewDate.getFullYear();
    const month = this.currentViewDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const days: CalendarDay[] = [];

    // Previous month days
    const startDayOfWeek = firstDay.getDay(); // 0 (Sunday) to 6 (Saturday)
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const date = new Date(year, month, -i);
      days.push({
        date,
        isCurrentMonth: false,
        isToday: this.isSameDate(date, new Date()),
        isSelected:
          this.mode === 'single' && this.value instanceof Date
            ? this.isSameDate(date, this.value)
            : false,
        isDisabled: this.checkIsDateDisabled(date),
      });
    }

    // Current month days
    for (let i = 1; i <= lastDay.getDate(); i++) {
      const date = new Date(year, month, i);
      days.push({
        date,
        isCurrentMonth: true,
        isToday: this.isSameDate(date, new Date()),
        isSelected:
          this.value && this.value instanceof Date ? this.isSameDate(date, this.value) : false,
        isDisabled: this.checkIsDateDisabled(date),
      });
    }

    this.daysInMonth = days;
  }

  isSameDate(d1: unknown, d2: unknown): boolean {
    if (!d1 || !d2 || !(d1 instanceof Date) || !(d2 instanceof Date)) return false;
    return (
      d1.getDate() === d2.getDate() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getFullYear() === d2.getFullYear()
    );
  }

  isValidDate(): boolean {
    // If empty and not required (assuming not required for now), it's valid.
    // If inputValue is populated but value is null, it means invalid date was entered.
    if (this.inputValue && !this.value) {
      return false;
    }
    return true;
  }

  // Quick Filter Logic
  selectQuickFilter(
    range: 'today' | 'yesterday' | 'last7' | 'last30' | 'thisMonth' | 'lastMonth',
  ): void {
    const today = new Date();
    let start: Date;
    let end: Date = today;

    switch (range) {
      case 'today':
        start = today;
        end = today;
        break;
      case 'yesterday':
        start = new Date(today);
        start.setDate(today.getDate() - 1);
        end = new Date(start);
        break;
      case 'last7':
        start = new Date(today);
        start.setDate(today.getDate() - 6);
        break;
      case 'last30':
        start = new Date(today);
        start.setDate(today.getDate() - 29);
        break;
      case 'thisMonth':
        start = new Date(today.getFullYear(), today.getMonth(), 1);
        end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        break;
      case 'lastMonth':
        start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        end = new Date(today.getFullYear(), today.getMonth(), 0);
        break;
      default:
        return;
    }

    this.rangeStart = start;
    this.rangeEnd = end;
    this.value = { start, end };
    this.inputValue = `${this.formatDate(start)} - ${this.formatDate(end)}`;
    this.currentViewDate = new Date(start); // Jump to start date
    this.onChange(this.value);
    this.dateChange.emit(this.value);
    this.isOpen = false;
    this.generateCalendar();
  }

  clearSelection(): void {
    this.value = null;
    this.rangeStart = null;
    this.rangeEnd = null;
    this.inputValue = '';
    this.onChange(null);
    this.dateChange.emit(null);
    this.generateCalendar();
  }

  jumpToToday(): void {
    const today = new Date();
    this.currentViewDate = today;
    this.currentView = 'day';
    if (this.mode === 'single') {
      this.selectDate(today);
    } else {
      // Just navigate, don't select in range mode unless specific requirement
      this.generateCalendar();
    }
  }
}
