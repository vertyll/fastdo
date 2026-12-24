import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { map } from 'rxjs';
import { Auth } from '../auth/auth';
import { AuthStore } from '../auth/auth-store';

export const guestGuard: CanActivateFn = () => {
  const router = inject(Router);
  const authService = inject(Auth);
  const authStateService = inject(AuthStore);

  const allow = (loggedIn: boolean): boolean | UrlTree => !loggedIn || router.createUrlTree(['/dashboard']);

  return authService.knownSession().pipe(map(() => allow(authStateService.isLoggedIn())));
};
