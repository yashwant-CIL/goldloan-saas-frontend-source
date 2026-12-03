import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';
import {
  ChargeItem,
  CompleteLoanSchemePayload,
  DisbursementPayload,
  DocumentsPayload,
  LoanConfigurationFirstPagePayload,
  LtvConfigurationPayload,
  PenalConfigurationData,
  PreclosurePayload,
} from '../../loanconfiguration/services/loan-wizard-state.service';

@Injectable({
  providedIn: 'root',
})
export class SchemeWizardStateService {
  private readonly STORAGE_KEY = 'mulyank_scheme_wizard_state';
  private platformId = inject(PLATFORM_ID);

  private wizardStateSubject = new BehaviorSubject<CompleteLoanSchemePayload>(this.loadInitialState());
  public wizardState$ = this.wizardStateSubject.asObservable();

  private loadInitialState(): CompleteLoanSchemePayload {
    if (isPlatformBrowser(this.platformId)) {
      const savedState = localStorage.getItem(this.STORAGE_KEY);
      if (savedState) {
        try {
          return JSON.parse(savedState);
        } catch {
          // Ignore malformed draft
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

  public setBasicInformationData(data: LoanConfigurationFirstPagePayload) {
    const newState = { ...this.wizardStateSubject.getValue(), basicInformation: data };
    this.wizardStateSubject.next(newState);
    this.persist(newState);
  }

  public setFeesChargesData(data: ChargeItem[]) {
    const newState = { ...this.wizardStateSubject.getValue(), feesCharges: data };
    this.wizardStateSubject.next(newState);
    this.persist(newState);
  }

  public setLtvConfigurationData(data: LtvConfigurationPayload) {
    const newState = { ...this.wizardStateSubject.getValue(), ltvConfiguration: data };
    this.wizardStateSubject.next(newState);
    this.persist(newState);
  }

  public setDisbursementRepaymentData(data: DisbursementPayload) {
    const newState = { ...this.wizardStateSubject.getValue(), disbursementRepayment: data };
    this.wizardStateSubject.next(newState);
    this.persist(newState);
  }

  public setDocumentsData(data: DocumentsPayload) {
    const newState = { ...this.wizardStateSubject.getValue(), documents: data };
    this.wizardStateSubject.next(newState);
    this.persist(newState);
  }

  public setPenalInformationData(data: PenalConfigurationData) {
    const newState = { ...this.wizardStateSubject.getValue(), penalInformation: data };
    this.wizardStateSubject.next(newState);
    this.persist(newState);
  }

  public setPreclosureData(data: PreclosurePayload) {
    const newState = { ...this.wizardStateSubject.getValue(), preclosure: data };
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

  public getPreclosureData(): PreclosurePayload | null {
    return this.wizardStateSubject.getValue().preclosure;
  }

  public getFullPayload(): CompleteLoanSchemePayload {
    return this.wizardStateSubject.getValue();
  }
}

