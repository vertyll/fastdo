import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '../../../environments/environment';

/** What every service that calls the gateway shares: its address, and the header that guards against lost updates. */
export abstract class HttpApi {
  protected readonly http = inject(HttpClient);

  protected get baseUrl(): string {
    return environment.apiUrl;
  }

  protected ifMatch(version: number | null | undefined): HttpHeaders | undefined {
    return version === null || version === undefined ? undefined : new HttpHeaders({ 'If-Match': `W/"${version}"` });
  }
}
