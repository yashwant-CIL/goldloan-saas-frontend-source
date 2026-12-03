import { Injectable, computed } from '@angular/core';
import { Observable } from 'rxjs';
import { MasterBaseService, MasterFieldMapping } from '../../master-base.service';
import { Category } from './category-config.model';

@Injectable({ providedIn: 'root' })
export class CategoryesStateService extends MasterBaseService<Category> {
  readonly categoryRecords = this._records.asReadonly();
  readonly hasData = computed(() => this._records().length > 0);

  protected config: MasterFieldMapping<Category> = {
    masterType: 'category',
    toApi: (r: Partial<Category>) => ({ item_code: r.category_code ?? null, item_name: r.category_name ?? '', item_label: r.category_name ?? '', parent_code: r.religion ?? null, secondary_parent_code: r.caste ?? null, is_active: r.status !== false, attributes: { religion: r.religion ?? '', caste: r.caste ?? '' } }),
    fromApi: (row: Record<string, any>): Category => ({ id: null, religion: row['parent_code'] ?? row['attributes']?.['religion'] ?? '', caste: row['secondary_parent_code'] ?? row['attributes']?.['caste'] ?? '', category_name: row['item_name'] ?? '', category_code: row['item_code'] ?? '', status: row['is_active'] !== false, created_by: row['created_by'], created_on: row['created_at'], last_updated_by: row['updated_by'], last_updated_on: row['updated_at'] }),
  };

  loadOnce(): Observable<Category[]> {
    return this.loadOnceBase();
  }

  addCategory(record: Category): Observable<Category> {
    return this.createBase(record);
  }

  updateCategory(record: Category): Observable<Category> {
    return this.updateBase(record);
  }

  removeCategory(id: number): Observable<number> {
    return this.deleteBase(id) as Observable<number>;
  }
}
