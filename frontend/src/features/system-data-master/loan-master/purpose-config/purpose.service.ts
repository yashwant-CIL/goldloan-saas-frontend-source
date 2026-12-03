import { Injectable, computed } from '@angular/core';
import { Observable } from 'rxjs';
import { MasterBaseService, MasterFieldMapping } from '../../master-base.service';
import { Purpose } from './purpose.model';

@Injectable({ providedIn: 'root' })
export class PurposeStateService extends MasterBaseService<Purpose> {
  readonly purposeRecords = this._records.asReadonly();
  readonly hasData = computed(() => this._records().length > 0);

  protected config: MasterFieldMapping<Purpose> = {
    masterType: 'purpose',
    toApi: (r: Partial<Purpose>) => ({ item_code: r.purpose_code ?? null, item_name: r.purpose_name ?? '', item_label: r.purpose_label ?? r.purpose_name ?? '', parent_code: null, secondary_parent_code: null, is_active: r.status !== false, attributes: {} }),
    fromApi: (row: Record<string, any>): Purpose => ({ id: 0, purpose_name: row['item_name'] ?? '', purpose_label: row['item_label'] ?? row['item_name'] ?? '', purpose_code: row['item_code'] ?? null, status: row['is_active'] !== false, created_by: row['created_by'], created_on: row['created_at'], last_updated_by: row['updated_by'], last_updated_on: row['updated_at'] }),
  };

  loadOnce(): Observable<Purpose[]> {
    return this.loadOnceBase();
  }

  savePurpose(record: Purpose): Observable<Purpose> {
    return this.createBase(record);
  }

  updatePurpose(record: Purpose): Observable<Purpose> {
    return this.updateBase(record);
  }

  deletePurpose(id: number): Observable<number> {
    return this.deleteBase(id) as Observable<number>;
  }
}
