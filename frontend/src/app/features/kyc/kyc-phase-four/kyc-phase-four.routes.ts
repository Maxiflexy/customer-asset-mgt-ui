import { Routes } from '@angular/router';
import { KycPhaseFour } from './kyc-phase-four';
import { KYC_PHASE_FOUR_ROUTES } from '../../../core';

export const kycPhaseFourRoutes: Routes = [
  {
    path: '',
    component: KycPhaseFour,
    children: [
      {
        path: '',
        redirectTo: KYC_PHASE_FOUR_ROUTES.NEXT_OF_KIN_INFORMATION,
        pathMatch: 'full',
      },
      {
        path: KYC_PHASE_FOUR_ROUTES.NEXT_OF_KIN_INFORMATION,
        loadComponent: () =>
          import('./next-of-kin-information/next-of-kin-information').then(
            (m) => m.NextOfKinInformation,
          ),
      },
    ],
  },
];
