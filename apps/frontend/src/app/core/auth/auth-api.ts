import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpApi } from '../../shared/services/http-api';
import { Session } from './session';

@Injectable({
  providedIn: 'root',
})
export class AuthApi extends HttpApi {
  public session(): Observable<Session | null> {
    return this.http.get<Session | null>(`${this.baseUrl}/auth/session`);
  }

  public logout(): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/auth/logout`, {});
  }
}
