import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TenantRegistrationFormService } from './services/tenant-registration-form.service';
import { TenantRegistrationStateService } from './services/tenant-registration-state.service';
import { TenantProfileStepComponent } from './components/tenant-profile-step/tenant-profile-step.component';
import { LegalEntityStepComponent } from './components/legal-entity-step/legal-entity-step.component';
import { StatutoryRegistrationsStepComponent } from './components/statutory-registrations-step/statutory-registrations-step.component';
import { AddressesStepComponent } from './components/addresses-step/addresses-step.component';
import { ContactsStepComponent } from './components/contacts-step/contacts-step.component';
import { TenantCredentialsStepComponent } from './components/tenant-credentials-step/tenant-credentials-step.component';
import { ReviewSummaryStepComponent } from './components/review-summary-step/review-summary-step.component';

@Component({
  selector: 'app-tenant-registration',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TenantProfileStepComponent,
    LegalEntityStepComponent,
    StatutoryRegistrationsStepComponent,
    AddressesStepComponent,
    ContactsStepComponent,
    TenantCredentialsStepComponent,
    ReviewSummaryStepComponent,
  ],
  templateUrl: './tenant-registration.component.html',
  styleUrl: './tenant-registration.component.scss',
})
export class TenantRegistrationComponent {
  private formService = inject(TenantRegistrationFormService);
  private stateService = inject(TenantRegistrationStateService);
  private router = inject(Router);

  readonly steps = this.stateService.steps;

  readonly activeIndex = computed(() => this.stateService.currentStepIndex());
  readonly currentStep = computed(() => this.stateService.currentStepMeta());
  readonly draftTimestamp = computed(() => this.stateService.draftSavedTimestamp());
  readonly isFirstStep = computed(() => this.stateService.isFirstStep());
  readonly isLastStep = computed(() => this.stateService.isLastStep());

  readonly completionPercentage = computed(() => {
    return Math.round(((this.activeIndex() + 1) / this.steps.length) * 100);
  });

  goToStep(index: number): void {
    this.stateService.goToStep(index);
  }

  nextStep(): void {
    this.stateService.nextStep();
  }

  prevStep(): void {
    this.stateService.prevStep();
  }

  saveDraft(): void {
    const success = this.stateService.saveDraft();
    if (success) {
      // visual feedback handled by draftTimestamp signal
    }
  }

  isStepCompleted(index: number): boolean {
    return this.activeIndex() > index;
  }

  isStepValid(index: number): boolean {
    return this.stateService.isStepValid(index);
  }

  backToLogin(): void {
    this.router.navigate(['/login']);
  }
}
