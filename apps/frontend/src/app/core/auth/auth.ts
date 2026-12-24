import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { Session } from './auth.defs';
import { AuthApi } from './auth-api';
import { AuthStore } from './auth-store';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private readonly authApiService = inject(AuthApi);
  private readonly authStateService = inject(AuthStore);

  public readonly session = this.authStateService.session;
  public readonly isLoggedIn = this.authStateService.isLoggedIn;
  public readonly userRoles = this.authStateService.roles;
  public readonly resolved = this.authStateService.resolved;

  public loadSession(): Observable<Session | null> {
    return this.authApiService.session().pipe(
      tap(session => this.authStateService.setSession(session)),
      catchError(() => {
        this.authStateService.clear();
        return of(null);
      }),
    );
  }

  /** The session, asked for only when it is not known yet. */
  public knownSession(): Observable<Session | null> {
    return this.authStateService.resolved() ? of(this.session()) : this.loadSession();
  }

  public logout(): Observable<void> {
    return this.authApiService.logout().pipe(
      map(() => void 0),
      catchError(() => of(void 0)),
      tap(() => this.authStateService.clear()),
    );
  }
}
