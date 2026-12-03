import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { ApplicationStateService } from '../../../../shared/services/application-state.service';
import { CheckerGoldService } from '../../../../shared/services/checker.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { IMAGES } from '../../../../utils/images.constants';
import { CheckerApiService } from '../../services/checker-api.service';

interface ApplicationDecision {
  id: string;
  status: string;
  time: string;
}

interface VerificationItem {
  title: string;
  description: string;
  status: string;
  action?: string;
}

@Component({
  selector: 'app-checker-decision',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CardComponent],
  templateUrl: './checker-decision.component.html',
  styleUrl: './checker-decision.component.scss',
})
export class CheckerDecisionComponent implements OnInit {
  private fb = inject(FormBuilder);
  private checkerApi = inject(CheckerApiService);
  private appState = inject(ApplicationStateService);
  private goldService = inject(CheckerGoldService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute, { optional: true });
  img = IMAGES;

  form = this.fb.group({
    decision: ['', Validators.required],
    comment: [''],
    notify: [false],
    supervisor: [false],
    audit: [true],
  });

  checklist: VerificationItem[] = [
    { title: 'Identity Verification', description: 'Aadhaar & PAN verified against eKYC', status: 'Complete' },
    { title: 'Address Verification', description: 'Current & permanent address verified', status: 'Complete' },
    { title: 'Phone Verification', description: 'Mobile number verified', status: 'Complete' },
    { title: 'Email Verification', description: 'Primary email verified', status: 'Pending' },
    { title: 'Financial Verification', description: 'Income and DTI validated', status: 'Complete' },
    { title: 'Gold Ornament Verification', description: 'Assay & vault packet seal checked', status: 'Complete' },
  ];

  recent: ApplicationDecision[] = [];

  ngOnInit(): void {
    const existingChecklist = this.goldService.verificationChecks();
    if (existingChecklist.length > 0) {
      this.checklist = existingChecklist;
    }
    this.checkerApi.getDashboard().subscribe({
      next: (res) => {
        if (Array.isArray(res?.recentDecisions)) {
          this.recent = res.recentDecisions;
        }
      },
      error: () => {},
    });
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const appId = this.appState.currentApplicationId() || this.goldService.currentApplicationId() || 'LATEST';
    this.checkerApi.submitDecision(appId, this.form.getRawValue()).subscribe({
      next: (res) => {
        this.toastService.success('Decision Recorded', {
          description: `Application ${res?.applicationId || appId} marked as ${res?.decisionStatus || 'UPDATED'}.`,
        });
        this.form.reset({ audit: true });
        this.goldService.loadApplicationData(res?.applicationId || appId);
        this.checkerApi.getDashboard().subscribe({
          next: (dash) => {
            if (Array.isArray(dash?.recentDecisions)) this.recent = dash.recentDecisions;
          },
          error: () => {},
        });
        this.router.navigate(['/checker-dashboard']);
      },
      error: () => {
        this.toastService.error('Decision Failed', {
          description: 'Unable to submit checker decision. Please verify permission and try again.',
        });
      },
    });
  }

  saveDraft() {
    const appId = this.appState.currentApplicationId() || this.goldService.currentApplicationId() || 'LATEST';
    this.toastService.info('Decision Draft Saved', {
      description: `Saved draft notes for application ${appId}.`,
    });
  }
}
