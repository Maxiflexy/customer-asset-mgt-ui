import { Routes } from '@angular/router';
import { Main } from './main';
import { ROUTE_PATHS } from '../../core';

export const mainRoutes: Routes = [
  {
    path: '',
    component: Main,
    children: [
      {
        path: '',
        redirectTo: ROUTE_PATHS.DASHBOARD,
        pathMatch: 'full',
      },
      {
        path: ROUTE_PATHS.DASHBOARD,
        loadComponent: () => import('../../features/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: ROUTE_PATHS.PORTFOLIO.ROOT,
        loadChildren: () =>
          import('../../features/portfolio/portfolio.routes').then((m) => m.portfolioRoutes),
      },
      {
        path: ROUTE_PATHS.KYC.ROOT,
        loadChildren: () => import('../../features/kyc/kyc.routes').then((m) => m.kycRoutes),
      },
      {
        path: ROUTE_PATHS.WALLET.ROOT,
        loadChildren: () =>
          import('../../features/wallet/wallet.routes').then((m) => m.walletRoutes),
      },
      {
        path: ROUTE_PATHS.PROFILE.ROOT,
        loadChildren: () =>
          import('../../features/profile/profile.routes').then((m) => m.profileRoutes),
      },
      {
        path: ROUTE_PATHS.SUPPORT.ROOT,
        loadChildren: () =>
          import('../../features/support/support.routes').then((m) => m.supportRoutes),
      },
      {
        path: ROUTE_PATHS.ANALYTICS.ROOT,
        loadChildren: () =>
          import('../../features/analytics/analytics.routes').then((m) => m.analyticsRoutes),
      },
      {
        path: ROUTE_PATHS.FAQ.ROOT,
        loadChildren: () => import('../../features/faq/faq.routes').then((m) => m.faqRoutes),
      },
    ],
  },
];
