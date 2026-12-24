import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpApi } from '../../shared/services/http-api';
import { Session } from './auth.defs';

@Injectable({
  providedIn: 'root',
})
export class AuthApi extends HttpApi {
  public session(): Observable<Session | null> {
    return this.http.get<Session | null>(`${this.baseUrl}/auth/session`);
  }

  public logout(): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/auth/logout`, {});
  }
}
