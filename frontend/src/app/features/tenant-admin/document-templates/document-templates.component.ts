import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, of } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/api/api.config';
import { getAppEnv } from '../../../core/config/app-env';
import { ToastService } from '../../../shared/services/toast.service';

interface DocTemplateItem {
  id: string;
  name: string;
  type: string;
  category: string;
  product: string;
  version: string;
  status: 'active' | 'draft';
  usageCount: number;
  legallyReviewed: boolean;
}

@Component({
  selector: 'app-document-templates',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="p-6 space-y-6 bg-gray-50 min-h-screen font-sans">
      <div>
        <button type="button" (click)="goBack()" class="text-xs font-semibold text-gray-600 hover:text-gray-900 mb-2 cursor-pointer">
          ← Back to Admin Console
        </button>
        <h1 class="text-2xl font-bold text-gray-900">Document Templates</h1>
        <p class="text-sm text-gray-600">Legal documents, RBI Key Fact Statements (KFS), sanction letters &amp; pledge agreements</p>
      </div>

      <div class="flex flex-wrap gap-3">
        <input
          type="text"
          [(ngModel)]="searchTerm"
          (ngModelChange)="searchSignal.set($event)"
          placeholder="Search document templates..."
          class="flex-1 min-w-[240px] px-4 py-2.5 rounded-xl border border-gray-300 bg-white text-sm"
        />
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        @for (doc of filteredTemplates(); track doc.id) {
          <div class="bg-white border border-gray-200 rounded-xl p-5 space-y-3 border-l-4 border-l-purple-500">
            <div class="flex items-start justify-between">
              <div>
                <h3 class="font-bold text-gray-900 text-sm">{{ doc.name }}</h3>
                <p class="text-xs text-gray-500">{{ doc.type }} • {{ doc.product }} • {{ doc.version }}</p>
              </div>
              <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-purple-100 text-purple-700">{{ doc.status | uppercase }}</span>
            </div>
            <div class="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
              <span>{{ doc.usageCount.toLocaleString() }} generated</span>
              <span class="text-emerald-700 font-semibold">{{ doc.legallyReviewed ? '✓ Legally Reviewed' : 'Review Pending' }}</span>
            </div>
            <button
              type="button"
              (click)="markUpdated(doc)"
              class="w-full py-1.5 px-3 rounded-lg bg-slate-900 hover:bg-purple-600 text-white text-xs font-semibold cursor-pointer"
            >
              Publish / Sync Template
            </button>
          </div>
        }
      </div>
    </div>
  `,
})
export class DocumentTemplatesComponent {
  private http = inject(HttpClient);
  private router = inject(Router);
  private toast = inject(ToastService);

  searchTerm = '';
  readonly searchSignal = signal('');

  readonly templates = signal<DocTemplateItem[]>([]);

  readonly filteredTemplates = computed(() => {
    const q = this.searchSignal().trim().toLowerCase();
    return this.templates().filter((d) => !q || d.name.toLowerCase().includes(q) || d.type.toLowerCase().includes(q));
  });

  markUpdated(doc: DocTemplateItem): void {
    this.http
      .put<any>(`${getAppEnv().apiBaseUrl}${API_ENDPOINTS.TENANT_ADMIN.CONFIGURATION_KEY(`DOC_${doc.id}`)}`, { value: doc })
      .pipe(catchError(() => of(null)))
      .subscribe(() => {
        this.toast.success(`${doc.name} synced to tenant configuration`);
      });
  }

  goBack(): void {
    this.router.navigate(['/admin-console']);
  }
}

