import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { LoanApiService } from '../../loanconfiguration/services/loan-api.service';
import { CompleteLoanSchemePayload } from '../../loanconfiguration/services/loan-wizard-state.service';

@Injectable({
  providedIn: 'root',
})
export class LoanConfigurationService {
  private loanApi = inject(LoanApiService);

  saveSchemeConfiguration(payload: CompleteLoanSchemePayload): Observable<Record<string, any>> {
    return this.loanApi.saveFinalLoanScheme(payload, 'LOAN_SCHEME');
  }

  listSchemeConfigurations(): Observable<Record<string, any>> {
    return this.loanApi.listSchemes('LOAN_SCHEME');
  }
}
