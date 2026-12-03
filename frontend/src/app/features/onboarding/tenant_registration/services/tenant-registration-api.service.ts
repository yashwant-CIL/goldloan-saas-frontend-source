import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { API_ENDPOINTS } from '../../../../core/api/api.config';
import { BaseApiService } from '../../../../core/api/base-api.service';
import {
  FinalTenantRegistrationPayload,
  TenantRegistrationResponseDto,
} from '../models/tenant-registration.model';

export interface RegistrationDocumentPayload {
  document_type: string;
  file_name: string;
  storage_key: string;
  mime_type?: string;
  file_size_bytes?: number;
}

@Injectable({
  providedIn: 'root',
})
export class TenantRegistrationApiService extends BaseApiService {
  protected resourcePath = API_ENDPOINTS.TENANTS.BASE;

  registerTenant(payload: FinalTenantRegistrationPayload): Observable<TenantRegistrationResponseDto> {
    const entity = payload.legal_entities?.[0];
    const rawCode =
      entity?.legal_entity_code ||
      payload.short_name ||
      payload.display_name ||
      `NBFC_${Date.now()}`;

    const sanitizedKey =
      rawCode
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 48) || `tenant_${Date.now()}`;

    const sanitizedCode =
      rawCode
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 20) || `TENANT_${Date.now()}`;

    const fullRequest = {
      ...payload,
      tenant_key: sanitizedKey,
      tenant_code: sanitizedCode,
      legal_name: entity?.legal_name || payload.display_name,
      trade_name: entity?.trade_name || payload.short_name || payload.display_name,
    };

    return this.post<Record<string, any>>(fullRequest, API_ENDPOINTS.TENANTS.REGISTER).pipe(
      map((res) => {
        const reg = res?.['registration'] ?? res;
        return {
          ...res,
          tenant_id: reg?.['id'],
          registration_id: reg?.['id'],
          tenant_code: reg?.['tenant_code'],
          tenant_key: reg?.['tenant_key'],
          display_name: reg?.['legal_name'] ?? payload.display_name,
          status: reg?.['status'],
          created_at: reg?.['created_at'],
        };
      })
    );
  }

  validateTenantName(tenantKey: string, tenantCode: string): Observable<{
    ok: boolean;
    tenant_key_available: boolean;
    tenant_code_available: boolean;
  }> {
    return this.post(
      { tenant_key: tenantKey, tenant_code: tenantCode },
      API_ENDPOINTS.TENANTS.VALIDATE_NAME
    );
  }

  getRegistration(id: string): Observable<Record<string, any>> {
    return this.get<Record<string, any>>(API_ENDPOINTS.TENANTS.REGISTRATION(id));
  }

  updateRegistration(id: string, body: Record<string, unknown>): Observable<Record<string, any>> {
    return this.put<Record<string, any>>(body, API_ENDPOINTS.TENANTS.REGISTRATION(id));
  }

  submitRegistrationForReview(id: string): Observable<Record<string, any>> {
    return this.post<Record<string, any>>({}, API_ENDPOINTS.TENANTS.REGISTRATION_SUBMIT(id));
  }

  listDocuments(id: string): Observable<Record<string, any>> {
    return this.get<Record<string, any>>(API_ENDPOINTS.TENANTS.REGISTRATION_DOCUMENTS(id));
  }

  uploadDocument(id: string, doc: RegistrationDocumentPayload): Observable<Record<string, any>> {
    return this.post<Record<string, any>>(doc, API_ENDPOINTS.TENANTS.REGISTRATION_DOCUMENTS(id));
  }

  deleteDocument(id: string, documentId: string): Observable<Record<string, any>> {
    return this.delete<Record<string, any>>(
      API_ENDPOINTS.TENANTS.REGISTRATION_DOCUMENT_BY_ID(id, documentId)
    );
  }

  verifyEmail(id: string): Observable<Record<string, any>> {
    return this.post<Record<string, any>>({}, API_ENDPOINTS.TENANTS.REGISTRATION_VERIFY_EMAIL(id));
  }

  verifyMobile(id: string): Observable<Record<string, any>> {
    return this.post<Record<string, any>>({}, API_ENDPOINTS.TENANTS.REGISTRATION_VERIFY_MOBILE(id));
  }

  getChecklist(id: string): Observable<Record<string, any>> {
    return this.get<Record<string, any>>(API_ENDPOINTS.TENANTS.REGISTRATION_CHECKLIST(id));
  }

  getSuperuserMfaStatus(id: string): Observable<Record<string, any>> {
    return this.get<Record<string, any>>(API_ENDPOINTS.TENANTS.REGISTRATION_MFA_STATUS(id));
  }

  getTenantByCode(tenantCode: string): Observable<TenantRegistrationResponseDto> {
    return this.getOne<TenantRegistrationResponseDto>(tenantCode);
  }
}
