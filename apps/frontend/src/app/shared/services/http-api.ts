import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiListResponse } from '../defs/api-response.defs';

/** What every service that calls the gateway shares: its address, and the header that guards against lost updates. */
export abstract class HttpApi {
  protected readonly http = inject(HttpClient);

  protected get baseUrl(): string {
    return environment.apiUrl;
  }

  /** The entries of a list that comes whole. */
  protected listOf<T>(path: string, params?: HttpParams): Observable<T[]> {
    return this.http.get<ApiListResponse<T>>(`${this.baseUrl}${path}`, { params }).pipe(map(({ items }) => items));
  }

  protected ifMatch(version: number | null | undefined): HttpHeaders | undefined {
    return version === null || version === undefined ? undefined : new HttpHeaders({ 'If-Match': `W/"${version}"` });
  }
}
