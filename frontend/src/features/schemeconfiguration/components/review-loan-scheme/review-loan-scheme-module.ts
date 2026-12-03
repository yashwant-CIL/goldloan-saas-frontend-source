export interface LoanInfo {
  schemeName: string;
  schemeCode: string;
  productType: string;
  purpose: string;
  branchApplicability: string;
  effectiveDate: string;
  endDate: string;
  status: string;
  linkedAccountType: string;
  allowedApplicantType: string;
  autoApprovalCriteria: string;
}

export interface InterestRateInfo {
  interestRateType: unknown;
  baseInterestRate: number;
  maximumInterestRate: number;
  marginOnBaseRate: number;
  roiLinkedTo: string;
}

export interface RiskParameters {
  schemeLtv: string;
  maxDti: string;
  creditScore: string;
  riskCategory: string;
}

export interface SecurityValuation {
  goldPurity: string;
  valuationSource: string;
  hallmarkRequired: 'Yes' | 'No';
  maxOrnamentCount: string;
}

export interface Disbursement {
  mode: string;
  timeline: string;
}

export interface Repayment {
  mode: string;
  collection: string;
}

export interface Schedule {
  dueDate: string;
  firstEmi: string;
}

export interface PenalSettings {
  penalInterest: string;
  gracePeriod: string;
  chequeBounce: string;
}

export interface PreclosurePolicy {
  allowed: boolean;
  lockInPeriod: string;
  preclosureCharge: string;
}

export interface InterestRateSlab {
  tenure: string;
  rate: string;
  applicability: string;
}

export interface ChargeTableRow {
  chargeName: string;
  type: string;
  basis: string;
  value: string;
  applicability: string;
  waiver: boolean;
}

export interface CalculationPosting {
  interestCalculationMetod: string;
  interestPstingFriquency: string;
}
