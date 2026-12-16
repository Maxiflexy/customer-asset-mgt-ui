import { Routes } from '@angular/router';
import { Kyc } from './kyc';
import { KYC_ROUTES } from '../../core/constants/routes/kyc.routes.constant';

export const kycRoutes: Routes = [
  {
    path: '',
    component: Kyc,
    children: [
      {
        path: '',
        redirectTo: KYC_ROUTES.PHASE_ONE,
        pathMatch: 'full',
      },
      {
        path: KYC_ROUTES.PHASE_ONE,
        loadChildren: () =>
          import('./kyc-phase-one/kyc-phase-one.routes').then((m) => m.kycPhaseOneRoutes),
      },
      {
        path: KYC_ROUTES.PHASE_TWO,
        loadChildren: () =>
          import('./kyc-phase-two/kyc-phase-two.routes').then((m) => m.kycPhaseTwoRoutes),
      },
      {
        path: KYC_ROUTES.PHASE_THREE,
        loadChildren: () =>
          import('./kyc-phase-three/kyc-phase-three.routes').then((m) => m.kycPhaseThreeRoutes),
      },
      {
        path: KYC_ROUTES.PHASE_FOUR,
        loadChildren: () =>
          import('./kyc-phase-four/kyc-phase-four.routes').then((m) => m.kycPhaseFourRoutes),
      },
    ],
  },
];
