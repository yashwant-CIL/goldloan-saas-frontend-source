import { Injectable, computed } from '@angular/core';
import { Observable } from 'rxjs';
import { MasterBaseService, MasterFieldMapping } from '../../master-base.service';
import { Assets } from './assets.model';

@Injectable({ providedIn: 'root' })
export class AssetsService extends MasterBaseService<Assets> {
  readonly assetRecords = this._records.asReadonly();
  readonly hasData = computed(() => this._records().length > 0);

  protected config: MasterFieldMapping<Assets> = {
    masterType: 'assets',
    toApi: (r: Partial<Assets>) => ({ item_code: r.asset_code ?? null, item_name: r.asset_name ?? '', item_label: r.asset_label ?? r.asset_name ?? '', parent_code: r.loan_product ?? null, secondary_parent_code: r.asset_type ?? null, is_active: r.status !== false, attributes: { loan_product: r.loan_product ?? '', asset_type: r.asset_type ?? '' } }),
    fromApi: (row: Record<string, any>): Assets => ({ id: null, loan_product: row['parent_code'] ?? row['attributes']?.['loan_product'] ?? '', asset_type: row['secondary_parent_code'] ?? row['attributes']?.['asset_type'] ?? '', asset_name: row['item_name'] ?? '', asset_label: row['item_label'] ?? row['item_name'] ?? '', asset_code: row['item_code'] ?? '', status: row['is_active'] !== false, created_by: row['created_by'], created_on: row['created_at'], last_updated_by: row['updated_by'], last_updated_on: row['updated_at'] }),
  };

  loadOnce(): Observable<Assets[]> {
    return this.loadOnceBase();
  }

  addAsset(record: Assets): Observable<Assets> {
    return this.createBase(record);
  }

  updateAsset(record: Assets): Observable<Assets> {
    return this.updateBase(record);
  }

  removeAsset(id: number): Observable<number> {
    return this.deleteBase(id) as Observable<number>;
  }
}
