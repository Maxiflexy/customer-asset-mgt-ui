import { Routes } from '@angular/router';
import { InfoVerification } from './info-verification';
import { INFO_VERIFICATION_ROUTES } from '../../../../core';

export const infoVerificationRoutes: Routes = [
  {
    path: '',
    component: InfoVerification,
    children: [
      {
        path: '',
        redirectTo: INFO_VERIFICATION_ROUTES.ENTER_PROFILE_DETAILS,
        pathMatch: 'full',
      },
      {
        path: INFO_VERIFICATION_ROUTES.ENTER_PROFILE_DETAILS,
        loadComponent: () =>
          import('./enter-profile-details/enter-profile-details').then(
            (m) => m.EnterProfileDetails,
          ),
      },
      {
        path: INFO_VERIFICATION_ROUTES.VERIFY_PROFILE_DETAILS,
        loadComponent: () =>
          import('./verify-profile-details/verify-profile-details').then(
            (m) => m.VerifyProfileDetails,
          ),
      },
    ],
  },
];
