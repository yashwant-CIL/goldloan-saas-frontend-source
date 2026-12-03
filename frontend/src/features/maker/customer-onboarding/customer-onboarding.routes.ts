import { Routes } from '@angular/router';
import { CustomerOnboardingDashboardComponent } from './customer-onboarding-dashboard/customer-onboarding-dashboard';
import { CustomerOnboardingComponent } from './customer-onboarding/customer-onboarding.component';
// LoanTypeComponent, CustomerOnboardingFormComponent, KycDetailsComponent,
export const CUSTOMER_ONBOARDING_ROUTES: Routes = [
  {
    path: '',
    component: CustomerOnboardingComponent, // parent shell
    children: [
      { path: '', redirectTo: 'customer-onboarding-dashboard', pathMatch: 'full' },

      {
        path: 'customer-onboarding',
        loadComponent: () =>
          import('./customer-onboarding/customer-onboarding.component').then(
            (m) => m.CustomerOnboardingComponent,
          ),
      },

      {
        path: 'customer-onboarding-dashboard',
        loadComponent: () =>
          import('./customer-onboarding-dashboard/customer-onboarding-dashboard').then(
            (m) => m.CustomerOnboardingDashboardComponent,
          ),
      },

      {
        path: 'customer-onboarding-form',
        loadComponent: () =>
          import('./customer-onboarding-form/customer-onboarding-form.component').then(
            (m) => m.CustomerOnboardingFormComponent,
          ),
      },

      {
        path: 'kyc-detail-form',
        loadComponent: () =>
          import('./kyc-details/kyc-details.component').then((m) => m.KycDetailsComponent),
      },
    ],
  },
];
