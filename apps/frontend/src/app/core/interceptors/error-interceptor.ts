import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn, HttpStatusCode } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { Auth } from '../auth/auth';
import { AuthStore } from '../auth/auth-store';
import { KeycloakPages } from '../keycloak';
import { Messages } from '../../shared/services/messages';
import { errorKeyOf, errorParamsOf } from '../../shared/utils/api-error.utils';

const NETWORK_UNREACHABLE = 'interface.errors.network';
const UNEXPECTED = 'interface.errors.unexpected';

/** Which failures of a request its caller shows itself, better than a message can. */
export const SHOWN_BY_CALLER = new HttpContextToken<(error: unknown) => boolean>(() => () => false);

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(Auth);
  const authStateService = inject(AuthStore);
  const messages = inject(Messages);
  const keycloakPages = inject(KeycloakPages);
  const router = inject(Router);

  const report = (error: HttpErrorResponse): void => {
    if (!req.context.get(SHOWN_BY_CALLER)(error)) {
      messages.error(messageKeyOf(error), errorParamsOf(error));
    }
  };

  const signInAgain = (): void => {
    // Of the calls refused together, the first one signs in.
    if (authStateService.isLoggedIn()) {
      authStateService.clear();
      keycloakPages.signIn(router.url);
    }
  };

  /**
   * A session that ended while FastDo was open: sign in again, and come back to this page. While the gateway still
   * holds it, a service refused a token that signing in would only bring again, so that is a failure like any other.
   */
  const handleUnauthorized = (error: HttpErrorResponse): Observable<void> =>
    auth.hasSession().pipe(
      map(stands => (stands ? report(error) : signInAgain())),
      // The question itself was refused, and has been reported.
      catchError(() => of(undefined)),
    );

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const refused = throwError(() => error);
      if (error.status === HttpStatusCode.Unauthorized) {
        return authStateService.isLoggedIn() ? handleUnauthorized(error).pipe(switchMap(() => refused)) : refused;
      }
      report(error);
      return refused;
    }),
  );
};

function messageKeyOf(error: HttpErrorResponse): string {
  if (error.status === 0) {
    return NETWORK_UNREACHABLE;
  }
  // A reader who is signed in is not told that they are not.
  if (error.status === HttpStatusCode.Unauthorized) {
    return UNEXPECTED;
  }
  return errorKeyOf(error) ?? UNEXPECTED;
}
