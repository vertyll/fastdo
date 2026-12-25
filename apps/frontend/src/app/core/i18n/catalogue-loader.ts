import { HttpBackend, HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { TranslateLoader } from '@ngx-translate/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';

type Catalogue = Record<string, string>;

interface CatalogueResponse {
  readonly entries: Catalogue;
}

/** Every text FastDo shows, its own and those of the errors, from the back end, where an administrator edits them. */
@Injectable()
export class CatalogueLoader implements TranslateLoader {
  // Past the interceptors: they need the language and the session, which this comes before.
  private readonly http = new HttpClient(inject(HttpBackend));

  public getTranslation(language: string): Observable<Catalogue> {
    return this.http
      .get<CatalogueResponse>(`${environment.apiUrl}/translations/${language}`)
      .pipe(map(({ entries }) => entries));
  }
}
