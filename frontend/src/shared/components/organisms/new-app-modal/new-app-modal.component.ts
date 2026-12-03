import { Component, signal, inject, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CustomerOnboardingFormStateService } from '../../../../features/maker/customer-onboarding/customer-onboarding-form-state-service';
import { ToastService } from '../../../services/toast.service';
import { CustomerService } from '../../../services/customer.service';

@Component({
  selector: 'app-new-app-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './new-app-modal.component.html',
})
export class NewAppModalComponent {
  @Input() notFoundRoute: string = '/maker/kyc-detail-form'; // Default fallback
  private customerState = inject(CustomerOnboardingFormStateService);
  isOpen = signal(false);
  customerIdInput = signal('');
  validationError = signal('');
  customerData: unknown[] = [];
  private toastService = inject(ToastService);

  private customerService = inject(CustomerService);
  private router = inject(Router);

  open() {
    this.isOpen.set(true);
    this.customerIdInput.set('');
    this.validationError.set('');
  }

  close() {
    this.isOpen.set(false);
    this.customerIdInput.set('');
    this.validationError.set('');
  }

  openDirectCreate(routePath: string) {
    this.close();
    this.customerState.setContext({
      id: null,
      mode: 'create',
      applicationType: routePath.includes('customer-onboarding') ? 'customer-onboarding' : 'new-application',
    });
    void this.router.navigate([routePath]);
  }

  validateAndRedirect() {
    const id = this.customerIdInput().trim();
    if (!id) {
      this.validationError.set('Please enter a valid ID.');
      return;
    }

    this.customerService.getCustomer(id).subscribe({
      next: (customers: unknown[]) => {
        this.customerState.clearKyc();

        if (customers && customers.length > 0) {
          const customer = (customers as { customerId: string }[])?.[0];
          if (!customer) return;
          this.customerState.setContext({
            id: customer.customerId,
            mode: 'create',
            applicationType: 'new-application',
          });
          this.showSuccessToast(
            'Customer Found',
            `Customer with ID: ${id} found. Redirecting to application creation.`,
          );
          // Exists -> go to new application creation absolute path
          this.router.navigate(['/maker/new-application/create']);
        } else {
          // Does not exist -> go to dynamic absolute path
          //  this.customerState. reset();
          this.showErrorToast(
            'Customer Not Found',
            `No customer found with ID: ${id}. Redirecting to onboarding form.`,
          );
          this.customerState.setContext({
            id: null,
            mode: 'create',
            applicationType: 'customer-onboarding',
          });

          this.router.navigate([this.notFoundRoute]);
        }
      },
      error: (err: unknown) => {
        console.error('Error validating customer IDs', err);
        this.validationError.set('Failed to validate. Please try again.');
      },
    });
  }

  //  private toastService = inject(ToastService);
  showSuccessToast(
    title: string = 'Success',
    description: string = 'Customer information saved successfully!',
  ) {
    this.toastService.success(title, {
      description: description,
    });
  }

  showErrorToast(
    title: string = 'Profile Verification Failed',
    description: string = 'Please try again later.',
  ) {
    this.toastService.error(title, {
      description: description,
    });
  }
}
