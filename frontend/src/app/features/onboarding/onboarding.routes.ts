import { Routes } from '@angular/router';
import { Onboarding } from './onboarding';
import { ONBOARDING_ROUTES } from '../../core';

export const onboardingRoutes: Routes = [
  {
    path: '',
    component: Onboarding,
    children: [
      {
        path: '',
        redirectTo: ONBOARDING_ROUTES.WELCOME,
        pathMatch: 'full',
      },
      {
        path: ONBOARDING_ROUTES.WELCOME,
        loadComponent: () => import('./welcome/welcome').then((m) => m.Welcome),
      },
      {
        path: ONBOARDING_ROUTES.NEW,
        loadChildren: () => import('./new/new-routes').then((m) => m.newRoutes),
      },
      {
        path: ONBOARDING_ROUTES.EXISTING,
        loadChildren: () => import('./existing/existing-routes').then((m) => m.existingRoutes),
      },
    ],
  },
];
