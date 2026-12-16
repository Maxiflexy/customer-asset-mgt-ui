import { Routes } from '@angular/router';
import { Existing } from './existing';
import { ONBOARDING_EXISTING_ROUTES, ONBOARDING_SHARED_ROUTES } from '../../../core';

export const existingRoutes: Routes = [
  {
    path: '',
    component: Existing,
    children: [
      {
        path: '',
        redirectTo: ONBOARDING_EXISTING_ROUTES.ENTER_ACCOUNT_NUMBER,
        pathMatch: 'full',
      },
      {
        path: ONBOARDING_EXISTING_ROUTES.ENTER_ACCOUNT_NUMBER,
        loadComponent: () =>
          import('./enter-account-number/enter-account-number').then((m) => m.EnterAccountNumber),
      },
      {
        path: ONBOARDING_EXISTING_ROUTES.COMPLETE_REGISTRATION,
        loadComponent: () => import('./complete-reg/complete-reg').then((m) => m.CompleteReg),
      },
      {
        path: ONBOARDING_EXISTING_ROUTES.VERIFY_EMAIL,
        loadComponent: () => import('./verify-email/verify-email').then((m) => m.VerifyEmail),
      },
      {
        path: ONBOARDING_EXISTING_ROUTES.VERIFY_PHONE,
        loadComponent: () => import('./verify-phone/verify-phone').then((m) => m.VerifyPhone),
      },
      {
        path: ONBOARDING_SHARED_ROUTES.CREATE_PASSWORD,
        loadComponent: () =>
          import('../shared/pages/create-password/create-password').then((m) => m.CreatePassword),
      },
      {
        path: ONBOARDING_SHARED_ROUTES.SET_PIN,
        loadComponent: () => import('../shared/pages/set-pin/set-pin').then((m) => m.SetPin),
      },
    ],
  },
];
