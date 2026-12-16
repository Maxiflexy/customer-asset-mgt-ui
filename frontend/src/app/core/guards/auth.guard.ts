import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { ROUTE_PATHS } from '../constants';
import { StorageKeys } from '../enums';
import { CookieService } from '../../shared';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const router = inject(Router);
  const authService = inject(AuthService);
  const cookieService = inject(CookieService);
  const token = cookieService.get(StorageKeys.ACCESS_TOKEN);

  if (!token || authService.isTokenExpired(token)) {
    cookieService.delete(StorageKeys.ACCESS_TOKEN);

    return router.createUrlTree([ROUTE_PATHS.LOGIN.ROOT], {
      queryParams: { returnUrl: state.url },
    });
  }

  return true;
};
