import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { InputboxComponent } from '../../shared/components/atomic/inputbox/inputbox.component';
import { ButtonComponent } from '../../shared/components/atomic/buttons/button.component';
import { FormDataService, RegistrationData } from '../../shared/services/form-data.service';
import {
  mobileValidator,
  passwordValidator,
  nameValidator,
} from '../../shared/validators/custom-validators';

@Component({
  selector: 'app-registration',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, InputboxComponent, ButtonComponent],
  templateUrl: './registration.component.html',
  styleUrl: './registration.component.scss',
})
export class RegistrationComponent implements OnInit {
  private router = inject(Router);
  private formDataService = inject(FormDataService);

  // ─────────────────────────────────────────────────────────────
  // FORM GROUP - All fields defined with validators
  // ─────────────────────────────────────────────────────────────
  registrationForm = new FormGroup({
    name: new FormControl('', [Validators.required, nameValidator()]),
    mobile: new FormControl('', [Validators.required, mobileValidator()]),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, passwordValidator()]),
  });

  // Loading state for submit button
  isSubmitting = false;

  ngOnInit(): void {
    // Check if we have existing data (e.g., user navigated back)
    const existingData = this.formDataService.getRegistration();
    if (existingData) {
      // Prefill form with existing data (patchValue is key for API data!)
      this.registrationForm.patchValue(existingData);
    }
  }

  // ─────────────────────────────────────────────────────────────
  // HELPER METHODS FOR ERROR MESSAGES
  // ─────────────────────────────────────────────────────────────

  getError(fieldName: 'name' | 'mobile' | 'email' | 'password'): string {
    const control = this.registrationForm.get(fieldName);

    if (!control || !control.touched || !control.errors) {
      return '';
    }

    // Check for required error first
    if (control.errors['required']) {
      const labels: Record<string, string> = {
        name: 'Name',
        mobile: 'Mobile number',
        email: 'Email',
        password: 'Password',
      };
      return `${labels[fieldName]} is required`;
    }

    // Check for email format error
    if (control.errors['email']) {
      return 'Please enter a valid email address';
    }

    // Check for custom validator errors
    if (control.errors['mobile']) {
      return control.errors['mobile'].message;
    }

    if (control.errors['password']) {
      return control.errors['password'].message;
    }

    if (control.errors['name']) {
      return control.errors['name'].message;
    }

    return 'Invalid input';
  }

  isFieldValid(fieldName: 'name' | 'mobile' | 'email' | 'password'): boolean {
    const control = this.registrationForm.get(fieldName);
    return !!control && control.valid && control.touched && !!control.value;
  }

  // ─────────────────────────────────────────────────────────────
  // FORM SUBMISSION
  // ─────────────────────────────────────────────────────────────

  onSubmit(): void {
    // Mark all fields as touched to trigger validation display
    this.registrationForm.markAllAsTouched();

    if (this.registrationForm.invalid) {
      return;
    }

    this.isSubmitting = true;

    // Get form values
    const formData: RegistrationData = {
      name: this.registrationForm.value.name ?? '',
      mobile: this.registrationForm.value.mobile ?? '',
      email: this.registrationForm.value.email ?? '',
      password: this.registrationForm.value.password ?? '',
    };

    // Store in service for next page
    this.formDataService.setRegistration(formData);

    // Navigate to confirmation page
    setTimeout(() => {
      this.isSubmitting = false;
      this.router.navigate(['/confirmation']);
    }, 500); // Small delay for UX
  }

  // Clear form
  onReset(): void {
    this.registrationForm.reset();
    this.formDataService.clearRegistration();
  }
}
