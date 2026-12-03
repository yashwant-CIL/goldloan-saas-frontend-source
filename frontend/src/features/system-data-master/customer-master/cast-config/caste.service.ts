import { Injectable, computed } from '@angular/core';
import { Observable } from 'rxjs';
import { MasterBaseService, MasterFieldMapping } from '../../master-base.service';
import { Caste } from './caste.model';

@Injectable({ providedIn: 'root' })
export class CasteStateService extends MasterBaseService<Caste> {
  readonly records = this._records.asReadonly();
  readonly hasData = computed(() => this._records().length > 0);

  protected config: MasterFieldMapping<Caste> = {
    masterType: 'caste',
    toApi: (r: Partial<Caste>) => ({ item_code: r.caste_code ?? null, item_name: r.caste ?? '', item_label: r.caste ?? '', parent_code: r.religion ?? null, secondary_parent_code: null, is_active: r.status !== false, attributes: { religion: r.religion ?? '' } }),
    fromApi: (row: Record<string, any>): Caste => ({ id: null, religion: row['parent_code'] ?? row['attributes']?.['religion'] ?? '', caste: row['item_name'] ?? '', caste_code: row['item_code'] ?? '', status: row['is_active'] !== false, created_by: row['created_by'], created_on: row['created_at'], last_updated_by: row['updated_by'], last_updated_on: row['updated_at'] }),
  };

  loadOnce(): Observable<Caste[]> {
    return this.loadOnceBase();
  }

  saveCaste(record: Caste): Observable<Caste> {
    return this.createBase(record);
  }

  updateCaste(record: Caste): Observable<Caste> {
    return this.updateBase(record);
  }

  removeCaste(id: number): Observable<number> {
    return this.deleteBase(id) as Observable<number>;
  }
}
