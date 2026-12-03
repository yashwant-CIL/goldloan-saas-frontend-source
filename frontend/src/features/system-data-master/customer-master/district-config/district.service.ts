import { Injectable, computed } from '@angular/core';
import { Observable } from 'rxjs';
import { MasterBaseService, MasterFieldMapping } from '../../master-base.service';
import { District } from './district.model';

@Injectable({ providedIn: 'root' })
export class DistrictStateService extends MasterBaseService<District> {
  readonly districtRecords = this._records.asReadonly();
  readonly hasData = computed(() => this._records().length > 0);

  protected config: MasterFieldMapping<District> = {
    masterType: 'district',
    toApi: (r: Partial<District>) => ({ item_code: r.district_code ?? null, item_name: r.district_name ?? '', item_label: r.district_name ?? '', parent_code: r.state ?? null, secondary_parent_code: r.country ?? null, is_active: r.status !== false, attributes: { country: r.country ?? '', state: r.state ?? '' } }),
    fromApi: (row: Record<string, any>): District => ({ id: null, country: row['secondary_parent_code'] ?? row['attributes']?.['country'] ?? '', state: row['parent_code'] ?? row['attributes']?.['state'] ?? '', district_name: row['item_name'] ?? '', district_code: row['item_code'] ?? '', status: row['is_active'] !== false, created_by: row['created_by'], created_on: row['created_at'], last_updated_by: row['updated_by'], last_updated_on: row['updated_at'] }),
  };

  loadOnce(): Observable<District[]> {
    return this.loadOnceBase();
  }

  addDistrict(record: District): Observable<District> {
    return this.createBase(record);
  }

  updateDistrict(record: District): Observable<District> {
    return this.updateBase(record);
  }

  removeDistrict(id: number): Observable<number> {
    return this.deleteBase(id) as Observable<number>;
  }
}
