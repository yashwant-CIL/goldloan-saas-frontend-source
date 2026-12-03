import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { catchError, of } from 'rxjs';
import { API_ENDPOINTS } from '../../app/core/api/api.config';

interface AuditRow {
  id: string;
  eventType: string;
  category: string;
  actor: string;
  outcome: string;
  detail: string;
  createdAt: string;
}

@Component({
  selector: 'app-audit-trail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-gray-50 p-6 space-y-6 font-sans">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">RBI Compliance &amp; Audit Trail</h1>
          <p class="text-sm text-gray-500 mt-1">
            Immutable tenant audit events logged by PostgreSQL security &amp; workflow stored procedures.
          </p>
        </div>
        <div class="flex gap-2">
          <input
            type="text"
            [(ngModel)]="searchText"
            placeholder="Filter by event, actor, outcome..."
            class="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
          />
          <button
            type="button"
            (click)="loadAuditLogs()"
            class="px-4 py-2 rounded-lg bg-[#1e2e5c] text-white text-sm font-medium hover:bg-[#162247] cursor-pointer"
          >
            Refresh
          </button>
        </div>
      </div>

      <div class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200 text-sm">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Timestamp</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Category</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Event</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Actor</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Outcome</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Detail</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            @if (filteredRows().length === 0) {
              <tr>
                <td colspan="6" class="px-4 py-8 text-center text-gray-500">No audit events matched your filter.</td>
              </tr>
            } @else {
              @for (row of filteredRows(); track row.id) {
                <tr class="hover:bg-gray-50">
                  <td class="px-4 py-3 text-xs font-mono text-gray-500 whitespace-nowrap">{{ row.createdAt }}</td>
                  <td class="px-4 py-3 text-xs font-semibold text-blue-700">{{ row.category }}</td>
                  <td class="px-4 py-3 font-medium text-gray-900">{{ row.eventType }}</td>
                  <td class="px-4 py-3 text-gray-700">{{ row.actor }}</td>
                  <td class="px-4 py-3">
                    <span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">{{ row.outcome }}</span>
                  </td>
                  <td class="px-4 py-3 text-gray-600 max-w-md truncate">{{ row.detail }}</td>
                </tr>
              }
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class AuditTrailComponent implements OnInit {
  private http = inject(HttpClient);
  readonly rows = signal<AuditRow[]>([]);
  searchText = '';

  readonly filteredRows = computed(() => {
    const q = this.searchText.trim().toLowerCase();
    const list = this.rows();
    if (!q) return list;
    return list.filter(
      (r) =>
        r.eventType.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.actor.toLowerCase().includes(q) ||
        r.detail.toLowerCase().includes(q),
    );
  });

  ngOnInit(): void {
    this.loadAuditLogs();
  }

  loadAuditLogs(): void {
    this.http
      .get<any>(API_ENDPOINTS.AUDIT.FEED)
      .pipe(catchError(() => of({ items: [] })))
      .subscribe((res) => {
        const items = Array.isArray(res?.items) ? res.items : Array.isArray(res?.logs) ? res.logs : Array.isArray(res) ? res : [];
        this.rows.set(
          items.map((item: any, i: number): AuditRow => ({
            id: String(item.id || i),
            eventType: String(item.event_type || item.eventType || item.command || 'EVENT'),
            category: String(item.category || 'TENANT_AUDIT'),
            actor: String(item.actor || item.subject || item.created_by_name || 'System'),
            outcome: String(item.outcome || 'SUCCESS'),
            detail: String(item.detail || item.description || '-'),
            createdAt: String(item.created_at || item.createdAt || ''),
          })),
        );
      });
  }
}
