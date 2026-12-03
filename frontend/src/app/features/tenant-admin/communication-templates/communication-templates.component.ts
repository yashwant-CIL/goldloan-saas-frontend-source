import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, of } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/api/api.config';
import { getAppEnv } from '../../../core/config/app-env';
import { ToastService } from '../../../shared/services/toast.service';

interface CommTemplate {
  id: string;
  name: string;
  category: string;
  channel: 'SMS' | 'WHATSAPP' | 'EMAIL';
  body: string;
  status: 'active' | 'draft';
  usageCount: number;
}

@Component({
  selector: 'app-communication-templates',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="p-6 space-y-6 bg-gray-50 min-h-screen font-sans">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <button
            type="button"
            (click)="goBack()"
            class="p-2 rounded-lg text-gray-600 hover:bg-gray-200/70 transition-colors cursor-pointer"
          >
            ←
          </button>
          <div>
            <h1 class="text-2xl font-bold text-gray-900">Communication &amp; Notification Templates</h1>
            <p class="text-sm text-gray-600">Manage SMS, WhatsApp, and Email templates for loan alerts &amp; recovery reminders</p>
          </div>
        </div>
      </div>

      <!-- Filter Bar -->
      <div class="flex flex-wrap gap-3 items-center">
        <input
          type="text"
          [(ngModel)]="searchTerm"
          (ngModelChange)="searchSignal.set($event)"
          placeholder="Search templates..."
          class="flex-1 min-w-[240px] px-4 py-2.5 rounded-xl border border-gray-300 bg-white text-sm"
        />
        @for (ch of ['ALL', 'SMS', 'WHATSAPP', 'EMAIL']; track ch) {
          <button
            type="button"
            (click)="channelFilter.set(ch)"
            class="px-3.5 py-2 rounded-lg text-xs font-bold border cursor-pointer"
            [ngClass]="
              channelFilter() === ch
                ? 'bg-teal-600 text-white border-teal-600'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            "
          >
            {{ ch }}
          </button>
        }
      </div>

      <!-- Templates List -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        @for (tpl of filteredTemplates(); track tpl.id) {
          <div class="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
            <div class="flex items-start justify-between">
              <div>
                <h3 class="font-bold text-gray-900">{{ tpl.name }}</h3>
                <p class="text-xs text-gray-500">{{ tpl.id }} • {{ tpl.category }} • {{ tpl.usageCount }} sent</p>
              </div>
              <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-100 text-teal-700">{{ tpl.channel }}</span>
            </div>
            <textarea
              [(ngModel)]="tpl.body"
              rows="3"
              class="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs font-mono bg-gray-50"
            ></textarea>
            <div class="flex justify-end">
              <button
                type="button"
                (click)="saveTemplate(tpl)"
                class="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-teal-600 text-white text-xs font-semibold cursor-pointer"
              >
                Save Template
              </button>
            </div>
          </div>
        }
      </div>
    </div>
  `,
})
export class CommunicationTemplatesComponent implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private toast = inject(ToastService);

  searchTerm = '';
  readonly searchSignal = signal('');
  readonly channelFilter = signal('ALL');

  readonly templates = signal<CommTemplate[]>([]);

  readonly filteredTemplates = computed(() => {
    const q = this.searchSignal().trim().toLowerCase();
    const ch = this.channelFilter();
    return this.templates().filter((t) => {
      const chOk = ch === 'ALL' || t.channel === ch;
      const qOk = !q || t.name.toLowerCase().includes(q) || t.body.toLowerCase().includes(q);
      return chOk && qOk;
    });
  });

  private api(path: string): string {
    return `${getAppEnv().apiBaseUrl}${path}`;
  }

  ngOnInit(): void {
    this.http
      .get<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.COMMUNICATION_TEMPLATES))
      .pipe(catchError(() => of(null)))
      .subscribe((res) => {
        const list = res?.templates ?? [];
        if (list.length > 0) this.templates.set(list);
      });
  }

  saveTemplate(tpl: CommTemplate): void {
    this.http
      .put<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.COMMUNICATION_TEMPLATES), tpl)
      .pipe(catchError(() => of(null)))
      .subscribe(() => {
        this.toast.success(`${tpl.name} saved`);
      });
  }

  goBack(): void {
    this.router.navigate(['/admin-console']);
  }
}
