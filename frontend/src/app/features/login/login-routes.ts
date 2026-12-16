import { Routes } from '@angular/router';
import { Login } from './login';
import { LOGIN_ROUTES } from '../../core/constants/routes/login.routes.constant';

export const loginRoutes: Routes = [
  {
    path: '',
    component: Login,
    children: [
      {
        path: '',
        loadComponent: () => import('./login-form/login-form').then((m) => m.LoginForm),
      },
      {
        path: LOGIN_ROUTES.VERIFY_EMAIL,
        loadComponent: () =>
          import('./login-verify-email/login-verify-email').then((m) => m.LoginVerifyEmail),
      },
      {
        path: LOGIN_ROUTES.TWO_FA_VERIFY,
        loadComponent: () =>
          import('./login-two-fa-verify/login-two-fa-verify').then((m) => m.LoginTwoFaVerify),
      },
      {
        path: LOGIN_ROUTES.TWO_FA_RECOVERY.ROOT,
        children: [
          {
            path: '',
            pathMatch: 'full',
            redirectTo: LOGIN_ROUTES.TWO_FA_RECOVERY.ENTER_EMAIL,
          },
          {
            path: LOGIN_ROUTES.TWO_FA_RECOVERY.ENTER_EMAIL,
            loadComponent: () =>
              import('./login-two-fa-recovery-enter-email/login-two-fa-recovery-enter-email').then(
                (m) => m.LoginTwoFaRecoveryEnterEmail,
              ),
          },
          {
            path: LOGIN_ROUTES.TWO_FA_RECOVERY.VERIFY_OTP,
            loadComponent: () =>
              import(
                './login-two-fa-recovery-verify-otp/login-two-fa-recovery-verify-otp'
              ).then((m) => m.LoginTwoFaRecoveryVerifyOtp),
          },
          {
            path: LOGIN_ROUTES.TWO_FA_RECOVERY.RESCAN,
            loadComponent: () =>
              import('./login-two-fa-recovery-rescan/login-two-fa-recovery-rescan').then(
                (m) => m.LoginTwoFaRecoveryRescan,
              ),
          },
        ],
      },
    ],
  },
];
