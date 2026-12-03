import { Injectable, computed } from '@angular/core';
import { Observable } from 'rxjs';
import { MasterBaseService, MasterFieldMapping } from '../../master-base.service';
import { Tehsil } from './tehsil.model';

@Injectable({ providedIn: 'root' })
export class TehsilStateService extends MasterBaseService<Tehsil> {
  readonly tehsilRecords = this._records.asReadonly();
  readonly hasData = computed(() => this._records().length > 0);

  protected config: MasterFieldMapping<Tehsil> = {
    masterType: 'tehsil',
    toApi: (r: Partial<Tehsil>) => ({ item_code: r.tehsil_code ?? null, item_name: r.tehsil_name ?? '', item_label: r.tehsil_name ?? '', parent_code: r.district ?? null, secondary_parent_code: r.state ?? null, is_active: r.status !== false, attributes: { country: r.country ?? '', state: r.state ?? '', district: r.district ?? '' } }),
    fromApi: (row: Record<string, any>): Tehsil => ({ id: 0, country: row['attributes']?.['country'] ?? '', state: row['secondary_parent_code'] ?? row['attributes']?.['state'] ?? '', district: row['parent_code'] ?? row['attributes']?.['district'] ?? '', tehsil_name: row['item_name'] ?? '', tehsil_code: row['item_code'] ?? '', status: row['is_active'] !== false, created_by: row['created_by'], created_on: row['created_at'], last_updated_by: row['updated_by'], last_updated_on: row['updated_at'] }),
  };

  loadOnce(): Observable<Tehsil[]> {
    return this.loadOnceBase();
  }

  addTehsil(record: Tehsil): Observable<Tehsil> {
    return this.createBase(record);
  }

  updateTehsil(record: Tehsil): Observable<Tehsil> {
    return this.updateBase(record);
  }

  removeTehsil(id: number): Observable<number> {
    return this.deleteBase(id) as Observable<number>;
  }
}
