import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { LoanApiService } from './loan-api.service';
import { CompleteLoanSchemePayload } from './loan-wizard-state.service';

@Injectable({
  providedIn: 'root',
})
export class LoanConfigurationService {
  private loanApi = inject(LoanApiService);

  savePenalConfiguration(payload: CompleteLoanSchemePayload): Observable<Record<string, any>> {
    return this.loanApi.saveFinalLoanScheme(payload, 'LOAN_PRODUCT');
  }

  getPenalConfiguration(): Observable<Record<string, any>> {
    return this.loanApi.listSchemes('LOAN_PRODUCT');
  }
}
