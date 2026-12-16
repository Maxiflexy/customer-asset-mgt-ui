import { Routes } from '@angular/router';
import { Invest } from './invest';
import { PORTFOLIO_ROUTES } from '../../../core';

export const investRoutes: Routes = [
  {
    path: '',
    component: Invest,
    children: [
      {
        path: '',
        redirectTo: PORTFOLIO_ROUTES.INVEST.HOME,
        pathMatch: 'full',
      },
      {
        path: PORTFOLIO_ROUTES.INVEST.HOME,
        loadComponent: () => import('./invest-home/invest-home').then((m) => m.InvestHome),
      },
      {
        path: PORTFOLIO_ROUTES.INVEST.PRODUCT_DETAILS(':id'),
        loadComponent: () =>
          import('./invest-product-details/invest-product-details').then(
            (m) => m.InvestProductDetails,
          ),
      },
      {
        path: PORTFOLIO_ROUTES.INVEST.ENTER_PLAN_NAME(':id'),
        loadComponent: () =>
          import('./invest-enter-plan-name/invest-enter-plan-name').then(
            (m) => m.InvestEnterPlanName,
          ),
      },
      {
        path: PORTFOLIO_ROUTES.INVEST.FUND_PLAN(':id'),
        loadComponent: () =>
          import('./invest-fund-plan/invest-fund-plan').then((m) => m.InvestFundPlan),
      },
      {
        path: PORTFOLIO_ROUTES.INVEST.TOP_UP(':investmentId'),
        loadComponent: () =>
          import('./invest-fund-plan/invest-fund-plan').then((m) => m.InvestFundPlan),
      },
    ],
  },
];
