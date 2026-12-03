import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ButtonComponent } from '../../shared/components/atomic/buttons/button.component';
import { FormDataService, RegistrationData } from '../../shared/services/form-data.service';

@Component({
  selector: 'app-confirmation',
  standalone: true,
  imports: [CommonModule, ButtonComponent],
  templateUrl: './confirmation.component.html',
  styleUrl: './confirmation.component.scss',
})
export class ConfirmationComponent implements OnInit {
  private router = inject(Router);
  private formDataService = inject(FormDataService);

  // Data received from registration form
  registrationData: RegistrationData | null = null;

  ngOnInit(): void {
    // Get data from service
    this.registrationData = this.formDataService.getRegistration();

    // If no data, redirect back to registration
    if (!this.registrationData) {
      this.router.navigate(['/registration']);
    }
  }

  // Navigate back to edit
  goBack(): void {
    this.router.navigate(['/registration']);
  }

  // Confirm and clear data
  confirm(): void {
    alert('Registration successful! Data would be sent to API here.');
    this.formDataService.clearRegistration();
    this.router.navigate(['/']);
  }

  // Mask password for display
  getMaskedPassword(): string {
    if (!this.registrationData?.password) return '';
    return '•'.repeat(this.registrationData.password.length);
  }
}
