import { Routes } from '@angular/router';
import { ForgotPassword } from './forgot-password';
import { FORGOT_PASSWORD_ROUTES } from '../../core/constants/routes/forgot-password.routes.constant';

export const forgotPasswordRoutes: Routes = [
  {
    path: '',
    component: ForgotPassword,
    children: [
      {
        path: '',
        redirectTo: FORGOT_PASSWORD_ROUTES.ENTER_EMAIL,
        pathMatch: 'full',
      },
      {
        path: FORGOT_PASSWORD_ROUTES.ENTER_EMAIL,
        loadComponent: () => import('./enter-email/enter-email').then((m) => m.EnterEmail),
      },
      {
        path: FORGOT_PASSWORD_ROUTES.VERIFY_OTP,
        loadComponent: () =>
          import('./forgot-password-verify-email/forgot-password-verify-email').then(
            (m) => m.ForgotPasswordVerifyEmail,
          ),
      },
      {
        path: FORGOT_PASSWORD_ROUTES.RESET_PASSWORD,
        loadComponent: () => import('./reset-password/reset-password').then((m) => m.ResetPassword),
      },
    ],
  },
];
