import { HttpContext, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SHOWN_BY_CALLER } from '../../core/interceptors/error-interceptor';
import { ApiPaginatedResponse } from '../../shared/defs/api-response.defs';
import { HttpApi } from '../../shared/services/http-api';
import {
  ImportResult,
  TranslationKeyDetails,
  TranslationSearchParams,
  TranslationValue,
} from '../defs/translation.defs';
import { rejectionsOf } from '../utils/rejections-of';

const ADMIN_TRANSLATIONS = '/admin/translations';

@Injectable({
  providedIn: 'root',
})
export class TranslationAdminApi extends HttpApi {
  public searchKeys(search: TranslationSearchParams): Observable<ApiPaginatedResponse<TranslationKeyDetails>> {
    let params = new HttpParams().set('page', search.page ?? 0).set('size', search.size ?? 50);
    if (search.searchTerm) {
      params = params.set('searchTerm', search.searchTerm);
    }
    if (search.sourceService) {
      params = params.set('sourceService', search.sourceService);
    }
    if (search.onlyMissing) {
      params = params.set('onlyMissing', true);
    }

    return this.http.get<ApiPaginatedResponse<TranslationKeyDetails>>(`${this.baseUrl}${ADMIN_TRANSLATIONS}/keys`, {
      params,
    });
  }

  public override(key: string, language: string, value: string, version: number | null): Observable<TranslationValue> {
    return this.http.put<TranslationValue>(
      `${this.baseUrl}${ADMIN_TRANSLATIONS}/keys/${encodeURIComponent(key)}/languages/${language}`,
      { value },
      { headers: this.ifMatch(version) },
    );
  }

  public clearOverride(key: string, language: string): Observable<TranslationValue> {
    return this.http.delete<TranslationValue>(
      `${this.baseUrl}${ADMIN_TRANSLATIONS}/keys/${encodeURIComponent(key)}/languages/${language}`,
    );
  }

  public exportSpreadsheet(): Observable<Blob> {
    return this.http.get(`${this.baseUrl}${ADMIN_TRANSLATIONS}/export`, { responseType: 'blob' });
  }

  public importSpreadsheet(file: File): Observable<ImportResult> {
    const body = new FormData();
    body.append('file', file);
    return this.http.post<ImportResult>(`${this.baseUrl}${ADMIN_TRANSLATIONS}/import`, body, {
      context: new HttpContext().set(SHOWN_BY_CALLER, error => rejectionsOf(error).length > 0),
    });
  }
}
