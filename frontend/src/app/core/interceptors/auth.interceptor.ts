import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { REQUIRES_AUTH, ROUTE_PATHS } from '../constants';
import { StorageKeys } from '../enums';
import { CookieService } from '../../shared';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const cookieService = inject(CookieService);
  const router = inject(Router);

  const handleAuthError = (error: any) => {
    if (error.status === 401 && req.context.get(REQUIRES_AUTH)) {
      cookieService.delete(StorageKeys.ACCESS_TOKEN);
      router.navigate([ROUTE_PATHS.LOGIN.ROOT], {
        queryParams: { returnUrl: router.url },
      });
    }
    return throwError(() => error);
  };

  if (!req.context.get(REQUIRES_AUTH) || req.headers.has('Authorization')) {
    return next(req).pipe(catchError(handleAuthError));
  }

  const token = cookieService.get(StorageKeys.ACCESS_TOKEN);

  if (!token) {
    return next(req).pipe(catchError(handleAuthError));
  }

  return next(
    req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    }),
  ).pipe(catchError(handleAuthError));
};
