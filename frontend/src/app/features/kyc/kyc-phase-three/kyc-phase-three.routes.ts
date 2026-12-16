import { Routes } from '@angular/router';
import { KycPhaseThree } from './kyc-phase-three';
import { KYC_PHASE_THREE_ROUTES } from '../../../core';

export const kycPhaseThreeRoutes: Routes = [
  {
    path: '',
    component: KycPhaseThree,
    children: [
      {
        path: '',
        redirectTo: KYC_PHASE_THREE_ROUTES.TAX_INFORMATION,
        pathMatch: 'full',
      },
      {
        path: KYC_PHASE_THREE_ROUTES.TAX_INFORMATION,
        loadComponent: () =>
          import('./tax-information/tax-information').then((m) => m.TaxInformation),
      },
    ],
  },
];
