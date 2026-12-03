import { Injectable, computed } from '@angular/core';
import { Observable } from 'rxjs';
import { MasterBaseService, MasterFieldMapping } from '../../master-base.service';
import { LoanProduct } from './loan-product.model';

@Injectable({ providedIn: 'root' })
export class LoanStateService extends MasterBaseService<LoanProduct> {
  readonly loanProductRecords = this._records.asReadonly();
  readonly hasData = computed(() => this._records().length > 0);

  protected config: MasterFieldMapping<LoanProduct> = {
    masterType: 'loan-product',
    toApi: (r: Partial<LoanProduct>) => ({ item_code: r.loan_product_code ?? null, item_name: r.option_name ?? '', item_label: r.option_name ?? '', parent_code: null, secondary_parent_code: null, is_active: r.status !== false, attributes: {} }),
    fromApi: (row: Record<string, any>): LoanProduct => ({ id: null, option_name: row['item_name'] ?? '', loan_product_code: row['item_code'] ?? '', status: row['is_active'] !== false, created_by: row['created_by'] ?? '', created_on: row['created_at'] ?? '', last_updated_by: row['updated_by'] ?? '', last_updated_on: row['updated_at'] ?? '' }),
  };

  loadOnce(): Observable<LoanProduct[]> {
    return this.loadOnceBase();
  }

  saveLoanProduct(record: LoanProduct): Observable<LoanProduct> {
    return this.createBase(record);
  }

  updateLoanProduct(record: LoanProduct): Observable<LoanProduct> {
    return this.updateBase(record);
  }

  deleteLoanProduct(id: number): Observable<number> {
    return this.deleteBase(id) as Observable<number>;
  }
}
