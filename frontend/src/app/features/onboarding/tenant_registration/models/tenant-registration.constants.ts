import { RegistrationStepMeta } from './tenant-registration.model';

export const TENANT_REGISTRATION_STEPS: RegistrationStepMeta[] = [
  {
    id: 0,
    key: 'profile',
    label: 'Tenant Profile',
    shortDescription: 'Core platform branding & deployment configuration',
    badge: 'Step 1 of 7',
  },
  {
    id: 1,
    key: 'legal',
    label: 'Legal Entity',
    shortDescription: 'Statutory legal constitution & RBI lender classification',
    badge: 'Step 2 of 7',
  },
  {
    id: 2,
    key: 'registrations',
    label: 'Registrations',
    shortDescription: 'Tax, corporate & regulatory identifiers (PAN, CIN, GSTIN)',
    badge: 'Step 3 of 7',
  },
  {
    id: 3,
    key: 'addresses',
    label: 'Addresses',
    shortDescription: 'Registered office & principal operating locations',
    badge: 'Step 4 of 7',
  },
  {
    id: 4,
    key: 'contacts',
    label: 'Key Contacts',
    shortDescription: 'Compliance, Nodal officers & grievance desk',
    badge: 'Step 5 of 7',
  },
  {
    id: 5,
    key: 'credentials',
    label: 'Super Admin',
    shortDescription: 'TENANT SUPERUSER platform access credentials',
    badge: 'Step 6 of 7',
  },
  {
    id: 6,
    key: 'review',
    label: 'Review & Submit',
    shortDescription: 'Audit parameters, preview payload & confirm onboarding',
    badge: 'Final Step',
  },
];
