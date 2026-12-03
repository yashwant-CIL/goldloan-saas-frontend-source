import { HttpClient } from '@angular/common/http';
import { inject, signal } from '@angular/core';
import { map, Observable, shareReplay, tap } from 'rxjs';
import { API_ENDPOINTS } from '../../app/core/api/api.config';
import { getAppEnv } from '../../app/core/config/app-env';

export interface MasterFieldMapping<T> {
  masterType: string;
  toApi: (record: Partial<T>) => {
    item_code?: string | null;
    item_name: string;
    item_label?: string | null;
    parent_code?: string | null;
    secondary_parent_code?: string | null;
    is_active: boolean;
    attributes: Record<string, unknown>;
  };
  fromApi: (row: Record<string, any>) => T;
}

/**
 * Shared HTTP-backed state service for all System Data Master configurations.
 * Maps PostgreSQL UUID primary keys alongside numeric seq_id so legacy numeric-id
 * UI components work seamlessly against persistent /api/v3/masters/{masterType}.
 */
export abstract class MasterBaseService<T extends { id?: number | null }> {
  protected http = inject(HttpClient);
  protected readonly _records = signal<T[]>([]);
  private uuidBySeq = new Map<number, string>();
  private request$: Observable<T[]> | null = null;

  protected abstract config: MasterFieldMapping<T>;

  protected apiUrl(path: string): string {
    return `${getAppEnv().apiBaseUrl}${path}`;
  }

  protected loadOnceBase(): Observable<T[]> {
    if (!this.request$) {
      this.request$ = this.http
        .get<{ items?: Record<string, any>[] }>(this.apiUrl(API_ENDPOINTS.MASTERS.BY_TYPE(this.config.masterType)))
        .pipe(
          map((res) => (res?.items ?? []).map((row) => this.mapFromServer(row))),
          tap((list) => this._records.set(list)),
          shareReplay(1)
        );
    }
    return this.request$;
  }

  protected createBase(record: T): Observable<T> {
    const body = this.config.toApi(record);
    return this.http
      .post<{ item: Record<string, any> }>(this.apiUrl(API_ENDPOINTS.MASTERS.BY_TYPE(this.config.masterType)), body)
      .pipe(
        map((res) => this.mapFromServer(res.item)),
        tap((created) => {
          this._records.update((list) => [...list, created]);
          this.invalidate();
        })
      );
  }

  protected updateBase(record: T): Observable<T> {
    const uuid = this.resolveUuid(record);
    const body = this.config.toApi(record);
    return this.http
      .put<{ item: Record<string, any> }>(this.apiUrl(API_ENDPOINTS.MASTERS.BY_ID(this.config.masterType, uuid)), body)
      .pipe(
        map((res) => this.mapFromServer(res.item)),
        tap((updated) => {
          this._records.update((list) => list.map((item) => (item.id === updated.id ? updated : item)));
          this.invalidate();
        })
      );
  }

  protected deleteBase(id: number | null): Observable<number | null> {
    if (id == null) {
      throw new Error('Cannot delete master item without id');
    }
    const uuid = this.resolveUuidBySeq(id);
    return this.http
      .delete<unknown>(this.apiUrl(API_ENDPOINTS.MASTERS.BY_ID(this.config.masterType, uuid)))
      .pipe(
        map(() => id),
        tap(() => {
          this._records.update((list) => list.filter((item) => item.id !== id));
          this.invalidate();
        })
      );
  }

  invalidate(): void {
    this.request$ = null;
  }

  private mapFromServer(row: Record<string, any>): T {
    const seqId = Number(row['seq_id'] ?? row['id']);
    if (row['id'] && !Number.isNaN(seqId)) {
      this.uuidBySeq.set(seqId, String(row['id']));
    }
    const mapped = this.config.fromApi(row) as T & { _uuid?: string };
    mapped.id = Number.isNaN(seqId) ? null : seqId;
    mapped._uuid = String(row['id'] ?? '');
    return mapped;
  }

  private resolveUuid(record: T & { _uuid?: string }): string {
    if (record._uuid) return record._uuid;
    if (record.id != null) {
      const fromMap = this.uuidBySeq.get(Number(record.id));
      if (fromMap) return fromMap;
      const found = this._records().find((r) => r.id === record.id) as (T & { _uuid?: string }) | undefined;
      if (found?._uuid) return found._uuid;
    }
    throw new Error('Unable to resolve server UUID for master record update');
  }

  private resolveUuidBySeq(seqId: number): string {
    const fromMap = this.uuidBySeq.get(Number(seqId));
    if (fromMap) return fromMap;
    const found = this._records().find((r) => r.id === seqId) as (T & { _uuid?: string }) | undefined;
    if (found?._uuid) return found._uuid;
    return String(seqId);
  }
}

