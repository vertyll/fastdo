import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpApi } from '../../shared/services/http-api';
import { UpdateProfilePayload, User } from '../defs/user.defs';

@Injectable({
  providedIn: 'root',
})
export class UserApi extends HttpApi {
  public getCurrentUser(): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}/auth/me`);
  }

  public updateProfile(payload: UpdateProfilePayload, version: number | null): Observable<User> {
    return this.http.put<User>(`${this.baseUrl}/users/me`, payload, {
      headers: this.ifMatch(version),
    });
  }
}
