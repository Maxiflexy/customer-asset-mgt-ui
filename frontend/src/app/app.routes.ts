import { Routes } from '@angular/router';
import { authGuard, ONBOARDING_ROUTES, ROUTE_PATHS } from './core';
import { FORGOT_PASSWORD_ROUTES } from './core/constants/routes/forgot-password.routes.constant';
import { LOGIN_ROUTES } from './core/constants/routes/login.routes.constant';

export const routes: Routes = [
  {
    path: '',
    redirectTo: LOGIN_ROUTES.ROOT,
    pathMatch: 'full',
  },
  {
    path: LOGIN_ROUTES.ROOT,
    loadChildren: () => import('./features/login/login-routes').then((m) => m.loginRoutes),
  },
  {
    path: ROUTE_PATHS.ROOT,
    canActivate: [authGuard],
    loadChildren: () => import('./layout/main/main-routes').then((m) => m.mainRoutes),
  },
  {
    path: ONBOARDING_ROUTES.ROOT,
    loadChildren: () =>
      import('./features/onboarding/onboarding.routes').then((m) => m.onboardingRoutes),
  },
  {
    path: FORGOT_PASSWORD_ROUTES.ROOT,
    loadChildren: () =>
      import('./features/forgot-password/forgot-password.routes').then(
        (m) => m.forgotPasswordRoutes,
      ),
  },
  {
    path: 'ref/:referralCode',
    loadComponent: () =>
      import('./features/referral-redirect/referral-redirect').then((m) => m.ReferralRedirect),
  },
];
