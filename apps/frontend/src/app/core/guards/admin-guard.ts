import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { map } from 'rxjs';
import { Auth } from '../auth/auth';
import { AuthStore } from '../auth/auth-store';
import { RoleEnum } from '../../shared/enums/role.enum';

export const adminGuard: CanActivateFn = () => {
  const router = inject(Router);
  const authService = inject(Auth);
  const authStateService = inject(AuthStore);

  const allow = (roles: RoleEnum[]): boolean | UrlTree =>
    roles.includes(RoleEnum.Admin) || router.createUrlTree(['/dashboard']);

  return authService.knownSession().pipe(map(() => allow(authStateService.roles())));
};
