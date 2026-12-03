import { HttpClient, HttpParams } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { getAppEnv } from '../config/app-env';

export abstract class BaseApiService {
  protected http = inject(HttpClient);
  protected abstract resourcePath: string;

  protected resolveUrl(path: string): string {
    if (/^https?:\/\//i.test(path)) {
      return path;
    }
    const base = getAppEnv().apiBaseUrl;
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    return `${base}${normalizedPath}`;
  }

  protected get<T>(path = this.resourcePath, query?: Record<string, string | number | boolean>): Observable<T> {
    let params = new HttpParams();
    if (query) {
      Object.entries(query).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') {
          params = params.set(k, String(v));
        }
      });
    }
    return this.http.get<T>(this.resolveUrl(path), { params });
  }

  protected getOne<T>(id: string, path = this.resourcePath): Observable<T> {
    return this.http.get<T>(this.resolveUrl(`${path}/${id}`));
  }

  protected post<T>(body: unknown, path = this.resourcePath): Observable<T> {
    return this.http.post<T>(this.resolveUrl(path), body);
  }

  protected put<T>(body: unknown, path = this.resourcePath): Observable<T> {
    return this.http.put<T>(this.resolveUrl(path), body);
  }

  protected patch<T>(body: unknown, path = this.resourcePath): Observable<T> {
    return this.http.patch<T>(this.resolveUrl(path), body);
  }

  protected delete<T>(path: string): Observable<T> {
    return this.http.delete<T>(this.resolveUrl(path));
  }
}

