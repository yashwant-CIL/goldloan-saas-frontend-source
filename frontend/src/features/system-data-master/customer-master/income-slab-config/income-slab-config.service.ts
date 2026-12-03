import { Injectable, computed } from '@angular/core';
import { Observable } from 'rxjs';
import { MasterBaseService, MasterFieldMapping } from '../../master-base.service';
import { IncomeSlab } from './income-slab.model';

@Injectable({ providedIn: 'root' })
export class IncomeSlabStateService extends MasterBaseService<IncomeSlab> {
  readonly records = this._records.asReadonly();
  readonly hasData = computed(() => this._records().length > 0);

  protected config: MasterFieldMapping<IncomeSlab> = {
    masterType: 'income-slab',
    toApi: (r: Partial<IncomeSlab>) => ({ item_code: r.income_slab_code ?? null, item_name: r.slabLabel ?? '', item_label: r.slabLabel ?? '', parent_code: null, secondary_parent_code: null, is_active: r.status !== false, attributes: { min_income: r.min_income ?? 0, max_income: r.max_income ?? 0, incomRange: r.incomRange ?? '' } }),
    fromApi: (row: Record<string, any>): IncomeSlab => ({ id: null, slabLabel: row['item_label'] ?? row['item_name'] ?? '', income_slab_code: row['item_code'] ?? '', min_income: Number(row['attributes']?.['min_income'] ?? 0), max_income: Number(row['attributes']?.['max_income'] ?? 0), incomRange: row['attributes']?.['incomRange'] ?? '', status: row['is_active'] !== false, created_by: row['created_by'] ?? '', created_on: row['created_at'] ?? '', last_updated_by: row['updated_by'] ?? '', last_updated_on: row['updated_at'] ?? '' }),
  };

  loadOnce(): Observable<IncomeSlab[]> {
    return this.loadOnceBase();
  }

  add(record: IncomeSlab): Observable<IncomeSlab> {
    return this.createBase(record);
  }

  update(record: IncomeSlab): Observable<IncomeSlab> {
    return this.updateBase(record);
  }

  remove(id: number): Observable<number> {
    return this.deleteBase(id) as Observable<number>;
  }
}
