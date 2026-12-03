import { Injectable, computed } from '@angular/core';
import { Observable } from 'rxjs';
import { MasterBaseService, MasterFieldMapping } from '../../master-base.service';
import { NameSuffix } from './name-suffix.model';

@Injectable({ providedIn: 'root' })
export class NameSuffixStateService extends MasterBaseService<NameSuffix> {
  readonly nameSuffixRecords = this._records.asReadonly();
  readonly hasData = computed(() => this._records().length > 0);

  protected config: MasterFieldMapping<NameSuffix> = {
    masterType: 'name-suffix',
    toApi: (r: Partial<NameSuffix>) => ({ item_code: r.name_suffix_code ?? null, item_name: r.option_name ?? '', item_label: r.option_name ?? '', parent_code: null, secondary_parent_code: null, is_active: r.status !== false, attributes: {} }),
    fromApi: (row: Record<string, any>): NameSuffix => ({ id: null, option_name: row['item_name'] ?? '', name_suffix_code: row['item_code'] ?? '', status: row['is_active'] !== false, created_by: row['created_by'] ?? '', created_on: row['created_at'] ?? '', last_updated_by: row['updated_by'] ?? '', last_updated_on: row['updated_at'] ?? '' }),
  };

  loadOnce(): Observable<NameSuffix[]> {
    return this.loadOnceBase();
  }

  saveNameSuffix(record: NameSuffix): Observable<NameSuffix> {
    return this.createBase(record);
  }

  updateNameSuffix(record: NameSuffix): Observable<NameSuffix> {
    return this.updateBase(record);
  }

  deleteNameSuffix(id: number): Observable<number> {
    return this.deleteBase(id) as Observable<number>;
  }
}
