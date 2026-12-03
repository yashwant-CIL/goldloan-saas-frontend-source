import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { CheckerGoldService } from '../../../../shared/services/checker.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { IMAGES } from '../../../../utils/images.constants';
import { CheckerApiService } from '../../services/checker-api.service';

interface VerificationItem {
  title: string;
  description: string;
  status: string;
  action?: string;
}

@Component({
  selector: 'app-checker-application-mgt-verification',
  imports: [ReactiveFormsModule, CommonModule, CardComponent, ButtonComponent],
  standalone: true,
  templateUrl: './checker-application-mgt-verification.component.html',
  styleUrl: './checker-application-mgt-verification.component.scss',
})
export class CheckerApplicationMgtVerificationComponent {
  img = IMAGES;
  private goldService = inject(CheckerGoldService);
  private checkerApi = inject(CheckerApiService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute, { optional: true });

  private defaultChecklist: VerificationItem[] = [
    { title: 'Identity Verification', description: 'Aadhaar & PAN verified against eKYC', status: 'Pending', action: 'Verify' },
    { title: 'Address Verification', description: 'Current & permanent address proof', status: 'Pending', action: 'Verify' },
    { title: 'Phone Verification', description: 'Registered mobile number check', status: 'Pending', action: 'Verify' },
    { title: 'Email Verification', description: 'Primary email verification', status: 'Pending', action: 'Verify' },
    { title: 'Financial Verification', description: 'Income & bank statements validated', status: 'Pending', action: 'Verify' },
    { title: 'Gold Ornament Verification', description: 'Assay & vault packet seal checked', status: 'Complete' },
  ];

  private defaultExternal = [
    { title: 'Credit Bureau Check', status: 'Pending', color: 'yellow' },
    { title: 'Background Check', status: 'Run Check', color: 'blue' },
    { title: 'Sanctions Screening', status: 'Pending', color: 'yellow' },
  ];

  readonly checklistSignal = computed(() => {
    const live = this.goldService.verificationChecks();
    if (!live || live.length === 0) return this.defaultChecklist;
    const map = new Map(live.map((i) => [i.title, i]));
    return this.defaultChecklist.map((d) => map.get(d.title) ?? d);
  });

  get checklist(): VerificationItem[] {
    return this.checklistSignal();
  }

  get externalChecks() {
    const live = this.goldService.externalChecks();
    if (!live || live.length === 0) return this.defaultExternal;
    const map = new Map(live.map((i) => [i.title, i]));
    return this.defaultExternal.map((d) => map.get(d.title) ?? d);
  }

  markVerified(title: string, checkKind: 'CHECKLIST' | 'EXTERNAL' = 'CHECKLIST'): void {
    const appId = this.goldService.currentApplicationId() || 'LATEST';
    const nextStatus = checkKind === 'EXTERNAL' ? 'Passed' : 'Complete';
    this.checkerApi
      .updateVerification(appId, { checkKind, title, status: nextStatus, color: 'green' })
      .subscribe({
        next: () => {
          this.toastService.success('Verification Updated', { description: `${title} marked ${nextStatus}.` });
          this.goldService.loadApplicationData(appId);
        },
        error: () => {},
      });
  }

  handleAssessment(action: 'INCORRECT' | 'SUGGEST' | 'APPROVED'): void {
    const appId = this.goldService.currentApplicationId() || 'LATEST';
    const statusMap = {
      INCORRECT: 'Rejected',
      SUGGEST: 'Changes Suggested',
      APPROVED: 'Complete',
    };
    this.checkerApi
      .updateVerification(appId, {
        checkKind: 'CHECKLIST',
        title: 'Overall Verification Gate',
        status: statusMap[action],
        color: action === 'APPROVED' ? 'green' : action === 'INCORRECT' ? 'red' : 'yellow',
      })
      .subscribe({
        next: () => {
          this.toastService.success('Verification Saved', {
            description: `Verification gate marked ${statusMap[action]}. Advancing to Decision.`,
          });
          this.router.navigate(['../discussion'], { relativeTo: this.route });
        },
      });
  }
}
