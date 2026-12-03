import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';

export interface SlabPayload {
  id: number;
  tenure: string;
  interestRate: string;
}

export interface BasicInfoPayload {
  loanType: string;
  loanSchemeName: string;
  loanProductCode: string;
  loanProductType: string;
  branchApplicability: string[];
  effectiveDate: string;
  endDate?: string;
  activeStatus: boolean;
  linkedAccountType: string;
  allowedApplicantType: string;
  autoApprovalCriteria?: string;
}

export interface ConfigurationPayload {
  minLoanAmount: number | string;
  maxLoanAmount: number | string;
  minTenure: number | string;
  maxTenure: number | string;
  interestRateType: string;
  baseInterestRate: number | string;
  maxInterestRate: number | string;
  roiLinkedTo?: string;
  marginOnBaseRate?: number | string;
  calculationMethod: string;
  postingFrequency: string;
}

export interface PenalSlabPayload {
  id: string;
  name: string;
  code: string;
  loanTypes: string[];
  overdueRange: string;
  amountRange: string;
  interestRate: string;
  interestType: string;
  compounding: string;
}

export interface PenalConfigurationData {
  general: unknown;
  overdue: unknown;
  legal: unknown;
  collection: unknown;
  chequeBounce: unknown;
  slabs: PenalSlabPayload[];
}

export interface ChargeItem {
  id: number;
  name: string;
  type: string;
  basis: string;
  value: string;
  range: string;
  applicability: string;
  waiverMode: string;
  waiverType: string;
  waiverLimit: string;
  gst: string;
}

export interface LtvConfigurationPayload {
  schemeLtv: string;
  creditScore: string | null;
  dti: string;
  riskCategory: string;
  goldPurity: string | null;
  hallmarkRequired: string | null;
  maxOrnament: string;
  goldRateSource: string | null;
  valuationSource: string | null;
  rateBasis: string | null;
  avgPeriod: string;
  revaluation: boolean;
  insuranceRequired: boolean;
  insurancePremium: string;
  insuranceProvider: string | null;
}

export interface DisbursementPayload {
  loanDisbursementMode: string;
  disbursementAccountType: string;
  disbursementTimeline: string;
  repaymentMode: string;
  emiCollectionMode: string;
  emiDueDate: string;
}

export interface DocumentItem {
  key: string;
  label: string;
  required: boolean;
  value: boolean;
}

export interface DocumentsPayload {
  sections: Record<string, DocumentItem[]>;
  formValue: Record<string, unknown>;
}

export interface PreclosureBasicPolicy {
  enablePreclosure: boolean;
  lockInBasedOn: string;
  lockInType: string;
  lockInValue: string;
  minimumNotice: string;
  allowedOnOverdue: boolean;
  remarks: string;
}

export interface PreclosureChargeConfig {
  chargeType: string;
  chargeBasedOn: string;
  chargeValue: string;
  minCharge: string;
  maxCharge: string;
  applyGst: boolean;
  gstPercentage: string;
}

export interface PreclosurePayload {
  basicPolicy: PreclosureBasicPolicy | null;
  chargeConfig: PreclosureChargeConfig | null;
  waiverSettings: unknown;
  partialPreclosure: unknown;
}

// Ensure ALL data points from the first page are kept here
export interface LoanConfigurationFirstPagePayload {
  basicInfo: BasicInfoPayload | null;
  configuration: ConfigurationPayload | null;
  slabs: SlabPayload[];
}

export interface CompleteLoanSchemePayload {
  id?: string;
  basicInformation: LoanConfigurationFirstPagePayload | null;
  feesCharges: ChargeItem[] | null;
  ltvConfiguration: LtvConfigurationPayload | null;
  disbursementRepayment: DisbursementPayload | null;
  documents: DocumentsPayload | null;
  penalInformation: PenalConfigurationData | null;
  preclosure: PreclosurePayload | null;
}

@Injectable({
  providedIn: 'root',
})
export class LoanWizardStateService {
  private readonly STORAGE_KEY = 'mulyank_loan_wizard_state';

  private platformId = inject(PLATFORM_ID);

  // This holds the entirety of the state across all pages of the wizard.
  // Using BehaviorSubject to allow components to reactively subscribe.
  private wizardStateSubject = new BehaviorSubject<CompleteLoanSchemePayload>(
    this.loadInitialState(),
  );

  public wizardState$ = this.wizardStateSubject.asObservable();

  constructor() {}

  private loadInitialState(): CompleteLoanSchemePayload {
    if (isPlatformBrowser(this.platformId)) {
      const savedState = localStorage.getItem(this.STORAGE_KEY);
      if (savedState) {
        try {
          return JSON.parse(savedState);
        } catch (e) {
          console.error('Error parsing saved wizard state:', e);
        }
      }
    }
    return {
      basicInformation: null,
      feesCharges: null,
      ltvConfiguration: null,
      disbursementRepayment: null,
      documents: null,
      penalInformation: null,
      preclosure: null,
    };
  }

  private persist(state: CompleteLoanSchemePayload) {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(state));
    }
  }

  public clearStorage() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.STORAGE_KEY);
    }
    this.wizardStateSubject.next({
      basicInformation: null,
      feesCharges: null,
      ltvConfiguration: null,
      disbursementRepayment: null,
      documents: null,
      penalInformation: null,
      preclosure: null,
    });
  }

  // Update each method to call persist()
  public setBasicInformationData(data: LoanConfigurationFirstPagePayload) {
    const currentState = this.wizardStateSubject.getValue();
    const newState = { ...currentState, basicInformation: data };
    this.wizardStateSubject.next(newState);
    this.persist(newState);
  }

  public setFeesChargesData(data: ChargeItem[]) {
    const currentState = this.wizardStateSubject.getValue();
    const newState = { ...currentState, feesCharges: data };
    this.wizardStateSubject.next(newState);
    this.persist(newState);
  }

  public setLtvConfigurationData(data: LtvConfigurationPayload) {
    const currentState = this.wizardStateSubject.getValue();
    const newState = { ...currentState, ltvConfiguration: data };
    this.wizardStateSubject.next(newState);
    this.persist(newState);
  }

  public setDisbursementRepaymentData(data: DisbursementPayload) {
    const currentState = this.wizardStateSubject.getValue();
    const newState = { ...currentState, disbursementRepayment: data };
    this.wizardStateSubject.next(newState);
    this.persist(newState);
  }

  public setDocumentsData(data: DocumentsPayload) {
    const currentState = this.wizardStateSubject.getValue();
    const newState = { ...currentState, documents: data };
    this.wizardStateSubject.next(newState);
    this.persist(newState);
  }

  public setPenalInformationData(data: PenalConfigurationData) {
    const currentState = this.wizardStateSubject.getValue();
    const newState = { ...currentState, penalInformation: data };
    this.wizardStateSubject.next(newState);
    this.persist(newState);
  }

  public getBasicInformationData(): LoanConfigurationFirstPagePayload | null {
    return this.wizardStateSubject.getValue().basicInformation;
  }

  public getFeesChargesData(): ChargeItem[] | null {
    return this.wizardStateSubject.getValue().feesCharges;
  }

  public getLtvConfigurationData(): LtvConfigurationPayload | null {
    return this.wizardStateSubject.getValue().ltvConfiguration;
  }

  public getDisbursementRepaymentData(): DisbursementPayload | null {
    return this.wizardStateSubject.getValue().disbursementRepayment;
  }

  public getDocumentsData(): DocumentsPayload | null {
    return this.wizardStateSubject.getValue().documents;
  }

  public getPenalInformationData(): PenalConfigurationData | null {
    return this.wizardStateSubject.getValue().penalInformation ?? null;
  }

  public setPreclosureData(data: PreclosurePayload) {
    const currentState = this.wizardStateSubject.getValue();
    const newState = { ...currentState, preclosure: data };
    this.wizardStateSubject.next(newState);
    this.persist(newState);
  }

  public getPreclosureData(): PreclosurePayload | null {
    return this.wizardStateSubject.getValue().preclosure;
  }

  /**
   * Retrieves the full payload, useful for final submission
   */
  public getFullPayload(): CompleteLoanSchemePayload {
    return this.wizardStateSubject.getValue();
  }
}
