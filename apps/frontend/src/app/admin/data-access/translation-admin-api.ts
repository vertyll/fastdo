import { HttpContext, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SHOWN_BY_CALLER } from '../../core/interceptors/error-interceptor';
import { ApiCountedResponse, PageParams, WITH_TOTAL } from '../../shared/api-response';
import { HttpApi } from '../../shared/services/http-api';
import { ImportResult, TranslationKeyDetails, TranslationSearchParams, TranslationValue } from '../translation';
import { rejectionsOf } from '../utils/rejections-of';

const ADMIN_TRANSLATIONS = '/admin/translations';

@Injectable({
  providedIn: 'root',
})
export class TranslationAdminApi extends HttpApi {
  public searchKeys(
    search: TranslationSearchParams,
    page: PageParams,
  ): Observable<ApiCountedResponse<TranslationKeyDetails>> {
    let params = new HttpParams({ fromObject: { ...page } });
    if (search.q) {
      params = params.set('q', search.q);
    }
    if (search.source_service) {
      params = params.set('source_service', search.source_service);
    }
    if (search.status) {
      params = params.set('status', search.status);
    }

    return this.http.get<ApiCountedResponse<TranslationKeyDetails>>(`${this.baseUrl}${ADMIN_TRANSLATIONS}/keys`, {
      headers: WITH_TOTAL,
      params,
    });
  }

  public override(key: string, language: string, text: string, version: number | null): Observable<TranslationValue> {
    return this.http.put<TranslationValue>(
      `${this.baseUrl}${ADMIN_TRANSLATIONS}/keys/${encodeURIComponent(key)}/languages/${language}`,
      { text },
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
    return this.http.post<ImportResult>(`${this.baseUrl}${ADMIN_TRANSLATIONS}/imports`, body, {
      context: new HttpContext().set(SHOWN_BY_CALLER, error => rejectionsOf(error).length > 0),
    });
  }
}
