import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../../../../shared/components/molecules/cards/card.component';
import { TenantRegistrationFormService } from '../../services/tenant-registration-form.service';
import { TenantRegistrationStateService } from '../../services/tenant-registration-state.service';
import {
  FinalTenantRegistrationPayload,
  TenantLegalEntity,
} from '../../models/tenant-registration.model';

@Component({
  selector: 'app-review-summary-step',
  standalone: true,
  imports: [CommonModule, CardComponent],
  templateUrl: './review-summary-step.component.html',
  styleUrl: './review-summary-step.component.scss',
})
export class ReviewSummaryStepComponent {
  private formService = inject(TenantRegistrationFormService);
  private stateService = inject(TenantRegistrationStateService);

  readonly confirmedDeclaration = signal<boolean>(
    this.formService.form.get('statutory_declaration')?.value ?? true,
  );
  readonly showJsonPreview = signal<boolean>(false);
  readonly jsonCopied = signal<boolean>(false);
  readonly showPassword = signal<boolean>(false);

  toggleDeclaration(): void {
    const next = !this.confirmedDeclaration();
    this.confirmedDeclaration.set(next);
    this.formService.form.get('statutory_declaration')?.setValue(next);
  }

  get payload(): FinalTenantRegistrationPayload {
    return this.formService.getFinalPayload();
  }

  get primaryLegalEntity(): TenantLegalEntity {
    return this.payload.legal_entities?.[0] || ({} as TenantLegalEntity);
  }

  get isFormValid(): boolean {
    return this.formService.form.valid;
  }

  get isSubmitting(): boolean {
    return this.stateService.isSubmitting();
  }

  get isSubmitted(): boolean {
    return this.stateService.isSubmitted();
  }

  goToStep(stepIndex: number): void {
    this.stateService.goToStep(stepIndex);
  }

  toggleJsonPreview(): void {
    this.showJsonPreview.update((v) => !v);
  }

  togglePassword(): void {
    this.showPassword.update((v) => !v);
  }

  copyJson(): void {
    const jsonStr = JSON.stringify(this.payload, null, 2);
    navigator.clipboard.writeText(jsonStr);
    this.jsonCopied.set(true);
    setTimeout(() => this.jsonCopied.set(false), 2500);
  }

  submit(): void {
    if (!this.confirmedDeclaration()) {
      return;
    }
    this.stateService.submitRegistration();
  }
}
