import { Injectable, computed } from '@angular/core';
import { Observable } from 'rxjs';
import { MasterBaseService, MasterFieldMapping } from '../../master-base.service';
import { Qualification } from './qualification-config.component';

@Injectable({ providedIn: 'root' })
export class QualificationStateService extends MasterBaseService<Qualification> {
  readonly qualificationRecords = this._records.asReadonly();
  readonly hasData = computed(() => this._records().length > 0);

  protected config: MasterFieldMapping<Qualification> = {
    masterType: 'qualification',
    toApi: (r: Partial<Qualification>) => ({ item_code: r.qualification_code ?? null, item_name: r.option_name ?? '', item_label: r.option_name ?? '', parent_code: null, secondary_parent_code: null, is_active: r.status !== false, attributes: {} }),
    fromApi: (row: Record<string, any>): Qualification => ({ id: null, option_name: row['item_name'] ?? '', qualification_code: row['item_code'] ?? '', status: row['is_active'] !== false, created_by: row['created_by'] ?? '', created_on: row['created_at'] ?? '', last_updated_by: row['updated_by'] ?? '', last_updated_on: row['updated_at'] ?? '' }),
  };

  loadOnce(): Observable<Qualification[]> {
    return this.loadOnceBase();
  }

  saveQualification(record: Qualification): Observable<Qualification> {
    return this.createBase(record);
  }

  updateQualification(record: Qualification): Observable<Qualification> {
    return this.updateBase(record);
  }

  deleteQualification(id: number): Observable<number> {
    return this.deleteBase(id) as Observable<number>;
  }
}
