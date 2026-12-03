import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterModule, RouterOutlet } from '@angular/router';
import { IMAGES } from '../../../utils/images.constants';
import { CommonModule } from '@angular/common';
import { CheckerGoldService } from '../../../shared/services/checker.service';
import { ApplicationStateService } from '../../../shared/services/application-state.service';

export type StatusType = 'under-review' | 'approved' | 'rejected' | 'pending';
export type PriorityType = 'low' | 'medium' | 'high' | 'critical';
export interface ApplicationMeta {
  applicationId: string;
  status: StatusType;
  priority: PriorityType;
  assignedTo: string;
  dueDate: string; // ISO date from API
}

export interface GoldArticle {
  id: number;
  name: string;
  design: string;
  purity: string; // e.g., '22K'
  grossWt: string; // e.g., '15.50g'
  impurity: string; // e.g., '0.50g'
  netWt: string; // e.g., '15.00g'
  value: string; // e.g., '₹88,000'
  expanded: boolean;
  description?: string;
  valuerNotes?: string;
  images?: { label: string; src: string }[];
}
@Component({
  selector: 'app-checker-workflow',
  standalone: true,
  imports: [RouterModule, RouterOutlet, CommonModule],
  templateUrl: './checker-workflow.component.html',
  styleUrl: './checker-workflow.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckerWorkflowComponent implements OnInit {
  img = IMAGES;
  private appStateService = inject(ApplicationStateService);
  private goldService = inject(CheckerGoldService);

  ngOnInit(): void {
    const id = this.appStateService.currentApplicationId() || 'LATEST';
    this.goldService.loadApplicationData(id);
  }

  get data() {
    const meta = this.goldService.currentMeta();
    return {
      applicationId: this.goldService.currentApplicationId() || this.appStateService.currentApplicationId() || 'No Active Application',
      status: meta.status,
      priority: meta.priority,
      assignedTo: meta.assignedTo,
      dueDate: meta.dueDate,
      dueState: 'normal',
    };
  }
  statusDotClasses = computed(() => {
    switch (this.data?.status) {
      case 'approved':
        return 'bg-green-500';
      case 'rejected':
        return 'bg-red-500';
      case 'under-review':
        return 'bg-yellow-500';
      default:
        return 'bg-blue-500';
    }
  });

  statusTextClasses = computed(() => {
    switch (this.data?.status) {
      case 'approved':
        return 'text-green-600';
      case 'rejected':
        return 'text-red-600';
      case 'pending':
        return 'text-yellow-600';
      default:
        return 'text-blue-600';
    }
  });

  // ---------- PRIORITY STYLES ----------
  priorityClasses = computed(() => {
    switch (this.data?.priority) {
      case 'critical':
        return 'text-red-700 font-bold';
      case 'high':
        return 'text-red-600 font-semibold';
      case 'medium':
        return 'text-orange-600';
      case 'low':
        return 'text-green-600';
      default:
        return '';
    }
  });

  dueDateClasses = computed(() => {
    switch (this.data?.dueDate) {
      case 'overdue':
        return 'text-red-600 font-semibold';
      case 'today':
        return 'text-orange-600 font-medium';
      case 'soon':
        return 'text-yellow-600 font-medium';
      default:
        return 'text-gray-800';
    }
  });

  // ---------- OVERDUE CHECK ----------
  isOverdue = computed(() => {
    if (!this.data?.dueDate) return false;
    return new Date(this.data.dueDate).getTime() < Date.now();
  });

  formattedDueDate = computed(() => {
    if (!this.data?.dueDate) return '';
    return new Date(this.data.dueDate).toLocaleString();
  });

  goldArticles = this.goldService.goldArticles;

  // Computed Valuation Summary
  valuationSummary = computed(() => {
    const articles = this.goldArticles();
    const totalArticles = articles.length;

    // Helper to parse "15.00g" -> 15.00
    const parseWt = (wt: string) => parseFloat(wt.replace(/[a-zA-Z]/g, '')) || 0;

    // Helper to parse "₹88,000" -> 88000
    const parseValue = (val: string) => parseInt(val.replace(/[^0-9]/g, ''), 10) || 0;

    const totalNetWeightVal = articles.reduce((sum, item) => sum + parseWt(item.netWt), 0);
    const totalMarketValueVal = articles.reduce((sum, item) => sum + parseValue(item.value), 0);
    const maxLoanVal = totalMarketValueVal * 0.75; // 75% LTV

    // Formatters
    const fmtCurrency = (val: number) => '₹' + val.toLocaleString('en-IN');
    const fmtWeight = (val: number) => val.toFixed(2) + 'g';

    return {
      totalArticles,
      totalNetWeight: fmtWeight(totalNetWeightVal),
      marketValue: fmtCurrency(totalMarketValueVal),
      maxLoan: fmtCurrency(maxLoanVal),
      goldRate: '₹5,729/g', // Static for now as it doesn't come from items
      ltv: '75%',
    };
  });

  toggleArticleDetails(index: number) {
    this.goldService.toggleArticleDetails(index);
  }

  addGoldDetails() {
    console.log('Add Gold Details clicked');
  }

  fetchGoldDetails() {
    console.log('Retrieve Gold Details clicked');
  }
}
