export interface AadhaarData {
  name: string;
  maskedAadhaar?: number; // optional, can be undefined
}

export interface PANData {
  name: string;
  maskedAadhaar?: number;
}

export interface KycResponse<T> {
  success: boolean;
  data: T;
}
export interface IdentityVerificationType {
  aadhaar?: {
    number: string | null | undefined;
    verified: string;
    holderName?: string | null | undefined;
  };
  pan?: {
    number: string | null | undefined;
    verified: boolean;
    holderName?: string | null | undefined;
  } | null;
}

// Address
export type AddressType = 'BUSINESS' | 'OFFICE' | 'BRANCH' | 'WAREHOUSE';
export interface Address {
  type?: string | null | undefined;
  addressLine1: string | null | undefined;
  addressLine2: string | null | undefined;
  city: string | null | undefined;
  district: string | null | undefined;
  state: string | null | undefined;
  country: string | null | undefined;
  pincode: unknown;
  landmark: string | null | undefined;
}

export interface BankDetail {
  type?: string | null | undefined;
  bank_account_number: string;
  ifsc_code: string | null | undefined;
  bank_name: string | null | undefined;
  branch_name: string | null | undefined;
  account_holder_name: string | null | undefined;
  account_type: string | null | undefined;
}

export interface PersonalInformation {
  first_name?: string | null | undefined;
  sur_name: string;
  fathers_name: string | null | undefined;
  mothers_name: string | null | undefined;
  gender: string | null | undefined;
  dob: string | null | undefined;
  age: number | string | null | undefined;
  marital_status: unknown | string | null | undefined;
  occupation_type: string | null | undefined;
}

export interface bankDetails {
  primaryBank?: BankDetail | null;
  additionalBanks?: BankDetail[] | [];
}

// KYC Address Details
export interface AddressDetails {
  currentAddress: Address | null;
  permanentAddress: Address | null;
  currentSameAsPermanent: boolean;
  additionalAddresses: Address[] | [];
}

export interface ContactDetails {
  mobileNumber: string | null | undefined;
  alternateMobile: string | null | undefined;
  email: string | null | undefined;
}

export interface EmploymentInformation {
  occupation_type?: string | null;
  occupation?: string | null;
  company_name?: string | null;
  designation?: string | null;
  total_experience?: string | number | null;
  education_qualification?: string | null;
}

export interface LoanRequestDetails {
  productType: string | null;
  requestedAmount: number | null;
  tenurePreference: number | null;
  purpose: string | null;
  pslApplicable: boolean;
}

export interface FinanceInformation {
  grossMonthlyIncome: number | string | null;
  otherMonthlyIncome: number | string | null;
  totalMonthlyIncome: number | string | null;
  totalMonthlyExpenses: number | string | null;
  existingLoan: number | string | null; // 1 = Yes, 0 = No
  existingLoanEMI: number | string | null;
  existingLoanDuration: number | string | null; // in months
}

export interface ChannelInformation {
  source: string | null;
  branch: string | null;
  // priority?: string | null; // keep if you enable later
}
export interface Note {
  note: string;
}

export interface KycData {
  identityVerification?: IdentityVerificationType | null | undefined;
  personalInformation?: PersonalInformation | null | undefined;
  addressDetails?: AddressDetails | null | undefined;
  bankDetails?: bankDetails | null | undefined;
  contactInformation?: ContactDetails | null | undefined;
  employmentInformation?: EmploymentInformation | null | undefined;
  loanRequestDetails?: LoanRequestDetails | null | undefined;
  financeInformation?: FinanceInformation | null | undefined;
  channelInformation?: ChannelInformation | null | undefined;
  note?: Note;
}

export interface FormState {
  customer_onboarding: KycData | null | undefined;
}
