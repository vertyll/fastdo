import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn, HttpStatusCode } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthStore } from '../auth/auth-store';
import { KeycloakPages } from '../keycloak';
import { Messages } from '../../shared/services/messages';
import { errorKeyOf, errorParamsOf } from '../../shared/utils/api-error.utils';

const NETWORK_UNREACHABLE = 'interface.errors.network';
const UNEXPECTED = 'interface.errors.unexpected';

/** Which failures of a request its caller shows itself, better than a message can. */
export const SHOWN_BY_CALLER = new HttpContextToken<(error: unknown) => boolean>(() => () => false);

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authStateService = inject(AuthStore);
  const messages = inject(Messages);
  const keycloakPages = inject(KeycloakPages);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === HttpStatusCode.Unauthorized) {
        // A session that ended while FastDo was open: sign in again, and come back to this page.
        const wasSignedIn = authStateService.isLoggedIn();
        authStateService.clear();
        if (wasSignedIn) {
          keycloakPages.signIn(router.url);
        }
        return throwError(() => error);
      }

      if (!req.context.get(SHOWN_BY_CALLER)(error)) {
        messages.error(messageKeyOf(error), errorParamsOf(error));
      }

      return throwError(() => error);
    }),
  );
};

function messageKeyOf(error: HttpErrorResponse): string {
  if (error.status === 0) {
    return NETWORK_UNREACHABLE;
  }
  return errorKeyOf(error) ?? UNEXPECTED;
}
