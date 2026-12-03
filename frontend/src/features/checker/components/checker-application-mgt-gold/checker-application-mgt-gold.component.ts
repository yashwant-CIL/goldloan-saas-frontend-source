import { Component, ChangeDetectionStrategy, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { CheckerGoldService } from '../../../../shared/services/checker.service';
import { CheckerApiService } from '../../services/checker-api.service';
import { ToastService } from '../../../../shared/services/toast.service';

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

import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import { IMAGES } from '../../../../utils/images.constants';

@Component({
  selector: 'app-checker-application-mgt-gold',
  standalone: true,
  imports: [CommonModule, CardComponent, ButtonComponent],
  templateUrl: './checker-application-mgt-gold.component.html',
  styleUrl: './checker-application-mgt-gold.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckerApplicationMgtGoldComponent {
  private goldService = inject(CheckerGoldService);
  private checkerApi = inject(CheckerApiService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute, { optional: true });
  articles = this.goldService.goldArticles;
  valuationSummary = this.goldService.valuationSummary;
  securityDetails = this.goldService.securityDetails;
  appraiserDetails = this.goldService.appraiserDetails;
  valuationContext = this.goldService.valuationContext;
  toggleDetailsEvent = output<number>();
  img = IMAGES;

  toggleDetails(index: number) {
    this.goldService.toggleArticleDetails(index);
    this.toggleDetailsEvent.emit(index);
  }

  handleAssessment(action: 'INCORRECT' | 'CLARIFICATION' | 'SUGGEST' | 'APPROVED') {
    const appId = this.goldService.currentApplicationId() || 'LATEST';
    const statusMap = {
      INCORRECT: 'Rejected',
      CLARIFICATION: 'Clarification',
      SUGGEST: 'Changes Suggested',
      APPROVED: 'Complete',
    };
    this.checkerApi
      .updateVerification(appId, {
        checkKind: 'CHECKLIST',
        title: 'Gold Ornament Verification',
        status: statusMap[action],
        color: action === 'APPROVED' ? 'green' : action === 'INCORRECT' ? 'red' : 'yellow',
      })
      .subscribe({
        next: () => {
          this.toastService.success('Gold Verification Updated', {
            description: `Gold appraisal verification marked as ${statusMap[action]}.`,
          });
          this.router.navigate(
            [action === 'APPROVED' ? '../documents' : '../discussion'],
            { relativeTo: this.route },
          );
        },
        error: () => this.toastService.error('Unable to update gold verification.'),
      });
  }
}
