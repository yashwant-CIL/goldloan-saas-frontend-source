import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { API_ENDPOINTS } from '../../app/core/api/api.config';
import {
  AddressDetails,
  bankDetails,
  ChannelInformation,
  ContactDetails,
  EmploymentInformation,
  FinanceInformation,
  IdentityVerificationType,
  LoanRequestDetails,
  Note,
  PersonalInformation,
} from '../../features/maker/customer-onboarding/onboarding-model';

export interface GoldRate {
  id: string;
  date: string;
  rate24K: number;
  rate22K: number;
  rate18K: number;
  rate20K?: number;
  currency?: string;
}

export interface CustomerLoanTypeData {
  productType?: string | null;
  loanPurpose?: string | null;
  loanAmount?: number | null;
  tenure?: string | null;
  branch?: string | null;
}

export interface CustomerPayload {
  customerId: string;
  applicationType?: string;
  [key: string]: any;
}

export interface Customer extends CustomerPayload {
  id: string;
}

export interface CustomerDashboardSummary {
  total: number;
  pendingReview: number;
  inReview: number;
  approved: number;
  rejected: number;
}

export interface CustomerListResponse {
  customers: Customer[];
  summary: CustomerDashboardSummary;
}

export interface LoanPayload {
  id?: string;
  customerId?: string | number | null;
  applicationType?: string;
  name?: string;
  pan?: string;
  aadhaar?: string;
  kycStatus?: string;
  priority?: string;
  customerType?: string;
  assignedStaffName?: string;
  assignedStaffRole?: string;
  requestedAmount?: number;
  personalInformation?: PersonalInformation | null;
  contactInformation?: ContactDetails | null;
  addressDetails?: AddressDetails | null;
  bankDetails?: bankDetails | null;
  employmentInformation?: EmploymentInformation | null;
  financeInformation?: FinanceInformation | null;
  loanRequestDetails?: LoanRequestDetails | null;
  channelInformation?: ChannelInformation | null;
  identityVerification?: IdentityVerificationType | null;
  note?: Note;
  loanTypes?: CustomerLoanTypeData | null;
  loanDetails?: any;
  nominees?: any[];
  guarantors?: any[];
  goldDetails?: any;
  goldArticles?: any[];
  appraiserDetails?: any;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: any;
}

export interface AppraiserLookupResult {
  appraiserId: string;
  firstName: string;
  middleName: string;
  lastName: string;
  Designation: string;
  contact: string;
  experience: string;
  certification: string;
  email?: string;
  memberId?: string;
}

@Injectable({
  providedIn: 'root',
})
export class CustomerService {
  private http = inject(HttpClient);

  createCustomer(payload: CustomerPayload): Observable<Customer> {
    return this.http.post<any>(API_ENDPOINTS.CUSTOMERS.BASE, payload).pipe(
      map((res) => (res?.customer ?? res) as Customer),
    );
  }

  listCustomers(filters?: { status?: string; search?: string; customerId?: string }): Observable<CustomerListResponse> {
    let params = new HttpParams();
    if (filters?.status && filters.status !== 'all') params = params.set('status', filters.status);
    if (filters?.search?.trim()) params = params.set('search', filters.search.trim());
    if (filters?.customerId?.trim()) params = params.set('customerId', filters.customerId.trim());

    return this.http.get<any>(API_ENDPOINTS.CUSTOMERS.BASE, { params }).pipe(
      map((res) => ({
        customers: Array.isArray(res?.customers) ? res.customers : Array.isArray(res) ? res : [],
        summary: res?.summary ?? { total: 0, pendingReview: 0, inReview: 0, approved: 0, rejected: 0 },
      })),
    );
  }

  getCustomer(id: string | null | number): Observable<LoanPayload[]> {
    const lookup = id != null ? String(id).trim() : '';
    if (!lookup) {
      return this.listCustomers().pipe(map((res) => res.customers as LoanPayload[]));
    }
    const params = new HttpParams().set('customerId', lookup);
    return this.http.get<any>(API_ENDPOINTS.CUSTOMERS.BASE, { params }).pipe(
      map((res) => (Array.isArray(res?.customers) ? res.customers : Array.isArray(res) ? res : [])),
    );
  }

  getnewApplicationCustomer(id: string | null | number): Observable<LoanPayload[]> {
    return this.getCustomer(id);
  }

  updateCustomer(id: string | undefined, data: Record<string, any>): Observable<LoanPayload> {
    const lookup = id ? String(id).trim() : '';
    return this.http.patch<any>(API_ENDPOINTS.CUSTOMERS.BY_LOOKUP(lookup), data).pipe(
      map((res) => (res?.customer ?? res) as LoanPayload),
    );
  }

  getLoadLoanType(id: string | null): Observable<CustomerLoanTypeData> {
    if (id) {
      return this.getCustomer(id).pipe(
        map((list) => {
          const found = list[0];
          if (found?.loanTypes) return found.loanTypes;
          return {
            productType: found?.loanRequestDetails?.productType ?? 'Gold Loan',
            loanPurpose: found?.loanRequestDetails?.purpose ?? '',
            loanAmount: found?.loanRequestDetails?.requestedAmount ?? null,
            branch: found?.channelInformation?.branch ?? '',
          };
        }),
      );
    }
    return this.http.get<any>(API_ENDPOINTS.LOAN_SCHEMES.BASE).pipe(
      map((res) => {
        const schemes = Array.isArray(res?.schemes) ? res.schemes : [];
        const first = schemes[0];
        return {
          productType: first?.basicInformation?.basicInfo?.loanType ?? 'Gold Loan',
          loanPurpose: first?.basicInformation?.basicInfo?.loanPurpose ?? 'Personal Use',
          loanAmount: Number(first?.basicInformation?.configuration?.minLoanAmount ?? 0) || null,
          branch: Array.isArray(first?.basicInformation?.basicInfo?.branchApplicability)
            ? first.basicInformation.basicInfo.branchApplicability[0]
            : '',
        };
      }),
    );
  }

  verifyProfile(identifier: string, field: string): Observable<any[]> {
    const params = new HttpParams()
      .set('field', field || 'pan')
      .set('identifier', identifier?.trim() ?? '');
    return this.http.get<any>(API_ENDPOINTS.CUSTOMERS.VERIFY_PROFILE, { params }).pipe(
      map((res) => (Array.isArray(res?.profiles) ? res.profiles : Array.isArray(res) ? res : [])),
    );
  }

  getProfileByAadhaar(aadhaar: string | number): Observable<any[]> {
    return this.verifyProfile(String(aadhaar), 'aadhaar');
  }

  getAppraiserById(id: string): Observable<AppraiserLookupResult | undefined> {
    const params = new HttpParams().set('search', id?.trim() ?? '');
    return this.http.get<any>(API_ENDPOINTS.MEMBERS.SEARCH_EMPLOYEES, { params }).pipe(
      map((res) => {
        const list = Array.isArray(res?.employees) ? res.employees : [];
        const needle = (id ?? '').trim().toLowerCase();
        const match =
          list.find(
            (e: any) =>
              String(e.employeeCode ?? e.employee_code ?? '').toLowerCase() === needle ||
              String(e.id ?? '').toLowerCase() === needle ||
              String(e.username ?? '').toLowerCase() === needle,
          ) ?? list[0];
        if (!match) return undefined;
        const nameParts = String(match.fullName ?? match.displayName ?? match.display_name ?? '').trim().split(/\s+/);
        return {
          memberId: match.id,
          appraiserId: match.employeeCode ?? match.employee_code ?? match.username ?? id,
          firstName: match.firstName ?? match.first_name ?? nameParts[0] ?? 'Valuer',
          middleName: match.middleName ?? match.middle_name ?? '',
          lastName: match.lastName ?? match.last_name ?? nameParts.slice(1).join(' ') ?? '',
          Designation: match.designation ?? match.role ?? 'Gold Valuer',
          contact: match.mobile ?? match.phone ?? '',
          experience: match.experience ?? '5 Years',
          certification: match.certification ?? 'IBBI / IGI Certified',
          email: match.email ?? '',
        };
      }),
    );
  }

  updateKycStatus(lookup: string, payload: Record<string, any>): Observable<Customer> {
    return this.http.post<any>(API_ENDPOINTS.CUSTOMERS.KYC_STATUS(lookup), payload).pipe(
      map((res) => (res?.customer ?? res) as Customer),
    );
  }

  getGoldRate(): Observable<GoldRate[]> {
    return this.http.get<any>(API_ENDPOINTS.GOLD_RATES.LATEST).pipe(
      map((res) => {
        if (Array.isArray(res?.goldRates) && res.goldRates.length > 0) {
          return res.goldRates as GoldRate[];
        }
        return res?.latest ? [res.latest as GoldRate] : [];
      }),
    );
  }
}
