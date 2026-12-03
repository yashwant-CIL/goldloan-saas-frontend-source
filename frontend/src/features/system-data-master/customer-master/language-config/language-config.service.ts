import { Injectable, computed } from '@angular/core';
import { Observable } from 'rxjs';
import { MasterBaseService, MasterFieldMapping } from '../../master-base.service';
import { Language } from './language.model';

@Injectable({ providedIn: 'root' })
export class LanguageStateService extends MasterBaseService<Language> {
  readonly records = this._records.asReadonly();
  readonly hasData = computed(() => this._records().length > 0);

  protected config: MasterFieldMapping<Language> = {
    masterType: 'language',
    toApi: (r: Partial<Language>) => ({ item_code: r.language_code ?? null, item_name: r.language_name ?? '', item_label: r.language_label ?? r.language_name ?? '', parent_code: null, secondary_parent_code: null, is_active: r.status !== false, attributes: {} }),
    fromApi: (row: Record<string, any>): Language => ({ id: 0, language_name: row['item_name'] ?? '', language_label: row['item_label'] ?? row['item_name'] ?? '', language_code: row['item_code'] ?? '', status: row['is_active'] !== false, created_by: row['created_by'], created_on: row['created_at'], last_updated_by: row['updated_by'], last_updated_on: row['updated_at'] }),
  };

  loadOnce(): Observable<Language[]> {
    return this.loadOnceBase();
  }

  saveLanguage(record: Language): Observable<Language> {
    return this.createBase(record);
  }

  updateLanguage(record: Language): Observable<Language> {
    return this.updateBase(record);
  }

  deleteLanguage(id: number): Observable<number> {
    return this.deleteBase(id) as Observable<number>;
  }
}
