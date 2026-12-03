import { Injectable, computed } from '@angular/core';
import { Observable } from 'rxjs';
import { MasterBaseService, MasterFieldMapping } from '../../master-base.service';
import { NamePrefix } from './name-prefix.model';

@Injectable({ providedIn: 'root' })
export class NamePrefixStateService extends MasterBaseService<NamePrefix> {
  readonly namePrefixRecords = this._records.asReadonly();
  readonly hasData = computed(() => this._records().length > 0);

  protected config: MasterFieldMapping<NamePrefix> = {
    masterType: 'name-prefix',
    toApi: (r: Partial<NamePrefix>) => ({ item_code: r.name_prefix_code ?? null, item_name: r.option_name ?? '', item_label: r.option_name ?? '', parent_code: null, secondary_parent_code: null, is_active: r.status !== false, attributes: {} }),
    fromApi: (row: Record<string, any>): NamePrefix => ({ id: null, option_name: row['item_name'] ?? '', name_prefix_code: row['item_code'] ?? '', status: row['is_active'] !== false, created_by: row['created_by'] ?? '', created_on: row['created_at'] ?? '', last_updated_by: row['updated_by'] ?? '', last_updated_on: row['updated_at'] ?? '' }),
  };

  loadOnce(): Observable<NamePrefix[]> {
    return this.loadOnceBase();
  }

  saveNamePrefix(record: NamePrefix): Observable<NamePrefix> {
    return this.createBase(record);
  }

  updateNamePrefix(record: NamePrefix): Observable<NamePrefix> {
    return this.updateBase(record);
  }

  deleteNamePrefix(id: number): Observable<number> {
    return this.deleteBase(id) as Observable<number>;
  }
}
