import { Injectable, computed } from '@angular/core';
import { Observable } from 'rxjs';
import { MasterBaseService, MasterFieldMapping } from '../../master-base.service';
import { State } from './state.model';

@Injectable({ providedIn: 'root' })
export class StateStateService extends MasterBaseService<State> {
  readonly stateRecords = this._records.asReadonly();
  readonly hasData = computed(() => this._records().length > 0);

  protected config: MasterFieldMapping<State> = {
    masterType: 'state',
    toApi: (r: Partial<State>) => ({ item_code: r.state_iso_code ?? String(r.state_code ?? ''), item_name: r.state_name ?? '', item_label: r.state_name ?? '', parent_code: r.country ?? null, secondary_parent_code: null, is_active: r.status !== false, attributes: { country: r.country ?? '', state_iso_code: r.state_iso_code ?? '', state_code: r.state_code ?? 0, gst_numeric_code: r.gst_numeric_code ?? 0 } }),
    fromApi: (row: Record<string, any>): State => ({ id: 0, country: row['parent_code'] ?? row['attributes']?.['country'] ?? '', state_name: row['item_name'] ?? '', state_iso_code: row['attributes']?.['state_iso_code'] ?? row['item_code'] ?? '', state_code: Number(row['attributes']?.['state_code'] ?? 0), gst_numeric_code: Number(row['attributes']?.['gst_numeric_code'] ?? 0), status: row['is_active'] !== false, created_by: row['created_by'], created_on: row['created_at'], last_updated_by: row['updated_by'], last_updated_on: row['updated_at'] }),
  };

  loadOnce(): Observable<State[]> {
    return this.loadOnceBase();
  }

  addState(record: State): Observable<State> {
    return this.createBase(record);
  }

  updateState(record: State): Observable<State> {
    return this.updateBase(record);
  }

  removeState(id: number): Observable<number> {
    return this.deleteBase(id) as Observable<number>;
  }
}
