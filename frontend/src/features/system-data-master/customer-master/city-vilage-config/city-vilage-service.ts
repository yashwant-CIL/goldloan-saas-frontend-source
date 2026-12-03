import { Injectable, computed } from '@angular/core';
import { Observable } from 'rxjs';
import { MasterBaseService, MasterFieldMapping } from '../../master-base.service';
import { City } from './city-vilage.model';

@Injectable({ providedIn: 'root' })
export class CityStateService extends MasterBaseService<City> {
  readonly cityRecords = this._records.asReadonly();
  readonly hasData = computed(() => this._records().length > 0);

  protected config: MasterFieldMapping<City> = {
    masterType: 'city-village',
    toApi: (r: Partial<City>) => ({ item_code: r.pin_code ?? r.city_name ?? null, item_name: r.city_name ?? '', item_label: r.city_name ?? '', parent_code: r.tehsil ?? r.district ?? null, secondary_parent_code: r.district ?? null, is_active: r.status !== false, attributes: { country: r.country ?? '', state: r.state ?? '', district: r.district ?? '', tehsil: r.tehsil ?? '', location_type: r.location_type ?? '', pin_code: r.pin_code ?? '' } }),
    fromApi: (row: Record<string, any>): City => ({ id: null, country: row['attributes']?.['country'] ?? '', state: row['attributes']?.['state'] ?? '', district: row['secondary_parent_code'] ?? row['attributes']?.['district'] ?? '', tehsil: row['parent_code'] ?? row['attributes']?.['tehsil'] ?? '', location_type: row['attributes']?.['location_type'] ?? '', city_name: row['item_name'] ?? '', pin_code: row['attributes']?.['pin_code'] ?? row['item_code'] ?? '', status: row['is_active'] !== false, created_by: row['created_by'], created_on: row['created_at'], last_updated_by: row['updated_by'], last_updated_on: row['updated_at'] }),
  };

  loadOnce(): Observable<City[]> {
    return this.loadOnceBase();
  }

  addCity(record: City): Observable<City> {
    return this.createBase(record);
  }

  updateCity(record: City): Observable<City> {
    return this.updateBase(record);
  }

  removeCity(id: number): Observable<number> {
    return this.deleteBase(id) as Observable<number>;
  }

  deleteCity(id: number | null): Observable<number | null> {
    return this.deleteBase(id);
  }
}
