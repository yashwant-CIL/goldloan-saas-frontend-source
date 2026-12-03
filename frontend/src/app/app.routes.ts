import { Routes } from '@angular/router';
import { authGuard, platformAdminGuard, tenantWorkspaceGuard } from './core/guards/auth.guard';
import { roleGuard } from '../core/auth/role.guard';
import {
  casteEntryGuard,
  categoryEntryGuard,
  cityVillageEntryGuard,
  countryEntryGuard,
  createSectionLandingGuard,
  districtEntryGuard,
  incomeSlabEntryGuard,
  languageEntryGuard,
  LoanAssetsEntryGuard,
  loanEntryGuard,
  loanPurposeEntryGuard,
  namePrefixEntryGuard,
  nameSuffixEntryGuard,
  qualificationEntryGuard,
  relationEntryGuard,
  religionEntryGuard,
  stateEntryGuard,
  talukaEntryGuard,
} from '../features/system-data-master/guards/entry-state.guards';
import { LoginComponent } from './features/auth/login.component';
import { ShellComponent } from './features/layout/shell.component';
import { MainLayoutComponent } from './mulyank-layout/mainLayout/mainLayout';
import { RegistrationStatusComponent } from './features/onboarding/registration-status/registration-status.component';
import { TenantRegistrationComponent } from './features/onboarding/tenant_registration/tenant-registration.component';
import { PlatformAdminComponent } from './features/platform-admin/platform-admin.component';
import { TenantAdminComponent } from './features/tenant-admin/tenant-admin.component';

export const routes: Routes = [
  // Previous default route (redirected root URL to login page):
  // { path: '', pathMatch: 'full', redirectTo: 'login' },

  // Temporary login bypass (redirect root URL directly to dashboard for design work):
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: TenantRegistrationComponent },
  { path: 'register/status', component: RegistrationStatusComponent },
  { path: 'register/status/:id', component: RegistrationStatusComponent },
  {
    path: 'select-role',
    canActivate: [authGuard, tenantWorkspaceGuard],
    loadComponent: () =>
      import('./features/auth/role-selector/role-selector.component').then(
        (m) => m.RoleSelectorComponent
      ),
  },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'platform',
        component: PlatformAdminComponent,
        canActivate: [platformAdminGuard],
      },
    ],
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard, tenantWorkspaceGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        canActivate: [roleGuard],
        data: { access: 'dashboard' },
        loadComponent: () =>
          import('../features/dashboard/main-dashboard.component').then(
            (m) => m.MainDashboardComponent
          ),
      },
      {
        path: 'admin-console',
        canActivate: [roleGuard],
        data: { access: 'dashboard' },
        loadComponent: () =>
          import('./features/tenant-admin/admin-console/admin-console.component').then(
            (m) => m.AdminConsoleComponent
          ),
      },
      // Previous Organization Setup route (kept intact without deleting organization-setup.component.ts):
      // {
      //   path: 'admin-console/organization-setup',
      //   canActivate: [roleGuard],
      //   data: { access: 'dashboard' },
      //   loadComponent: () =>
      //     import('./features/tenant-admin/organization-setup/organization-setup.component').then(
      //       (m) => m.OrganizationSetupComponent
      //     ),
      // },

      // New Organization Setup flow (from uploaded profile pages) attached to horizontal tab routes:
      {
        path: 'admin-console/organization-setup',
        canActivate: [roleGuard],
        data: { access: 'dashboard' },
        children: [
          { path: '', pathMatch: 'full', redirectTo: 'overview' },
          {
            path: 'overview',
            data: { tab: 'overview' },
            loadComponent: () =>
              import('./features/profile/tenant-profile.component').then(
                (m) => m.TenantProfileComponent
              ),
          },
          {
            path: 'legal',
            data: { tab: 'legal' },
            loadComponent: () =>
              import('./features/profile/tenant-profile.component').then(
                (m) => m.TenantProfileComponent
              ),
          },
          {
            path: 'registrations',
            data: { tab: 'registrations' },
            loadComponent: () =>
              import('./features/profile/tenant-profile.component').then(
                (m) => m.TenantProfileComponent
              ),
          },
          {
            path: 'addresses',
            data: { tab: 'addresses' },
            loadComponent: () =>
              import('./features/profile/tenant-profile.component').then(
                (m) => m.TenantProfileComponent
              ),
          },
          {
            path: 'contacts',
            data: { tab: 'contacts' },
            loadComponent: () =>
              import('./features/profile/tenant-profile.component').then(
                (m) => m.TenantProfileComponent
              ),
          },
          {
            path: 'access',
            data: { tab: 'access' },
            loadComponent: () =>
              import('./features/profile/tenant-profile.component').then(
                (m) => m.TenantProfileComponent
              ),
          },
          {
            path: 'declaration',
            data: { tab: 'declaration' },
            loadComponent: () =>
              import('./features/profile/tenant-profile.component').then(
                (m) => m.TenantProfileComponent
              ),
          },
        ],
      },
      {
        path: 'admin-console/functional-setup',
        canActivate: [roleGuard],
        data: { access: 'dashboard' },
        loadComponent: () =>
          import('./features/tenant-admin/functional-setup/functional-setup.component').then(
            (m) => m.FunctionalSetupComponent
          ),
      },
      {
        path: 'admin-console/users',
        canActivate: [roleGuard],
        data: { access: 'dashboard' },
        loadComponent: () =>
          import('./features/tenant-admin/user-management/user-management.component').then(
            (m) => m.AdminUserManagementComponent
          ),
      },
      // Previous Roles & Page Permissions route (kept intact without deleting role-matrix.component.ts):
      // {
      //   path: 'admin-console/roles',
      //   canActivate: [roleGuard],
      //   data: { access: 'dashboard' },
      //   loadComponent: () =>
      //     import('./features/tenant-admin/role-matrix/role-matrix.component').then(
      //       (m) => m.RoleMatrixComponent
      //     ),
      // },

      // New Roles & Responsibilities page (using AccessPermissionSetupComponent):
      {
        path: 'admin-console/roles',
        canActivate: [roleGuard],
        data: { access: 'dashboard' },
        loadComponent: () =>
          import('../features/staff-management/access-permission-setup/access-permission-setup.component').then(
            (m) => m.AccessPermissionSetupComponent
          ),
      },
      {
        path: 'admin-console/products',
        canActivate: [roleGuard],
        data: { access: 'dashboard' },
        loadComponent: () =>
          import('./features/tenant-admin/product-catalogue/product-catalogue.component').then(
            (m) => m.ProductCatalogueComponent
          ),
      },
      {
        path: 'admin-console/branches',
        canActivate: [roleGuard],
        data: { access: 'dashboard' },
        loadComponent: () =>
          import('./features/tenant-admin/branch-management/branch-management.component').then(
            (m) => m.BranchManagementComponent
          ),
      },
      {
        path: 'admin-console/holiday-calendar',
        canActivate: [roleGuard],
        data: { access: 'dashboard' },
        loadComponent: () =>
          import('./features/tenant-admin/holiday-calendar/holiday-calendar.component').then(
            (m) => m.HolidayCalendarComponent
          ),
      },
      {
        path: 'admin-console/authentication-policies',
        canActivate: [roleGuard],
        data: { access: 'dashboard' },
        loadComponent: () =>
          import('./features/tenant-admin/authentication-policies/authentication-policies.component').then(
            (m) => m.AuthenticationPoliciesComponent
          ),
      },
      {
        path: 'admin-console/communication-templates',
        canActivate: [roleGuard],
        data: { access: 'dashboard' },
        loadComponent: () =>
          import('./features/tenant-admin/communication-templates/communication-templates.component').then(
            (m) => m.CommunicationTemplatesComponent
          ),
      },
      {
        path: 'admin-console/integration-setup',
        canActivate: [roleGuard],
        data: { access: 'dashboard' },
        loadComponent: () =>
          import('./features/tenant-admin/integration-setup/integration-setup.component').then(
            (m) => m.IntegrationSetupComponent
          ),
      },
      {
        path: 'admin-console/fees-charges',
        canActivate: [roleGuard],
        data: { access: 'dashboard' },
        loadComponent: () =>
          import('./features/tenant-admin/fees-charges/fees-charges.component').then(
            (m) => m.FeesChargesComponent
          ),
      },
      {
        path: 'admin-console/employee-hierarchy',
        canActivate: [roleGuard],
        data: { access: 'dashboard' },
        loadComponent: () =>
          import('./features/tenant-admin/employee-hierarchy/employee-hierarchy.component').then(
            (m) => m.EmployeeHierarchyComponent
          ),
      },
      {
        path: 'admin-console/gold-rates',
        canActivate: [roleGuard],
        data: { access: 'dashboard' },
        loadComponent: () =>
          import('./features/tenant-admin/gold-rates/gold-rates.component').then(
            (m) => m.AdminGoldRatesComponent
          ),
      },
      {
        path: 'admin-console/document-templates',
        canActivate: [roleGuard],
        data: { access: 'dashboard' },
        loadComponent: () =>
          import('./features/tenant-admin/document-templates/document-templates.component').then(
            (m) => m.DocumentTemplatesComponent
          ),
      },
      {
        path: 'admin-console/workflows',
        canActivate: [roleGuard],
        data: { access: 'dashboard' },
        loadComponent: () =>
          import('./features/tenant-admin/workflow-setup/workflow-setup.component').then(
            (m) => m.WorkflowSetupComponent
          ),
      },
      {
        path: 'workflow-designer',
        canActivate: [roleGuard],
        data: { access: 'dashboard' },
        loadComponent: () =>
          import('./features/tenant-admin/workflow-setup/workflow-setup.component').then(
            (m) => m.WorkflowSetupComponent
          ),
      },
      {
        path: 'tenant',
        component: TenantAdminComponent,
      },
      {
        path: 'icons',
        canActivate: [roleGuard],
        data: { access: 'icons' },
        loadComponent: () =>
          import('./icon-display/icon-display.component').then((m) => m.IconDisplayComponent),
      },
      {
        path: 'icon',
        loadComponent: () =>
          import('./icon-display/icon-display.component').then((m) => m.IconDisplayComponent),
      },
      {
        path: 'demo-global-componentsdemo-global-components',
        canActivate: [roleGuard],
        data: { access: 'demo-global-components' },
        loadComponent: () =>
          import('./demoglobalComponents/demoglobalComponents.component').then(
            (m) => m.DemoglobalComponentsComponent
          ),
      },
      {
        path: 'registration',
        canActivate: [roleGuard],
        data: { access: 'registration' },
        loadComponent: () =>
          import('../features/registration/registration.component').then(
            (m) => m.RegistrationComponent
          ),
      },
      {
        path: 'confirmation',
        canActivate: [roleGuard],
        data: { access: 'confirmation' },
        loadComponent: () =>
          import('../features/confirmation/confirmation.component').then(
            (m) => m.ConfirmationComponent
          ),
      },
      {
        path: 'customers',
        canActivate: [roleGuard],
        data: { access: 'customers' },
        loadComponent: () =>
          import('../features/maker/customer-onboarding/customer-onboarding-dashboard/customer-onboarding-dashboard').then(
            (m) => m.CustomerOnboardingDashboardComponent
          ),
      },
      {
        path: 'checker-dashboard',
        canActivate: [roleGuard],
        data: { access: 'checker' },
        loadComponent: () =>
          import('../features/checker/components/checker-dashboard/checker-dashboard.component').then(
            (m) => m.CheckerDashboardComponent
          ),
      },
      {
        path: 'application-management-dashboard',
        loadComponent: () =>
          import('../features/checker/components/application-management-dashboard/application-management-dashboard.component').then(
            (m) => m.ApplicationManagementDashboardComponent
          ),
      },
      {
        path: 'checker-application-management',
        canActivate: [roleGuard],
        data: { access: 'checker-application-management' },
        loadComponent: () =>
          import('../features/checker/checker-workflow/checker-workflow.component').then(
            (m) => m.CheckerWorkflowComponent
          ),
        children: [
          { path: '', redirectTo: 'information', pathMatch: 'full' },
          {
            path: 'information',
            loadComponent: () =>
              import('../features/checker/components/checkers-applicant-review/checkers-applicant-review.component').then(
                (m) => m.CheckersApplicantReviewComponent
              ),
          },
          {
            path: 'checker-applicant-gold-verification',
            loadComponent: () =>
              import('../features/checker/components/checker-application-mgt-gold/checker-application-mgt-gold.component').then(
                (m) => m.CheckerApplicationMgtGoldComponent
              ),
          },
          {
            path: 'documents',
            loadComponent: () =>
              import('../features/checker/components/checker-application-mgt-documents/checker-application-mgt-documents.component').then(
                (m) => m.CheckerApplicationMgtDocumentsComponent
              ),
          },
          {
            path: 'verification',
            loadComponent: () =>
              import('../features/checker/components/checker-application-mgt-verification/checker-application-mgt-verification.component').then(
                (m) => m.CheckerApplicationMgtVerificationComponent
              ),
          },
          {
            path: 'history',
            loadComponent: () =>
              import('../features/checker/components/checker-application-mgt-history/checker-application-mgt-history.component').then(
                (m) => m.CheckerApplicationMgtHistoryComponent
              ),
          },
          {
            path: 'discussion',
            loadComponent: () =>
              import('../features/checker/components/checker-decision/checker-decision.component').then(
                (m) => m.CheckerDecisionComponent
              ),
          },
        ],
      },
      {
        path: 'gold-appraiser',
        canActivate: [roleGuard],
        data: { access: 'gold-appraiser' },
        children: [
          {
            path: '',
            redirectTo: 'gold-appraiser-dashboard',
            pathMatch: 'full',
          },
          {
            path: 'gold-appraiser-dashboard',
            canActivate: [roleGuard],
            data: { access: 'gold-appraiser-dashboard' },
            loadComponent: () =>
              import('../features/gold-artical/gold-artical-dashboard/gold-artical-dashboard.component').then(
                (m) => m.GoldArticalDashboardComponent
              ),
          },
          {
            path: 'gold-appraiser-form',
            canActivate: [roleGuard],
            data: { access: 'gold-appraiser-form' },
            loadComponent: () =>
              import('../features/gold-artical/gold-artical/gold-artical.component').then(
                (m) => m.GoldArticalComponent
              ),
          },
          {
            path: 'gold-appraiser-review',
            canActivate: [roleGuard],
            data: { access: 'gold-appraiser-review' },
            loadComponent: () =>
              import('../features/gold-artical/gold-artical-review/gold-artical-review.component').then(
                (m) => m.GoldArticalReviewComponent
              ),
          },
        ],
      },
      {
        path: 'kyc-verification',
        canActivate: [roleGuard],
        data: { access: 'kyc-verification' },
        loadComponent: () =>
          import('../features/kyc-verification/kyc-verification.component').then(
            (m) => m.KycVerificationComponent
          ),
      },
      {
        path: 'maker',
        canActivate: [roleGuard],
        data: { access: 'maker' },
        children: [
          {
            path: 'new-application',
            canActivate: [roleGuard],
            data: { access: 'new-application' },
            loadChildren: () =>
              import('../features/maker/new-application/new-application.routes').then(
                (m) => m.NEW_APPLICATION_ROUTES
              ),
          },
          {
            path: 'new-application/create',
            loadComponent: () =>
              import('../features/maker/new-application/components/stepper/application-stepper.component').then(
                (m) => m.ApplicationStepperComponent
              ),
          },
          {
            path: 'customer-onboarding',
            canActivate: [roleGuard],
            data: { access: 'customer-onboarding' },
            loadChildren: () =>
              import('../features/maker/customer-onboarding/customer-onboarding.routes').then(
                (m) => m.CUSTOMER_ONBOARDING_ROUTES
              ),
          },
          {
            path: 'customer-onboarding-dashboard',
            loadComponent: () =>
              import('../features/maker/customer-onboarding/customer-onboarding-dashboard/customer-onboarding-dashboard').then(
                (m) => m.CustomerOnboardingDashboardComponent
              ),
          },
          {
            path: 'customer-onboarding-form',
            loadComponent: () =>
              import('../features/maker/customer-onboarding/customer-onboarding-form/customer-onboarding-form.component').then(
                (m) => m.CustomerOnboardingFormComponent
              ),
          },
          {
            path: 'kyc-detail-form',
            loadComponent: () =>
              import('../features/maker/customer-onboarding/kyc-details/kyc-details.component').then(
                (m) => m.KycDetailsComponent
              ),
          },
        ],
      },
      {
        path: 'reports',
        canActivate: [roleGuard],
        data: { access: 'reports' },
        loadComponent: () =>
          import('../features/analytics/reports-dashboard.component').then(
            (m) => m.ReportsDashboardComponent
          ),
      },
      {
        path: 'audit-trail',
        canActivate: [roleGuard],
        data: { access: 'audit-trail' },
        loadComponent: () =>
          import('../features/analytics/audit-trail.component').then(
            (m) => m.AuditTrailComponent
          ),
      },
      {
        path: 'no-route',
        loadComponent: () =>
          import('../features/commingsoon/commingsoon.component').then(
            (m) => m.CommingsoonComponent
          ),
      },
      {
        path: 'scheme-configuration',
        canActivate: [roleGuard],
        data: { access: 'scheme-configuration' },
        loadComponent: () =>
          import('../features/schemeconfiguration/schemeconfiguration.component').then(
            (m) => m.SchemeconfigurationComponent
          ),
        children: [
          { path: '', redirectTo: 'scheme-basic-scheme', pathMatch: 'full' },
          {
            path: 'scheme-basic-scheme',
            loadComponent: () =>
              import('../features/schemeconfiguration/components/basicschemeformation/basicschemeinformation.component').then(
                (m) => m.BasicschemeinformationComponent
              ),
          },
          {
            path: 'scheme-fees-charges',
            loadComponent: () =>
              import('../features/schemeconfiguration/components/schemefeeschargesconfiguration/schemefeeschargesconfiguration.component').then(
                (m) => m.SchemeFeeschargesconfigurationComponent
              ),
          },
          {
            path: 'scheme-ltv',
            loadComponent: () =>
              import('../features/schemeconfiguration/components/ltvconfiguration/ltvconfiguration.component').then(
                (m) => m.LtvconfigurationComponent
              ),
          },
          {
            path: 'scheme-disbursement-repayment',
            loadComponent: () =>
              import('../features/schemeconfiguration/components/disbursementconfiguration/disbursementconfiguration.component').then(
                (m) => m.DisbursementconfigurationComponent
              ),
          },
          {
            path: 'scheme-documents',
            loadComponent: () =>
              import('../features/schemeconfiguration/components/documnets-configuration/documnets-configuration.component').then(
                (m) => m.DocumnetsConfigurationComponent
              ),
          },
          {
            path: 'scheme-penal-charges',
            loadComponent: () =>
              import('../features/schemeconfiguration/components/penal-configuration/penal-configuration.component').then(
                (m) => m.PenalConfigurationComponent
              ),
          },
          {
            path: 'scheme-preclosure',
            loadComponent: () =>
              import('../features/schemeconfiguration/components/preclosure-configuration/preclosure-configuration.component').then(
                (m) => m.PreclosureConfigurationComponent
              ),
          },
        ],
      },
      {
        path: 'scheme-review',
        canActivate: [roleGuard],
        data: { access: 'scheme-review' },
        loadComponent: () =>
          import('../features/schemeconfiguration/components/review-loan-scheme/review-loan-scheme.component').then(
            (m) => m.ReviewLoanSchemeComponent
          ),
      },
      {
        path: 'loan-configuration',
        canActivate: [roleGuard],
        data: { access: 'loan-configuration' },
        loadComponent: () =>
          import('../features/loanconfiguration/loanconfiguration.component').then(
            (m) => m.LoanconfigurationComponent
          ),
        children: [
          { path: '', redirectTo: 'loan-product', pathMatch: 'full' },
          {
            path: 'loan-product',
            loadComponent: () =>
              import('../features/loanconfiguration/components/basicloaninformation/basicloaninformation.component').then(
                (m) => m.BasicloaninformationComponent
              ),
          },
          {
            path: 'fees-charges',
            loadComponent: () =>
              import('../features/loanconfiguration/components/feeschargesconfiguration/feeschargesconfiguration.component').then(
                (m) => m.FeeschargesconfigurationComponent
              ),
          },
          {
            path: 'ltv',
            loadComponent: () =>
              import('../features/loanconfiguration/components/ltvconfiguration/ltvconfiguration.component').then(
                (m) => m.LtvconfigurationComponent
              ),
          },
          {
            path: 'disbursement-repayment',
            loadComponent: () =>
              import('../features/loanconfiguration/components/disbursementconfiguration/disbursementconfiguration.component').then(
                (m) => m.DisbursementconfigurationComponent
              ),
          },
          {
            path: 'documents',
            loadComponent: () =>
              import('../features/loanconfiguration/components/documnets-configuration/documnets-configuration.component').then(
                (m) => m.DocumnetsConfigurationComponent
              ),
          },
          {
            path: 'penal-charges',
            loadComponent: () =>
              import('../features/loanconfiguration/components/penal-configuration/penal-configuration.component').then(
                (m) => m.PenalConfigurationComponent
              ),
          },
          {
            path: 'preclosure',
            loadComponent: () =>
              import('../features/loanconfiguration/components/preclosure-configuration/preclosure-configuration.component').then(
                (m) => m.PreclosureConfigurationComponent
              ),
          },
        ],
      },
      {
        path: 'review-loan-scheme',
        canActivate: [roleGuard],
        data: { access: 'review-loan-scheme' },
        loadComponent: () =>
          import('../features/loanconfiguration/components/review-loan-scheme/review-loan-scheme.component').then(
            (m) => m.ReviewLoanSchemeComponent
          ),
      },
      {
        path: 'recovery-cases',
        canActivate: [roleGuard],
        data: { access: 'recovery-cases-workflow' },
        loadComponent: () =>
          import('../features/recovery/components/all-recovery-route/all-recovery-route.component').then(
            (m) => m.AllRecoveryRouteComponent
          ),
        children: [
          { path: '', redirectTo: 'all-cases', pathMatch: 'full' },
          {
            path: 'all-cases',
            canActivate: [roleGuard],
            data: { access: 'all-cases' },
            loadComponent: () =>
              import('../features/recovery/components/all-recovery/all-recovery.component').then(
                (m) => m.AllRecoveryComponent
              ),
          },
          {
            path: 'pending-cases',
            canActivate: [roleGuard],
            data: { access: 'pending-case' },
            loadComponent: () =>
              import('../features/recovery/components/all-recovery/all-recovery.component').then(
                (m) => m.AllRecoveryComponent
              ),
          },
          {
            path: 'assigned-cases',
            loadComponent: () =>
              import('../features/recovery/components/all-recovery/all-recovery.component').then(
                (m) => m.AllRecoveryComponent
              ),
          },
          {
            path: 'escalated-cases',
            loadComponent: () =>
              import('../features/recovery/components/escalated-recovery-cases/escalated-recovery-cases.component').then(
                (m) => m.EscalatedRecoveryCasesComponent
              ),
          },
          {
            path: 'closed-cases',
            loadComponent: () =>
              import('../features/recovery/components/all-recovery/all-recovery.component').then(
                (m) => m.AllRecoveryComponent
              ),
          },
        ],
      },
      {
        path: 'recovery-case-review',
        canActivate: [roleGuard],
        data: { access: 'recovery-cases-workflow' },
        loadComponent: () =>
          import('../features/recovery/components/recovery-case-review/recovery-case-review.component').then(
            (m) => m.RecoveryCaseReviewComponent
          ),
      },
      {
        path: 'recovery-case-review/:id',
        canActivate: [roleGuard],
        data: { access: 'recovery-cases-workflow' },
        loadComponent: () =>
          import('../features/recovery/components/recovery-case-review/recovery-case-review.component').then(
            (m) => m.RecoveryCaseReviewComponent
          ),
      },
      {
        path: 'collection-recovery-dashboard',
        canActivate: [roleGuard],
        data: { access: 'collection-recovery-dashboard' },
        loadComponent: () =>
          import('../features/recovery/components/collection-recovery-dashboard/collection-recovery-dashboard.component').then(
            (m) => m.CollectionRecoveryDashboardComponent
          ),
      },
      {
        path: 'officer-performance-recovery-dashboard',
        canActivate: [roleGuard],
        data: { access: 'officer-performance-recovery-dashboard' },
        loadComponent: () =>
          import('../features/recovery/components/rec-officer-performance-dtails/rec-officer-performance-dtails.component').then(
            (m) => m.RecOfficerPerformanceDtailsComponent
          ),
      },
      {
        path: 'recovery-officer-performance-dashboard',
        canActivate: [roleGuard],
        data: { access: 'recovery-officer-performance-dashboard' },
        loadComponent: () =>
          import('../features/recovery/components/rec-officer-performance-dashboard/rec-officer-performance-dashboard.component').then(
            (m) => m.RecOfficerPerformanceDashboardComponent
          ),
      },
      {
        path: 'mgr-escalation-review',
        canActivate: [roleGuard],
        data: { access: 'mgr-escalation-review' },
        loadComponent: () =>
          import('../features/recovery/components/mgr-escalation-review/mgr-escalation-review.component').then(
            (m) => m.MgrEscalationReviewComponent
          ),
      },
      {
        path: 'rec-officer-dashboard',
        canActivate: [roleGuard],
        data: { access: 'rec-officer-dashboard' },
        loadComponent: () =>
          import('../features/recovery/officer/officer-dashboard/officer-dashboard.component').then(
            (m) => m.OfficerDashboardComponent
          ),
      },
      {
        path: 'officer-rec-cases',
        canActivate: [roleGuard],
        data: { access: 'officer-rec-cases' },
        loadComponent: () =>
          import('../features/recovery/officer/recovery-cases/recovery-cases.component').then(
            (m) => m.RecoveryCasesComponent
          ),
      },
      {
        path: 'officer-my-Escalations',
        canActivate: [roleGuard],
        data: { access: 'officer-my-Escalations' },
        loadComponent: () =>
          import('../features/recovery/officer/my-escalations/my-escalations.component').then(
            (m) => m.MyEscalationsComponent
          ),
      },
      {
        path: 'officer-escalate-case',
        canActivate: [roleGuard],
        data: { access: 'officer-escalate-case' },
        loadComponent: () =>
          import('../features/recovery/officer/escalate-case-view/escalate-case-view.component').then(
            (m) => m.EscalateCaseViewComponent
          ),
      },
      {
        path: 'officer-follow-up-manager',
        canActivate: [roleGuard],
        data: { access: 'officer-follow-up-manager' },
        loadComponent: () =>
          import('../features/recovery/officer/follow-up-manager/follow-up-manager.component').then(
            (m) => m.FollowUpManagerComponent
          ),
      },
      {
        path: 'officer-case-details',
        canActivate: [roleGuard],
        data: { access: 'officer-case-details' },
        loadComponent: () =>
          import('../features/recovery/officer/case-details/case-details.component').then(
            (m) => m.CaseDetailsComponent
          ),
      },
      {
        path: 'officer-follow-up-activity-log',
        canActivate: [roleGuard],
        data: { access: 'officer-follow-up-activity-log' },
        loadComponent: () =>
          import('../features/recovery/officer/follow-up-activity-log/follow-up-activity-log.component').then(
            (m) => m.FollowUpActivityLogComponent
          ),
      },
    ],
  },
  {
    path: 'maintenance',
    component: MainLayoutComponent,
    canActivate: [authGuard, tenantWorkspaceGuard],
    children: [
      {
        path: '',
        canActivate: [roleGuard],
        data: { access: 'maintenance' },
        loadComponent: () =>
          import('../features/system-data-master/system-data-master/system-data-master.component').then(
            (m) => m.SystemDataMasterComponent
          ),
      },
      {
        path: 'branch-network/branch-registration',
        canActivate: [roleGuard],
        data: { access: 'branch-registration' },
        loadComponent: () =>
          import('../features/system-data-master/branch-network/branch-registration/branch-registration.component').then(
            (m) => m.BranchRegistrationComponent
          ),
      },
      {
        path: 'customer-master/qualification-config',
        canActivate: [roleGuard],
        data: { access: 'qualification-config' },
        children: [
          {
            path: '',
            pathMatch: 'full',
            canActivate: [qualificationEntryGuard],
            loadComponent: () =>
              import('../features/system-data-master/customer-master/qualification-config/qualification-config.component').then(
                (m) => m.QualificationConfigComponent
              ),
          },
          {
            path: 'add-qualification',
            loadComponent: () =>
              import('../features/system-data-master/customer-master/qualification-config/add-qualification-config/add-qualification-config.component').then(
                (m) => m.AddQualificationConfigComponent
              ),
          },
        ],
      },
      {
        path: 'customer-master/income-slab-config',
        canActivate: [roleGuard],
        data: { access: 'income-slab-config' },
        children: [
          {
            path: '',
            pathMatch: 'full',
            canActivate: [incomeSlabEntryGuard],
            loadComponent: () =>
              import('../features/system-data-master/customer-master/income-slab-config/income-slab-config.component').then(
                (m) => m.IncomeSlabConfigComponent
              ),
          },
          {
            path: 'add-income-slab',
            loadComponent: () =>
              import('../features/system-data-master/customer-master/income-slab-config/add-income-slab-config/add-income-slab-config.component').then(
                (m) => m.AddIncomeSlabConfigComponent
              ),
          },
        ],
      },
      {
        path: 'customer-master/name-prefix-config',
        canActivate: [roleGuard],
        data: { access: 'name-prefix-config' },
        children: [
          {
            path: '',
            pathMatch: 'full',
            canActivate: [namePrefixEntryGuard],
            loadComponent: () =>
              import('../features/system-data-master/customer-master/name-prefix-config/name-prefix-config.component').then(
                (m) => m.NamePrefixConfigComponent
              ),
          },
          {
            path: 'add-name-prefix',
            loadComponent: () =>
              import('../features/system-data-master/customer-master/name-prefix-config/add-name-prefix/add-name-prefix.component').then(
                (m) => m.AddNamePrefixComponent
              ),
          },
        ],
      },
      {
        path: 'customer-master/name-suffix-config',
        canActivate: [roleGuard],
        data: { access: 'name-suffix-config' },
        children: [
          {
            path: '',
            pathMatch: 'full',
            canActivate: [nameSuffixEntryGuard],
            loadComponent: () =>
              import('../features/system-data-master/customer-master/name-suffix-config/name-suffix-config.component').then(
                (m) => m.NameSuffixConfigComponent
              ),
          },
          {
            path: 'add-name-suffix',
            loadComponent: () =>
              import('../features/system-data-master/customer-master/name-suffix-config/add-name-suffix/add-name-suffix.component').then(
                (m) => m.AddNameSuffixComponent
              ),
          },
        ],
      },
      {
        path: 'customer-master/country-config',
        canActivate: [roleGuard],
        data: { access: 'country-config' },
        children: [
          {
            path: '',
            pathMatch: 'full',
            canActivate: [countryEntryGuard],
            loadComponent: () =>
              import('../features/system-data-master/customer-master/country-config/country-config.component').then(
                (m) => m.CountryConfigComponent
              ),
          },
          {
            path: 'add-country',
            loadComponent: () =>
              import('../features/system-data-master/customer-master/country-config/add-country/add-country.component').then(
                (m) => m.AddCountryComponent
              ),
          },
        ],
      },
      {
        path: 'customer-master/state-config',
        canActivate: [roleGuard],
        data: { access: 'state-config' },
        children: [
          {
            path: '',
            pathMatch: 'full',
            canActivate: [stateEntryGuard],
            loadComponent: () =>
              import('../features/system-data-master/customer-master/state-config/state-config.component').then(
                (m) => m.StateConfigComponent
              ),
          },
          {
            path: 'add-state',
            loadComponent: () =>
              import('../features/system-data-master/customer-master/state-config/add-state/add-state.component').then(
                (m) => m.AddStateComponent
              ),
          },
        ],
      },
      {
        path: 'customer-master/district-config',
        canActivate: [roleGuard],
        data: { access: 'district-config' },
        children: [
          {
            path: '',
            pathMatch: 'full',
            canActivate: [districtEntryGuard],
            loadComponent: () =>
              import('../features/system-data-master/customer-master/district-config/district-config.component').then(
                (m) => m.DistrictConfigComponent
              ),
          },
          {
            path: 'add-district',
            loadComponent: () =>
              import('../features/system-data-master/customer-master/district-config/add-district/add-district.component').then(
                (m) => m.AddDistrictComponent
              ),
          },
        ],
      },
      {
        path: 'customer-master/tehsil-config',
        canActivate: [roleGuard],
        data: { access: 'tehsil-config' },
        children: [
          {
            path: '',
            pathMatch: 'full',
            canActivate: [talukaEntryGuard],
            loadComponent: () =>
              import('../features/system-data-master/customer-master/tehsil-config/tehsil-config.component').then(
                (m) => m.TehsilConfigComponent
              ),
          },
          {
            path: 'add-tehsil',
            loadComponent: () =>
              import('../features/system-data-master/customer-master/tehsil-config/add-tehsil/add-tehsil.component').then(
                (m) => m.AddTehsilComponent
              ),
          },
        ],
      },
      {
        path: 'customer-master/city-village-config',
        canActivate: [roleGuard],
        data: { access: 'city-village-config' },
        children: [
          {
            path: '',
            pathMatch: 'full',
            canActivate: [cityVillageEntryGuard],
            loadComponent: () =>
              import('../features/system-data-master/customer-master/city-vilage-config/city-vilage-config.component').then(
                (m) => m.CityVilageConfigComponent
              ),
          },
          {
            path: 'add-city-village',
            loadComponent: () =>
              import('../features/system-data-master/customer-master/city-vilage-config/add-city-vilage/add-city-vilage.component').then(
                (m) => m.AddCityVilageComponent
              ),
          },
        ],
      },
      {
        path: 'customer-master/relations-config',
        canActivate: [roleGuard],
        data: { access: 'relations-config' },
        children: [
          {
            path: '',
            pathMatch: 'full',
            canActivate: [relationEntryGuard],
            loadComponent: () =>
              import('../features/system-data-master/customer-master/relations-config/relations-config.component').then(
                (m) => m.RelationsConfigComponent
              ),
          },
          {
            path: 'add-relations-list',
            loadComponent: () =>
              import('../features/system-data-master/customer-master/relations-config/add-relation-config/add-relation-config.component').then(
                (m) => m.AddRelationConfigComponent
              ),
          },
        ],
      },
      {
        path: 'customer-master/religion-config',
        canActivate: [roleGuard],
        data: { access: 'religion-config' },
        children: [
          {
            path: '',
            pathMatch: 'full',
            canActivate: [religionEntryGuard],
            loadComponent: () =>
              import('../features/system-data-master/customer-master/religion-config/religion-config.component').then(
                (m) => m.ReligionConfigComponent
              ),
          },
          {
            path: 'add-religion',
            loadComponent: () =>
              import('../features/system-data-master/customer-master/religion-config/add-religion/add-religion.component').then(
                (m) => m.AddReligionComponent
              ),
          },
        ],
      },
      {
        path: 'customer-master/caste-config',
        canActivate: [roleGuard],
        data: { access: 'caste-config' },
        children: [
          {
            path: '',
            pathMatch: 'full',
            canActivate: [casteEntryGuard],
            loadComponent: () =>
              import('../features/system-data-master/customer-master/cast-config/caste-config.component').then(
                (m) => m.CasteConfigComponent
              ),
          },
          {
            path: 'add-caste',
            loadComponent: () =>
              import('../features/system-data-master/customer-master/cast-config/add-caste/add-caste.component').then(
                (m) => m.AddCasteComponent
              ),
          },
        ],
      },
      {
        path: 'customer-master/category-config',
        canActivate: [roleGuard],
        data: { access: 'category-config' },
        children: [
          {
            path: '',
            pathMatch: 'full',
            canActivate: [categoryEntryGuard],
            loadComponent: () =>
              import('../features/system-data-master/customer-master/category-config/category-config.component').then(
                (m) => m.CategoryConfigComponent
              ),
          },
          {
            path: 'add-category',
            loadComponent: () =>
              import('../features/system-data-master/customer-master/category-config/add-category/add-category.component').then(
                (m) => m.AddCategoryComponent
              ),
          },
        ],
      },
      {
        path: 'customer-master/language-config',
        canActivate: [roleGuard],
        data: { access: 'language-config' },
        children: [
          {
            path: '',
            pathMatch: 'full',
            canActivate: [languageEntryGuard],
            loadComponent: () =>
              import('../features/system-data-master/customer-master/language-config/language-config.component').then(
                (m) => m.LanguageConfigComponent
              ),
          },
          {
            path: 'add-language',
            loadComponent: () =>
              import('../features/system-data-master/customer-master/language-config/add-language/add-language.component').then(
                (m) => m.AddLanguageComponent
              ),
          },
        ],
      },
      {
        path: 'loan-master',
        canActivate: [roleGuard],
        data: { access: 'loan-master' },
        children: [
          {
            path: '',
            pathMatch: 'full',
            canActivate: [createSectionLandingGuard()],
            children: [],
          },
          {
            path: 'loan-product-config',
            canActivate: [roleGuard],
            data: { access: 'loan-product-config' },
            children: [
              {
                path: '',
                pathMatch: 'full',
                canActivate: [loanEntryGuard],
                loadComponent: () =>
                  import('../features/system-data-master/loan-master/loan-product-config/loan-product-config.component').then(
                    (m) => m.LoanProductConfigComponent
                  ),
              },
              {
                path: 'add-loan-product',
                loadComponent: () =>
                  import('../features/system-data-master/loan-master/loan-product-config/add-loan-product/add-loan-product.component').then(
                    (m) => m.AddLoanProductComponent
                  ),
              },
            ],
          },
          {
            path: 'loan-assets-config',
            canActivate: [roleGuard],
            data: { access: 'loan-assets-config' },
            children: [
              {
                path: '',
                pathMatch: 'full',
                canActivate: [LoanAssetsEntryGuard],
                loadComponent: () =>
                  import('../features/system-data-master/loan-master/assets-config/assets-config.component').then(
                    (m) => m.AssetsConfigComponent
                  ),
              },
              {
                path: 'add-assets',
                loadComponent: () =>
                  import('../features/system-data-master/loan-master/assets-config/add-assets/add-assets.component').then(
                    (m) => m.AddAssetsComponent
                  ),
              },
            ],
          },
        ],
      },
      {
        path: 'loan-master/loan-purpose-config',
        canActivate: [roleGuard],
        data: { access: 'loan-purpose-config' },
        children: [
          {
            path: '',
            pathMatch: 'full',
            canActivate: [loanPurposeEntryGuard],
            loadComponent: () =>
              import('../features/system-data-master/loan-master/purpose-config/purpose-config.component').then(
                (m) => m.PurposeConfigComponent
              ),
          },
          {
            path: 'add-loan-purpose',
            loadComponent: () =>
              import('../features/system-data-master/loan-master/purpose-config/add-new-purpose/add-new-purpose.component').then(
                (m) => m.AddNewPurposeComponent
              ),
          },
        ],
      },
    ],
  },
  {
    path: 'staff-management',
    component: MainLayoutComponent,
    canActivate: [authGuard, tenantWorkspaceGuard, roleGuard],
    data: { access: 'staff-management' },
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'employee-registration' },
      {
        path: 'employee-registration',
        canActivate: [roleGuard],
        data: { access: 'employee-registration' },
        loadComponent: () =>
          import('../features/staff-management/employee-registration/employee-registration.component').then(
            (m) => m.EmployeeRegistrationComponent
          ),
      },
      {
        path: 'access-permission-setup',
        canActivate: [roleGuard],
        data: { access: 'access-permission-setup' },
        loadComponent: () =>
          import('../features/staff-management/access-permission-setup/access-permission-setup.component').then(
            (m) => m.AccessPermissionSetupComponent
          ),
      },
    ],
  },
  // Previous wildcard fallback (redirected unknown URLs to login page):
  // { path: '**', redirectTo: 'login' },

  // Temporary login bypass (redirect unknown URLs to dashboard for design work):
  { path: '**', redirectTo: 'dashboard' },
];
