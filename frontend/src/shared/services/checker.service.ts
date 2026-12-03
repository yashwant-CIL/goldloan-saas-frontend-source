import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { API_ENDPOINTS } from '../../app/core/api/api.config';
import { GoldArticle } from '../../features/checker/checker-workflow/checker-workflow.component';

export interface DocumentItem {
  id: string;
  title: string;
  subtitle: string;
  format: string;
  size: string;
  uploadDate: string;
  status: 'verified' | 'review' | 'issue' | 'pending';
  icon?: string;
  preview?: string;
  fileUrl?: string;
}

export interface TimelineEvent {
  id: number;
  title: string;
  description: string;
  status: string;
  meta: string;
  createdAt: string;
}

export interface VerificationItem {
  title: string;
  description: string;
  status: string;
  action?: string;
}

export interface ExternalCheck {
  title: string;
  status: string;
  color: string;
}

export interface ValuationSummary {
  maxLoan: string;
  totalArticles: number;
  totalNetWeight: string;
  goldRate: string;
  marketValue: string;
  ltv: string;
}

export interface SecurityDetails {
  packetNumber: string;
  location: string;
  insurance: string;
  policy: string;
}

export interface AppraiserDetails {
  name: string;
  role: string;
  id: string;
  experience: string;
  certification: string;
  contact: string;
  image: string;
}

export interface ValuationContext {
  date: string;
  time: string;
  branch: string;
  appType: string;
  goldRateUsed: string;
  rateChange: string;
}

@Injectable({
  providedIn: 'root',
})
export class CheckerGoldService {
  private http = inject(HttpClient);

  currentApplicationId = signal<string>('');
  currentMeta = signal<{ status: string; priority: string; assignedTo: string; dueDate: string }>({
    status: 'under-review',
    priority: 'medium',
    assignedTo: 'Branch Checker',
    dueDate: new Date().toISOString(),
  });

  goldArticles = signal<GoldArticle[]>([]);
  history = signal<TimelineEvent[]>([]);
  verificationChecks = signal<VerificationItem[]>([]);
  externalChecks = signal<ExternalCheck[]>([]);
  customerSnapshot = signal<any>({});
  bankDetails = signal<any>({});

  valuationSummary = signal<ValuationSummary>({
    maxLoan: '₹0',
    totalArticles: 0,
    totalNetWeight: '0.00g',
    goldRate: '₹6,250/gram',
    marketValue: '₹0',
    ltv: '75%',
  });

  securityDetails = signal<SecurityDetails>({
    packetNumber: '-',
    location: '-',
    insurance: '₹0',
    policy: '-',
  });

  appraiserDetails = signal<AppraiserDetails>({
    name: 'Assigned Valuer',
    role: 'Gold Valuer',
    id: '-',
    experience: '-',
    certification: '-',
    contact: '-',
    image: 'https://cdn.iconscout.com/icon/free/png-256/free-avatar-370-456322.png',
  });

  valuationContext = signal<ValuationContext>({
    date: '-',
    time: '-',
    branch: '-',
    appType: 'Gold Loan',
    goldRateUsed: '₹6,250/gram',
    rateChange: '+0.0%',
  });

  toggleArticleDetails(index: number) {
    this.goldArticles.update((items) =>
      items.map((item, i) => (i === index ? { ...item, expanded: !item.expanded } : item)),
    );
  }

  loadApplicationData(appId: string) {
    if (!appId) return;
    this.currentApplicationId.set(appId);
    this.http.get<any>(API_ENDPOINTS.CHECKER.APPLICATION_DETAIL(appId)).subscribe({
      next: (data) => {
        if (!data) return;
        this.currentApplicationId.set(data.applicationId || appId);
        this.currentMeta.set({
          status: data.status || 'under-review',
          priority: data.priority || 'medium',
          assignedTo: data.assignedTo || 'Branch Checker',
          dueDate: data.dueDate || new Date().toISOString(),
        });
        this.goldArticles.set(Array.isArray(data.goldArticles) ? data.goldArticles : []);
        if (data.valuationSummary) this.valuationSummary.set(data.valuationSummary);
        if (data.securityDetails && Object.keys(data.securityDetails).length > 0) {
          this.securityDetails.set({
            packetNumber: data.securityDetails.packetNumber || data.securityDetails.packetNo || '-',
            location: data.securityDetails.location || data.securityDetails.storageLocation || '-',
            insurance: data.securityDetails.insurance || '₹0',
            policy: data.securityDetails.policy || '-',
          });
        }
        if (data.appraiserDetails && Object.keys(data.appraiserDetails).length > 0) {
          this.appraiserDetails.set({
            name: data.appraiserDetails.name || 'Assigned Valuer',
            role: data.appraiserDetails.role || 'Gold Valuer',
            id: data.appraiserDetails.id || data.appraiserDetails.appraiserId || '-',
            experience: data.appraiserDetails.experience || '-',
            certification: data.appraiserDetails.certification || '-',
            contact: data.appraiserDetails.contact || '-',
            image: data.appraiserDetails.image || 'https://cdn.iconscout.com/icon/free/png-256/free-avatar-370-456322.png',
          });
        }
        if (data.valuationContext && Object.keys(data.valuationContext).length > 0) {
          this.valuationContext.set(data.valuationContext);
        }
        this.verificationChecks.set(Array.isArray(data.checklist) ? data.checklist : []);
        this.externalChecks.set(Array.isArray(data.externalChecks) ? data.externalChecks : []);
        this.history.set(Array.isArray(data.history) ? data.history : []);
        this.customerSnapshot.set(data.customerSnapshot || {});
        this.bankDetails.set(data.bankDetails || {});
      },
      error: (err) => console.error('Failed to load checker application data', err),
    });
  }
}
