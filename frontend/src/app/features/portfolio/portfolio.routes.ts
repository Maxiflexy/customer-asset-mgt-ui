import { Routes } from '@angular/router';
import { Portfolio } from './portfolio';
import { PORTFOLIO_ROUTES } from '../../core/constants/routes/portfolio.routes.constant';
import { inject } from '@angular/core';
import { KycStore } from '../kyc/shared/store/kyc.store';

export const portfolioRoutes: Routes = [
  {
    path: '',
    component: Portfolio,
    children: [
      {
        path: '',
        redirectTo: () => {
          const kycStore = inject(KycStore);
          if (kycStore.investmentExperienceCompleted()) {
            return PORTFOLIO_ROUTES.OVERVIEW;
          }

          return PORTFOLIO_ROUTES.INVESTMENT_EXPERIENCE;
        },
        pathMatch: 'full',
      },
      {
        path: PORTFOLIO_ROUTES.OVERVIEW,
        loadComponent: () =>
          import('./portfolio-overview/portfolio-overview').then((m) => m.PortfolioOverview),
      },
      {
        path: PORTFOLIO_ROUTES.INVESTMENT_EXPERIENCE,
        loadComponent: () =>
          import('./investment-experience/investment-experience').then(
            (m) => m.InvestmentExperience,
          ),
      },
      {
        path: PORTFOLIO_ROUTES.MY_INVESTMENTS,
        loadComponent: () => import('./my-investments/my-investments').then((m) => m.MyInvestments),
      },
      {
        path: PORTFOLIO_ROUTES.INVESTMENT_DETAILS(':id'),
        loadComponent: () =>
          import('./investment-details/investment-details').then((m) => m.InvestmentDetails),
      },
      {
        path: PORTFOLIO_ROUTES.PLAN_TRANSACTIONS(':id'),
        loadComponent: () =>
          import('./plan-transactions/plan-transactions').then((m) => m.PlanTransactions),
      },
      {
        path: PORTFOLIO_ROUTES.INVESTMENT_CALCULATOR,
        loadComponent: () =>
          import('./investment-calculator/investment-calculator').then(
            (m) => m.InvestmentCalculator,
          ),
      },
      {
        path: PORTFOLIO_ROUTES.INVEST.ROOT,
        loadChildren: () => import('./invest/invest.routes').then((m) => m.investRoutes),
      },
    ],
  },
];
