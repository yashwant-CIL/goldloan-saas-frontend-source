import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import { CardComponent } from '../../../../../shared/components/molecules/cards/card.component';
import { InputboxComponent } from '../../../../../shared/components/atomic/inputbox/inputbox.component';
import { TenantRegistrationFormService } from '../../services/tenant-registration-form.service';
import { TenantContactItem } from '../../models/tenant-registration.model';

@Component({
  selector: 'app-tenant-credentials-step',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CardComponent, InputboxComponent],
  templateUrl: './tenant-credentials-step.component.html',
  styleUrl: './tenant-credentials-step.component.scss',
})
export class TenantCredentialsStepComponent {
  private formService = inject(TenantRegistrationFormService);

  get form(): FormGroup {
    return this.formService.credentialsGroup;
  }

  get passwordMismatch(): boolean {
    return !!this.form.get('confirm_password')?.hasError('passwordMismatch');
  }

  get passwordsMatch(): boolean {
    const pass = this.form.get('password')?.value;
    const confirm = this.form.get('confirm_password')?.value;
    return !!pass && !!confirm && pass === confirm;
  }

  get primaryContactEmail(): string | null {
    const contacts: TenantContactItem[] = this.formService.contactsArray.value || [];
    const primary = contacts.find((c: TenantContactItem) => c.is_primary) || contacts[0];
    return primary?.email_public || null;
  }

  copyContactEmail(): void {
    if (this.primaryContactEmail) {
      this.form.get('email')?.setValue(this.primaryContactEmail);
      this.form.get('email')?.markAsDirty();
      this.form.get('email')?.updateValueAndValidity();
      if (!this.form.get('username')?.value) {
        this.suggestUsername();
      }
    }
  }

  suggestUsername(): void {
    const shortName = String(
      this.formService.tenantGroup.get('short_name')?.value ||
        this.formService.legalEntityGroup.get('legal_entity_code')?.value ||
        ''
    )
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
    const emailPrefix = String(this.form.get('email')?.value || '')
      .split('@')[0]
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, '');
    const suggested = shortName ? `${shortName}.superadmin` : emailPrefix || 'nbfc.superadmin';
    this.form.get('username')?.setValue(suggested);
    this.form.get('username')?.markAsDirty();
    this.form.get('username')?.updateValueAndValidity();
  }
}
