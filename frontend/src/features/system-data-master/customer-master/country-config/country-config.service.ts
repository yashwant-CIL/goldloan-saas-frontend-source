import { Injectable, computed } from '@angular/core';
import { Observable } from 'rxjs';
import { MasterBaseService, MasterFieldMapping } from '../../master-base.service';
import { Country } from './country-model';

@Injectable({ providedIn: 'root' })
export class CountryStateService extends MasterBaseService<Country> {
  readonly countryRecords = this._records.asReadonly();
  readonly hasData = computed(() => this._records().length > 0);

  protected config: MasterFieldMapping<Country> = {
    masterType: 'country',
    toApi: (r: Partial<Country>) => ({ item_code: String(r.dial_code ?? r.country_name ?? ''), item_name: r.country_name ?? '', item_label: r.country_label ?? r.country_name ?? '', parent_code: null, secondary_parent_code: null, is_active: r.status !== false, attributes: { dial_code: r.dial_code ?? null } }),
    fromApi: (row: Record<string, any>): Country => ({ id: null, country_name: row['item_name'] ?? '', country_label: row['item_label'] ?? row['item_name'] ?? '', dial_code: row['attributes']?.['dial_code'] ?? null, status: row['is_active'] !== false, created_by: row['created_by'], created_on: row['created_at'], last_updated_by: row['updated_by'], last_updated_on: row['updated_at'] }),
  };

  loadOnce(): Observable<Country[]> {
    return this.loadOnceBase();
  }

  saveCountry(record: Country): Observable<Country> {
    return this.createBase(record);
  }

  updateCountry(record: Country): Observable<Country> {
    return this.updateBase(record);
  }

  deleteCountry(id: number | null): Observable<number | null> {
    return this.deleteBase(id) as Observable<number | null>;
  }
}
