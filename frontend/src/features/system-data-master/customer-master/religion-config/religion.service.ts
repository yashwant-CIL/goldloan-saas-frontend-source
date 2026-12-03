import { Injectable, computed } from '@angular/core';
import { Observable } from 'rxjs';
import { MasterBaseService, MasterFieldMapping } from '../../master-base.service';
import { Religion } from './religion.model';

@Injectable({ providedIn: 'root' })
export class ReligionStateService extends MasterBaseService<Religion> {
  readonly religionRecords = this._records.asReadonly();
  readonly hasData = computed(() => this._records().length > 0);

  protected config: MasterFieldMapping<Religion> = {
    masterType: 'religion',
    toApi: (r: Partial<Religion>) => ({ item_code: r.religion_code ?? null, item_name: r.religion_name ?? '', item_label: r.religion_label ?? r.religion_name ?? '', parent_code: null, secondary_parent_code: null, is_active: r.status !== false, attributes: {} }),
    fromApi: (row: Record<string, any>): Religion => ({ id: 0, religion_name: row['item_name'] ?? '', religion_label: row['item_label'] ?? row['item_name'] ?? '', religion_code: row['item_code'] ?? '', status: row['is_active'] !== false, created_by: row['created_by'], created_on: row['created_at'], last_updated_by: row['updated_by'], last_updated_on: row['updated_at'] }),
  };

  loadOnce(): Observable<Religion[]> {
    return this.loadOnceBase();
  }

  saveReligion(record: Religion): Observable<Religion> {
    return this.createBase(record);
  }

  updateReligion(record: Religion): Observable<Religion> {
    return this.updateBase(record);
  }

  deleteReligion(id: number): Observable<number> {
    return this.deleteBase(id) as Observable<number>;
  }
}
