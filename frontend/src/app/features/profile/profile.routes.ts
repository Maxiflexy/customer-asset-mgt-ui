import { Routes } from '@angular/router';
import { Profile } from './profile';
import { PROFILE_ROUTES } from '../../core';

export const profileRoutes: Routes = [
  {
    path: '',
    component: Profile,
    children: [
      {
        path: '',
        loadComponent: () => import('./profile-home/profile-home').then((m) => m.ProfileHome),
      },
      {
        path: PROFILE_ROUTES.PROFILE_DETAILS,
        loadComponent: () =>
          import('./profile-details/profile-details').then((m) => m.ProfileDetails),
      },
      {
        path: PROFILE_ROUTES.BANK_DETAILS.ROOT,
        loadComponent: () =>
          import('./profile-bank-details/profile-bank-details').then(
            (m) => m.ProfileBankDetails,
          ),
        children: [
          {
            path: '',
            pathMatch: 'full',
            redirectTo: PROFILE_ROUTES.BANK_DETAILS.VIEW,
          },
          {
            path: PROFILE_ROUTES.BANK_DETAILS.VIEW,
            loadComponent: () =>
              import('./profile-bank-details/components/view-bank-details/view-bank-details').then(
                (m) => m.ViewBankDetails,
              ),
          },
          {
            path: PROFILE_ROUTES.BANK_DETAILS.ENTER,
            loadComponent: () =>
              import(
                './profile-bank-details/components/enter-bank-details/enter-bank-details'
              ).then((m) => m.EnterBankDetails),
          },
        ],
      },
      {
        path: PROFILE_ROUTES.RESET_PASSWORD,
        loadComponent: () =>
          import('./profile-reset-password/profile-reset-password').then(
            (m) => m.ProfileResetPassword,
          ),
      },
      {
        path: PROFILE_ROUTES.VERIFY_EMAIL,
        loadComponent: () =>
          import('./profile-verify-email-otp/profile-verify-email-otp').then(
            (m) => m.ProfileVerifyEmailOtp,
          ),
      },
      {
        path: PROFILE_ROUTES.CHANGE_PIN,
        loadComponent: () =>
          import('./profile-change-pin/profile-change-pin').then((m) => m.ProfileChangePin),
      },
      {
        path: PROFILE_ROUTES.ENTER_NEW_PIN,
        loadComponent: () =>
          import('./profile-enter-new-pin/profile-enter-new-pin').then((m) => m.ProfileEnterNewPin),
      },
      {
        path: PROFILE_ROUTES.CONFIRM_WITH_PASSWORD,
        loadComponent: () =>
          import('./profile-confirm-with-password/profile-confirm-with-password').then(
            (m) => m.ProfileConfirmWithPassword,
          ),
      },
      {
        path: PROFILE_ROUTES.TWO_FACTOR_AUTHENTICATION,
        loadComponent: () =>
          import('./profile-two-factor-authentication/profile-two-factor-authentication').then(
            (m) => m.ProfileTwoFactorAuthentication,
          ),
      },
      {
        path: PROFILE_ROUTES.UPLOAD_PHOTO,
        loadComponent: () =>
          import('./profile-upload-photo/profile-upload-photo').then((m) => m.ProfileUploadPhoto),
      },
      {
        path: PROFILE_ROUTES.KYC,
        loadComponent: () => import('./profile-kyc/profile-kyc').then((m) => m.ProfileKyc),
      },
      {
        path: PROFILE_ROUTES.REFERRAL,
        loadComponent: () =>
          import('./profile-referral/profile-referral').then((m) => m.ProfileReferral),
      },
    ],
  },
];
