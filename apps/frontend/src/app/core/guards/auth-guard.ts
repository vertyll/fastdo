import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { map } from 'rxjs';
import { Auth } from '../auth/auth';
import { AuthStore } from '../auth/auth-store';
import { KeycloakPages } from '../keycloak';

/** A page that needs a session sends a signed-out reader to sign in, and back to that page after. */
export const authGuard: CanActivateFn = (_route, state) => {
  const keycloakPages = inject(KeycloakPages);
  const authService = inject(Auth);
  const authStateService = inject(AuthStore);

  const allow = (loggedIn: boolean): boolean => {
    if (!loggedIn) {
      keycloakPages.signIn(state.url);
    }
    return loggedIn;
  };

  return authService.knownSession().pipe(map(() => allow(authStateService.isLoggedIn())));
};
