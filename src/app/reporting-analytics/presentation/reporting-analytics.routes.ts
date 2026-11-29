import { Routes } from '@angular/router';
import { applicationTitle } from '../../shared/presentation/application-title';

const summary = () =>
  import('./views/summary/summary').then((module) => module.OperationalSummaryReport);
const detailReport = () =>
  import('./views/detail-report/detail-report').then((module) => module.DetailReport);
const trends = () => import('./views/trends/trends').then((module) => module.OperationalTrends);

export const reportingAnalyticsRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'summary' },
  {
    path: 'summary',
    loadComponent: summary,
    title: applicationTitle('Operational summary'),
    data: { roles: ['administrator'] },
  },
  {
    path: 'production',
    loadComponent: detailReport,
    title: applicationTitle('Production report'),
    data: { category: 'production', roles: ['administrator'] },
  },
  {
    path: 'maintenance',
    loadComponent: detailReport,
    title: applicationTitle('Maintenance report'),
    data: { category: 'maintenance', roles: ['administrator'] },
  },
  {
    path: 'trends',
    loadComponent: trends,
    title: applicationTitle('Operational trends'),
    data: { roles: ['administrator'] },
  },
];
