import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { AadhaarData, KycResponse, PANData } from '../onboarding-model';
import { CustomerService } from '../../../../shared/services/customer.service';

@Injectable({
  providedIn: 'root',
})
export class KycService {
  private customerService = inject(CustomerService);

  verifyAadhaar(aadhaar: number | string): Observable<KycResponse<AadhaarData>> {
    const ident = String(aadhaar ?? '').trim();
    return this.customerService.verifyProfile(ident, 'aadhaar').pipe(
      map((profiles) => {
        const p = profiles?.[0];
        if (!p) {
          return {
            success: false,
            data: { name: '', maskedAadhaar: undefined },
          };
        }
        const holder =
          p?.identityVerification?.aadhaar?.holderName ||
          [p?.personalInformation?.first_name, p?.personalInformation?.sur_name]
            .filter(Boolean)
            .join(' ');
        return {
          success: true,
          data: {
            name: holder,
            maskedAadhaar: Number(ident) || undefined,
          },
        };
      }),
    );
  }

  verifyPan(pan: string): Observable<KycResponse<PANData>> {
    const ident = String(pan ?? '').trim().toUpperCase();
    return this.customerService.verifyProfile(ident, 'pan').pipe(
      map((profiles) => {
        const p = profiles?.[0];
        if (!p) {
          return { success: false, data: { name: '' } };
        }
        const holder =
          p?.identityVerification?.pan?.holderName ||
          [p?.personalInformation?.first_name, p?.personalInformation?.sur_name]
            .filter(Boolean)
            .join(' ');
        return {
          success: true,
          data: { name: holder.toUpperCase() },
        };
      }),
    );
  }
}
