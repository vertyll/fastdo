import { Injectable, inject } from '@angular/core';
import { Observable, catchError, finalize, map, of, shareReplay, tap } from 'rxjs';
import { Session } from './auth.defs';
import { AuthApi } from './auth-api';
import { AuthStore } from './auth-store';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private readonly authApiService = inject(AuthApi);
  private readonly authStateService = inject(AuthStore);
  private checking: Observable<boolean> | null = null;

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

  /**
   * Whether the gateway still holds the session, asked after a call was refused with `401`. Calls refused together ask
   * once. A gateway that does not answer says nothing about the session, so that is an error, not a `false`.
   */
  public hasSession(): Observable<boolean> {
    this.checking ??= this.authApiService.session().pipe(
      map(session => session !== null),
      finalize(() => (this.checking = null)),
      shareReplay(1),
    );
    return this.checking;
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
