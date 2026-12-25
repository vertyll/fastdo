import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../../environments/environment';
import { CatalogueLoader } from './catalogue-loader';

describe('CatalogueLoader', () => {
  let loader: CatalogueLoader;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), CatalogueLoader],
    });
    loader = TestBed.inject(CatalogueLoader);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('takes the texts of a language from the back end', async () => {
    const texts = firstValueFrom(loader.getTranslation('pl'));

    http
      .expectOne(`${environment.apiUrl}/translations/pl`)
      .flush({ language: 'pl', version: '1', entries: { 'interface.basic.save': 'Zapisz' } });

    expect(await texts).toEqual({ 'interface.basic.save': 'Zapisz' });
  });

  it('fails when the back end does not answer, as there is nothing to show without it', async () => {
    const texts = firstValueFrom(loader.getTranslation('pl'));

    http
      .expectOne(`${environment.apiUrl}/translations/pl`)
      .flush(null, { status: 503, statusText: 'Service Unavailable' });

    await expect(texts).rejects.toMatchObject({ status: 503 });
  });
});
