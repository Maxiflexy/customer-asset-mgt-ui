import { Routes } from '@angular/router';
import { KycPhaseOne } from './kyc-phase-one';
import { KYC_PHASE_ONE_ROUTES } from '../../../core';

export const kycPhaseOneRoutes: Routes = [
  {
    path: '',
    component: KycPhaseOne,
    children: [
      {
        path: '',
        redirectTo: `${KYC_PHASE_ONE_ROUTES.BVN_OR_NIN_VERIFICATION.ROOT}/${KYC_PHASE_ONE_ROUTES.BVN_OR_NIN_VERIFICATION.SELECT_OPTION}`,
        pathMatch: 'full',
      },
      {
        path: `${KYC_PHASE_ONE_ROUTES.BVN_OR_NIN_VERIFICATION.ROOT}/${KYC_PHASE_ONE_ROUTES.BVN_OR_NIN_VERIFICATION.SELECT_OPTION}`,
        loadComponent: () =>
          import('./bvn-or-nin-verification/bvn-or-nin-select-option/bvn-or-nin-select-option').then(
            (m) => m.BvnOrNinSelectOption,
          ),
      },
      {
        path: `${KYC_PHASE_ONE_ROUTES.BVN_OR_NIN_VERIFICATION.ROOT}/${KYC_PHASE_ONE_ROUTES.BVN_OR_NIN_VERIFICATION.ENTER_BVN}`,
        loadComponent: () =>
          import('./bvn-or-nin-verification/enter-bvn/enter-bvn').then((m) => m.EnterBvn),
      },
      {
        path: `${KYC_PHASE_ONE_ROUTES.BVN_OR_NIN_VERIFICATION.ROOT}/${KYC_PHASE_ONE_ROUTES.BVN_OR_NIN_VERIFICATION.VERIFY_BVN}`,
        loadComponent: () =>
          import('./bvn-or-nin-verification/verify-bvn/verify-bvn').then((m) => m.VerifyBvn),
      },
      {
        path: `${KYC_PHASE_ONE_ROUTES.FACE_VERIFICATION.ROOT}/${KYC_PHASE_ONE_ROUTES.FACE_VERIFICATION.INTRO}`,
        loadComponent: () =>
          import('./face-verification/face-verification-intro/face-verification-intro').then(
            (m) => m.FaceVerificationIntro,
          ),
      },
      {
        path: `${KYC_PHASE_ONE_ROUTES.FACE_VERIFICATION.ROOT}/${KYC_PHASE_ONE_ROUTES.FACE_VERIFICATION.SCAN}`,
        loadComponent: () =>
          import('./face-verification/face-verification-scan/face-verification-scan').then(
            (m) => m.FaceVerificationScan,
          ),
      },
      {
        path: KYC_PHASE_ONE_ROUTES.PERSONAL_INFORMATION,
        loadComponent: () =>
          import('./personal-information/personal-information').then((m) => m.PersonalInformation),
      },
      {
        path: KYC_PHASE_ONE_ROUTES.ID_AND_BANK_INFORMATION,
        loadComponent: () => import('./id-information/id-information').then((m) => m.IdInformation),
      },
      {
        path: KYC_PHASE_ONE_ROUTES.INDEMNITY,
        loadComponent: () => import('./indemnity/indemnity').then((m) => m.Indemnity),
      },
      {
        path: KYC_PHASE_ONE_ROUTES.DATA_PROTECTION_POLICY,
        loadComponent: () =>
          import('./data-protection-policy/data-protection-policy').then(
            (m) => m.DataProtectionPolicy,
          ),
      },
    ],
  },
];
