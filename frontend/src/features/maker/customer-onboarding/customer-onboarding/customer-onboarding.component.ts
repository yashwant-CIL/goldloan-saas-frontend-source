import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
// import { LoanTypeComponent } from '../../components/loan-type/loan-type.component';
// import { CustomerOnboardingFormComponent } from '../customer-onboarding-form/customer-onboarding-form.component';
// import { KycDetailsComponent } from '../kyc-details/kyc-details.component';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-customer-onboarding',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './customer-onboarding.component.html',
  styleUrl: './customer-onboarding.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerOnboardingComponent {
  // step = signal(1); // Change this to start at step 1 (onboarding form)
  // onNext() {
  //   this.step.set(this.step() + 1);
  // }
  // onPrev() {
  //   this.step.set(this.step() - 1);
  // }
}
