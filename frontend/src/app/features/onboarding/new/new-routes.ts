import { Routes } from '@angular/router';
import { New } from './new';
import { ONBOARDING_NEW_ROUTES, ONBOARDING_SHARED_ROUTES } from '../../../core';

export const newRoutes: Routes = [
  {
    path: '',
    component: New,
    children: [
      {
        path: '',
        redirectTo: ONBOARDING_NEW_ROUTES.INFO_VERIFICATION,
        pathMatch: 'full',
      },
      {
        path: ONBOARDING_NEW_ROUTES.INFO_VERIFICATION,
        loadChildren: () =>
          import('./info-verification/info-verification.routes').then(
            (m) => m.infoVerificationRoutes,
          ),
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
