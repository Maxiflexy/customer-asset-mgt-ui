import { Routes } from '@angular/router';
import { KycPhaseTwo } from './kyc-phase-two';
import { KYC_PHASE_TWO_ROUTES } from '../../../core';

export const kycPhaseTwoRoutes: Routes = [
  {
    path: '',
    component: KycPhaseTwo,
    children: [
      {
        path: '',
        redirectTo: KYC_PHASE_TWO_ROUTES.EMPLOYMENT_INFORMATION,
        pathMatch: 'full',
      },
      {
        path: KYC_PHASE_TWO_ROUTES.EMPLOYMENT_INFORMATION,
        loadComponent: () =>
          import('./employment-information/employment-information').then(
            (m) => m.EmploymentInformation,
          ),
      },
    ],
  },
];
