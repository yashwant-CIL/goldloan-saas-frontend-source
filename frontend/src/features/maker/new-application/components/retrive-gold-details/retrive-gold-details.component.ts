import {
  Component,
  signal,
  inject,
  Input,
  EventEmitter,
  Output,
  effect,
  OnChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CustomerOnboardingFormStateService } from '../../../../../features/maker/customer-onboarding/customer-onboarding-form-state-service';
import { ToastService } from '../../../../../shared/services/toast.service';

@Component({
  selector: 'app-retrive-gold-details',
  standalone: true,
  styleUrl: './retrive-gold-details.component.scss',
  imports: [CommonModule, FormsModule],
  templateUrl: './retrive-gold-details.component.html',
})
export class RetriveGoldDetailsComponent implements OnChanges {
  @Input() notFoundRoute: string = '/maker/kyc-detail-form'; // Default fallback
  @Input() initialId: string = ''; // Pre-fill ID
  private customerState = inject(CustomerOnboardingFormStateService);
  @Input({ required: true }) isVisible = false;
  isOpen = signal(false);
  customerIdInput = signal('');
  validationError = signal('');
  customerData: unknown[] = [];
  private toastService = inject(ToastService);
  @Output() customerIdEntered = new EventEmitter<string>();
  @Output() closed = new EventEmitter<void>();

  ngOnChanges() {
    this.isOpen.set(this.isVisible);
    if (this.isVisible) {
      this.customerIdInput.set(this.initialId || '');
    }
  }
  open() {
    this.isOpen.set(true);
    this.customerIdInput.set(this.initialId || '');
    this.validationError.set('');
  }

  close() {
    this.isOpen.set(false);
    this.customerIdInput.set('');
    this.validationError.set('');
    this.closed.emit();
  }

  // validateAndRedirect() {
  //   const id = this.customerIdInput().trim();
  //   if (!id) {
  //     this.validationError.set('Please enter a valid ID.');
  //     return;
  //   }

  //   // Call JSON server to check if customer exists
  //   this.http.get<unknown[]>(`http://localhost:3000/customers?customerId=${id}`).subscribe({
  //     next: (customers: unknown[]) => {

  //        this.customerState. clearKyc()

  //       if (customers && customers.length > 0) {

  //         const customer = (customers as { customerId: string }[])?.[0];
  //         if (!customer) return;
  //         this.customerState.setContext({
  //           id: customer.customerId,
  //           mode: 'create',
  //           applicationType: 'new-application',
  //         });
  //          this.showSuccessToast('Customer Found', `Customer with ID: ${id} found. Redirecting to application creation.`);
  //         // Exists -> go to new application creation absolute path
  //         this.router.navigate(['/maker/new-application/create']);
  //       } else {
  //         // Does not exist -> go to dynamic absolute path
  //         //  this.customerState. reset();
  //         this.showErrorToast('Customer Not Found', `No customer found with ID: ${id}. Redirecting to onboarding form.`);
  //         this.customerState.setContext({
  //           id: null,
  //           mode: 'create',
  //           applicationType: 'customer-onboarding',
  //         });

  //         this.router.navigate([this.notFoundRoute]);
  //       }
  //     },
  //     error: (err: unknown) => {
  //       console.error('Error validating customer IDs', err);
  //       this.validationError.set('Failed to validate. Please try again.');
  //     },
  //   });
  // }

  //  private toastService = inject(ToastService);

  validateAndRedirect() {
    const id = this.customerIdInput().trim();
    if (!id) {
      this.validationError.set('Please enter a valid ID.');
      return;
    }
    this.customerState.clearKyc();
    // MAIN CHANGE
    this.customerIdEntered.emit(id);
    this.close();
  }

  // showSuccessToast(title: string = 'Success', description: string = 'Customer information saved successfully!') {
  //     this.toastService.success(title, {
  //       description: description,
  //     });
  //   }

  //   showErrorToast(title: string = 'Profile Verification Failed', description: string = 'Please try again later.') {
  //     this.toastService.error(title, {
  //       description: description,
  //     });
  //   }
}
