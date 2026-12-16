import { Routes } from '@angular/router';
import { Support } from './support';
import { ROUTE_PATHS } from '../../core';

export const supportRoutes: Routes = [
  {
    path: '',
    component: Support,
    children: [
      {
        path: '',
        loadComponent: () => import('./support-home/support-home').then((m) => m.SupportHome),
      },
      {
        path: ROUTE_PATHS.SUPPORT.LOG_SUPPORT_TICKET,
        loadComponent: () =>
          import('./log-support-ticket/log-support-ticket').then((m) => m.LogSupportTicket),
      },
    ],
  },
];
