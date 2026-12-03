import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { NewApplicationComponent } from './new-application.component';

export const NEW_APPLICATION_ROUTES: Routes = [
  {
    path: '',
    component: NewApplicationComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      {
        path: 'create',
        loadComponent: () =>
          import('./components/stepper/application-stepper.component').then(
            (m) => m.ApplicationStepperComponent,
          ),
      },
    ],
  },
];
