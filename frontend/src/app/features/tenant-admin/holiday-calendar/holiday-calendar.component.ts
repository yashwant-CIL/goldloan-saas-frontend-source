import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/api/api.config';
import { getAppEnv } from '../../../core/config/app-env';
import { ToastService } from '../../../shared/services/toast.service';

interface HolidayItem {
  date: string;
  name: string;
  holidayType: string;
}

interface WorkingHours {
  start: string;
  end: string;
  saturdayStart: string;
  saturdayEnd: string;
}

interface HolidayCalendar {
  id: string;
  code: string;
  name: string;
  type: 'Corporate' | 'State' | 'Branch' | 'RBI Bank Holiday';
  scope: string;
  year: number;
  totalHolidays: number;
  workingDays: number;
  weekends: string[];
  holidays: HolidayItem[];
  branchIds: string[];
  workingHours: WorkingHours;
  status: 'active' | 'inactive';
}

@Component({
  selector: 'app-holiday-calendar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="p-6 space-y-6 bg-gray-50 min-h-screen font-sans max-w-7xl mx-auto">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            (click)="goBack()"
            class="text-xs font-semibold text-gray-600 hover:text-gray-900 mb-2 inline-flex items-center gap-1 cursor-pointer"
          >
            ← Back to Admin Console
          </button>
          <h1 class="text-2xl font-bold text-gray-900">Holiday Calendar &amp; Working Hours</h1>
          <p class="text-sm text-gray-600">
            Define corporate/state holiday calendars, working hours, weekend rules, and attach them to branches
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            (click)="loadAll()"
            class="px-3.5 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 cursor-pointer"
          >
            Refresh
          </button>
          <button
            type="button"
            (click)="openCreateModal()"
            class="px-4 py-2 rounded-lg bg-slate-900 hover:bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
          >
            + Create Calendar
          </button>
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="bg-white border border-gray-200 rounded-xl p-4">
          <p class="text-xs text-gray-500">Total Calendars</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ calendars().length }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-4">
          <p class="text-xs text-gray-500">Active Calendars</p>
          <p class="text-2xl font-bold text-emerald-700 mt-1">{{ activeCount() }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-4">
          <p class="text-xs text-gray-500">Branches Loaded</p>
          <p class="text-2xl font-bold text-indigo-700 mt-1">{{ branches().length }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-4">
          <p class="text-xs text-gray-500">Total Configured Holidays</p>
          <p class="text-2xl font-bold text-amber-700 mt-1">{{ totalHolidayEntries() }}</p>
        </div>
      </div>

      <!-- Calendars Grid -->
      @if (loading()) {
        <div class="bg-white border border-gray-200 rounded-xl p-10 text-center text-sm text-gray-500">
          Loading calendars from PostgreSQL...
        </div>
      } @else {
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          @for (cal of calendars(); track cal.code) {
            <div class="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <span class="text-[11px] font-mono text-gray-400">{{ cal.code }} • {{ cal.year }}</span>
                  <h3 class="font-bold text-gray-900 text-lg">{{ cal.name }}</h3>
                  <p class="text-xs text-gray-500">{{ cal.type }} • Scope: {{ cal.scope }}</p>
                </div>
                <span
                  class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                  [ngClass]="cal.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'"
                >
                  {{ cal.status | uppercase }}
                </span>
              </div>

              <div class="grid grid-cols-3 gap-3 text-xs bg-gray-50 rounded-lg p-3">
                <div>
                  <p class="text-gray-500">Holidays</p>
                  <p class="font-bold text-gray-900">{{ cal.holidays.length || cal.totalHolidays }} days</p>
                </div>
                <div>
                  <p class="text-gray-500">Working Days</p>
                  <p class="font-bold text-gray-900">{{ cal.workingDays }} days</p>
                </div>
                <div>
                  <p class="text-gray-500">Attached Branches</p>
                  <p class="font-bold text-indigo-700">
                    {{ cal.branchIds.length === 0 ? 'All Branches' : cal.branchIds.length + ' Branch(es)' }}
                  </p>
                </div>
              </div>

              <div class="text-xs space-y-1 text-gray-600">
                <p>
                  <span class="font-semibold text-gray-800">Working Hours:</span>
                  Mon–Fri {{ cal.workingHours.start }}–{{ cal.workingHours.end }} • Sat {{ cal.workingHours.saturdayStart }}–{{ cal.workingHours.saturdayEnd }}
                </p>
                <p>
                  <span class="font-semibold text-gray-800">Weekends:</span>
                  {{ cal.weekends.join(', ') || 'None' }}
                </p>
              </div>

              @if (cal.holidays.length > 0) {
                <div class="border-t border-gray-100 pt-2.5 max-h-36 overflow-y-auto space-y-1 text-xs">
                  @for (h of cal.holidays; track $index) {
                    <div class="flex items-center justify-between py-0.5">
                      <span class="font-mono text-gray-500">{{ h.date }}</span>
                      <span class="font-medium text-gray-800 flex-1 px-2 truncate">{{ h.name }}</span>
                      <span class="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-semibold">{{ h.holidayType }}</span>
                    </div>
                  }
                </div>
              }

              <div class="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-gray-100 text-xs">
                <button
                  type="button"
                  (click)="openEditModal(cal)"
                  class="px-3 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 font-semibold text-gray-800 cursor-pointer"
                >
                  Edit &amp; Holidays
                </button>
                <button
                  type="button"
                  (click)="toggleStatus(cal)"
                  class="px-3 py-1.5 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 font-semibold text-amber-800 cursor-pointer"
                >
                  {{ cal.status === 'active' ? 'Disable' : 'Enable' }}
                </button>
                <button
                  type="button"
                  (click)="deleteCalendar(cal)"
                  class="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 font-semibold text-rose-700 cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          } @empty {
            <div class="md:col-span-2 bg-white border border-dashed border-gray-300 rounded-xl p-10 text-center space-y-3">
              <p class="text-sm text-gray-600">No holiday calendars persisted in database yet.</p>
              <button
                type="button"
                (click)="openCreateModal()"
                class="px-4 py-2 rounded-lg bg-slate-900 hover:bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
              >
                + Create First Holiday Calendar
              </button>
            </div>
          }
        </div>
      }

      <!-- Create / Edit Calendar Modal -->
      @if (showModal()) {
        <div class="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div class="bg-white rounded-2xl max-w-3xl w-full p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <div class="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 class="font-bold text-lg text-gray-900">
                {{ isEditing() ? 'Edit Holiday Calendar' : 'Create Holiday Calendar' }}
              </h3>
              <button type="button" (click)="showModal.set(false)" class="text-gray-400 hover:text-gray-700 cursor-pointer">✕</button>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label class="font-semibold text-gray-700 block mb-1">Calendar Code *</label>
                <input
                  type="text"
                  [(ngModel)]="form.code"
                  [disabled]="isEditing()"
                  placeholder="CAL-2026-HQ"
                  class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono disabled:bg-gray-100"
                />
              </div>
              <div class="sm:col-span-2">
                <label class="font-semibold text-gray-700 block mb-1">Calendar Name *</label>
                <input type="text" [(ngModel)]="form.name" placeholder="India RBI &amp; Corporate Calendar 2026" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
              </div>
              <div>
                <label class="font-semibold text-gray-700 block mb-1">Type</label>
                <select [(ngModel)]="form.type" class="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white">
                  <option value="Corporate">Corporate</option>
                  <option value="State">State</option>
                  <option value="Branch">Branch</option>
                  <option value="RBI Bank Holiday">RBI Bank Holiday</option>
                </select>
              </div>
              <div>
                <label class="font-semibold text-gray-700 block mb-1">Scope / State</label>
                <input type="text" [(ngModel)]="form.scope" placeholder="All India / Maharashtra" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
              </div>
              <div>
                <label class="font-semibold text-gray-700 block mb-1">Calendar Year</label>
                <input type="number" [(ngModel)]="form.year" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
              </div>
            </div>

            <!-- Working Hours -->
            <div class="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-3 text-xs">
              <h4 class="font-bold text-gray-900">Working Hours &amp; Weekend Rules</h4>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label class="font-semibold text-gray-600 block mb-1">Mon–Fri Open</label>
                  <input type="time" [(ngModel)]="form.workingHours.start" class="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white" />
                </div>
                <div>
                  <label class="font-semibold text-gray-600 block mb-1">Mon–Fri Close</label>
                  <input type="time" [(ngModel)]="form.workingHours.end" class="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white" />
                </div>
                <div>
                  <label class="font-semibold text-gray-600 block mb-1">Saturday Open</label>
                  <input type="time" [(ngModel)]="form.workingHours.saturdayStart" class="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white" />
                </div>
                <div>
                  <label class="font-semibold text-gray-600 block mb-1">Saturday Close</label>
                  <input type="time" [(ngModel)]="form.workingHours.saturdayEnd" class="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white" />
                </div>
              </div>
              <div class="flex flex-wrap gap-4 pt-1">
                @for (w of weekendOptions; track w) {
                  <label class="inline-flex items-center gap-1.5 cursor-pointer font-medium text-gray-700">
                    <input type="checkbox" [checked]="form.weekends.includes(w)" (change)="toggleWeekend(w)" class="rounded border-gray-300" />
                    {{ w }}
                  </label>
                }
              </div>
            </div>

            <!-- Attach to Branches -->
            <div class="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-2 text-xs">
              <div class="flex items-center justify-between">
                <h4 class="font-bold text-gray-900">Attach to Branches</h4>
                <span class="text-gray-500">Leave unchecked to apply organization-wide</span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 max-h-28 overflow-y-auto">
                @for (b of branches(); track b['id']) {
                  <label class="inline-flex items-center gap-2 p-2 rounded-lg bg-white border border-gray-200 cursor-pointer">
                    <input
                      type="checkbox"
                      [checked]="isBranchSelected(b['id'])"
                      (change)="toggleBranch(b['id'])"
                      class="rounded border-gray-300"
                    />
                    <span class="truncate">{{ b['branch_name'] }} ({{ b['branch_code'] }})</span>
                  </label>
                }
              </div>
            </div>

            <!-- Holiday Dates -->
            <div class="space-y-2 text-xs">
              <div class="flex items-center justify-between">
                <h4 class="font-bold text-gray-900">Holiday Dates ({{ form.holidays.length }})</h4>
                <button
                  type="button"
                  (click)="addHolidayRow()"
                  class="px-3 py-1.5 rounded-lg border border-emerald-500 text-emerald-700 hover:bg-emerald-50 font-semibold cursor-pointer"
                >
                  + Add Holiday Date
                </button>
              </div>
              <div class="space-y-2 max-h-48 overflow-y-auto">
                @for (h of form.holidays; track $index) {
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-gray-50 p-2 rounded-lg border border-gray-200">
                    <div class="sm:col-span-3">
                      <input type="date" [(ngModel)]="h.date" class="w-full px-2.5 py-1.5 rounded border border-gray-300 bg-white font-mono" />
                    </div>
                    <div class="sm:col-span-5">
                      <input type="text" [(ngModel)]="h.name" placeholder="Holiday Name (e.g. Republic Day)" class="w-full px-2.5 py-1.5 rounded border border-gray-300 bg-white" />
                    </div>
                    <div class="sm:col-span-3">
                      <select [(ngModel)]="h.holidayType" class="w-full px-2.5 py-1.5 rounded border border-gray-300 bg-white">
                        <option value="National">National</option>
                        <option value="State">State</option>
                        <option value="Bank">RBI / Bank</option>
                        <option value="Regional">Regional</option>
                      </select>
                    </div>
                    <div class="sm:col-span-1 text-right">
                      <button type="button" (click)="removeHolidayRow($index)" class="text-rose-600 hover:text-rose-800 font-bold px-2 py-1 cursor-pointer">✕</button>
                    </div>
                  </div>
                } @empty {
                  <p class="text-gray-400 text-center py-3">No holiday dates added yet. Click "+ Add Holiday Date".</p>
                }
              </div>
            </div>

            <div class="flex justify-end gap-2 pt-3 border-t border-gray-100">
              <button type="button" (click)="showModal.set(false)" class="px-4 py-2 rounded-lg border border-gray-300 text-xs font-semibold cursor-pointer">
                Cancel
              </button>
              <button
                type="button"
                [disabled]="saving()"
                (click)="saveCalendar()"
                class="px-4 py-2 rounded-lg bg-slate-900 hover:bg-emerald-600 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
              >
                {{ saving() ? 'Saving...' : 'Save Calendar' }}
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class HolidayCalendarComponent implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private toast = inject(ToastService);

  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly showModal = signal(false);
  readonly isEditing = signal(false);
  readonly calendars = signal<HolidayCalendar[]>([]);
  readonly branches = signal<Record<string, any>[]>([]);

  readonly weekendOptions = ['Sunday', 'Saturday', '2nd Saturday', '4th Saturday'];

  readonly activeCount = computed(() => this.calendars().filter((c) => c.status === 'active').length);
  readonly totalHolidayEntries = computed(() =>
    this.calendars().reduce((sum, c) => sum + (c.holidays?.length || c.totalHolidays || 0), 0),
  );

  form: HolidayCalendar = this.emptyForm();

  private api(path: string): string {
    return `${getAppEnv().apiBaseUrl}${path}`;
  }

  private emptyForm(): HolidayCalendar {
    return {
      id: '',
      code: '',
      name: '',
      type: 'Corporate',
      scope: 'All India',
      year: new Date().getFullYear(),
      totalHolidays: 0,
      workingDays: 252,
      weekends: ['Sunday', '2nd Saturday', '4th Saturday'],
      holidays: [],
      branchIds: [],
      workingHours: {
        start: '09:30',
        end: '18:00',
        saturdayStart: '09:30',
        saturdayEnd: '14:00',
      },
      status: 'active',
    };
  }

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.loading.set(true);
    forkJoin({
      cals: this.http.get<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.CALENDARS)).pipe(catchError(() => of(null))),
      branches: this.http.get<any>(this.api(`${API_ENDPOINTS.BRANCHES.BASE}?page=1&page_size=100`)).pipe(catchError(() => of(null))),
    }).subscribe(({ cals, branches }) => {
      this.loading.set(false);
      const list = Array.isArray(cals?.calendars) ? cals.calendars : [];
      this.calendars.set(
        list.map((c: any) => ({
          id: String(c.id || c.code),
          code: String(c.code || ''),
          name: String(c.name || ''),
          type: c.type || 'Corporate',
          scope: String(c.scope || 'All India'),
          year: Number(c.year || 2026),
          totalHolidays: Number(c.totalHolidays ?? 0),
          workingDays: Number(c.workingDays ?? 252),
          weekends: Array.isArray(c.weekends) ? c.weekends : ['Sunday'],
          holidays: Array.isArray(c.holidays) ? c.holidays : [],
          branchIds: Array.isArray(c.branchIds) ? c.branchIds : [],
          workingHours: c.workingHours || { start: '09:30', end: '18:00', saturdayStart: '09:30', saturdayEnd: '14:00' },
          status: c.status === 'inactive' ? 'inactive' : 'active',
        })),
      );
      const branchList = branches?.branches ?? branches?.items ?? [];
      if (Array.isArray(branchList)) this.branches.set(branchList);
    });
  }

  openCreateModal(): void {
    this.isEditing.set(false);
    this.form = this.emptyForm();
    this.showModal.set(true);
  }

  openEditModal(cal: HolidayCalendar): void {
    this.isEditing.set(true);
    this.form = {
      ...cal,
      weekends: [...cal.weekends],
      holidays: cal.holidays.map((h) => ({ ...h })),
      branchIds: [...cal.branchIds],
      workingHours: { ...cal.workingHours },
    };
    this.showModal.set(true);
  }

  toggleWeekend(day: string): void {
    this.form.weekends = this.form.weekends.includes(day)
      ? this.form.weekends.filter((d) => d !== day)
      : [...this.form.weekends, day];
  }

  isBranchSelected(branchId: unknown): boolean {
    return this.form.branchIds.includes(String(branchId));
  }

  toggleBranch(branchId: unknown): void {
    const id = String(branchId);
    this.form.branchIds = this.form.branchIds.includes(id)
      ? this.form.branchIds.filter((b) => b !== id)
      : [...this.form.branchIds, id];
  }

  addHolidayRow(): void {
    this.form.holidays = [...this.form.holidays, { date: '', name: '', holidayType: 'National' }];
  }

  removeHolidayRow(index: number): void {
    this.form.holidays = this.form.holidays.filter((_, idx) => idx !== index);
  }

  saveCalendar(): void {
    if (!this.form.name.trim()) {
      this.toast.error('Calendar Name is required');
      return;
    }
    const cleanHolidays = this.form.holidays.filter((h) => h.date && h.name.trim());
    const weekendDays = this.form.weekends.includes('Saturday') ? 104 : 52;
    const payload = {
      ...this.form,
      code: this.form.code.trim() || `CAL-${Date.now().toString(36).toUpperCase()}`,
      holidays: cleanHolidays,
      totalHolidays: cleanHolidays.length,
      workingDays: Math.max(0, 365 - weekendDays - cleanHolidays.length),
    };
    this.saving.set(true);
    this.http.put<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.CALENDARS), payload).subscribe({
      next: (res) => {
        this.saving.set(false);
        if (res?.ok === false) {
          this.toast.error(res?.message || 'Failed to save calendar');
          return;
        }
        this.showModal.set(false);
        this.toast.success('Holiday calendar saved to PostgreSQL');
        this.loadAll();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error('Failed to save calendar', { description: err?.error?.message || err?.message });
      },
    });
  }

  toggleStatus(cal: HolidayCalendar): void {
    const nextStatus = cal.status === 'active' ? 'inactive' : 'active';
    this.http.put<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.CALENDARS), { ...cal, status: nextStatus }).subscribe({
      next: () => {
        this.toast.info(`Calendar ${cal.code} marked ${nextStatus}`);
        this.loadAll();
      },
      error: () => this.toast.error('Failed to update calendar status'),
    });
  }

  deleteCalendar(cal: HolidayCalendar): void {
    this.http.delete<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.CALENDAR_BY_CODE(cal.code))).subscribe({
      next: () => {
        this.toast.success(`Deleted calendar ${cal.code}`);
        this.loadAll();
      },
      error: () => this.toast.error('Failed to delete calendar'),
    });
  }

  goBack(): void {
    this.router.navigate(['/admin-console']);
  }
}
