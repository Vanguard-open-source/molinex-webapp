import { inject } from '@angular/core';
import { IamStore } from './identity-access-management/application/iam.store';
import { Router } from '@angular/router';
import { millGuard } from './identity-access-management/infrastructure/mill.guard';
import { subscriptionFeatureGuard } from './commercial-engagement/infrastructure/subscription-feature.guard';
import { iamGuard } from './identity-access-management/infrastructure/iam.guard';
import { roleGuard } from './identity-access-management/infrastructure/role.guard';
import { Routes } from '@angular/router';
import { applicationTitle } from './shared/presentation/application-title';

const productionManagementRoutes = () =>
  import('./production-management/presentation/production-management.routes').then(
    (module) => module.productionManagementRoutes,
  );
const qualityYieldControlRoutes = () =>
  import('./quality-yield-control/presentation/quality-yield-control.routes').then(
    (module) => module.qualityYieldControlRoutes,
  );
const assetMaintenanceManagementRoutes = () =>
  import('./asset-maintenance-management/presentation/asset-maintenance-management.routes').then(
    (module) => module.assetMaintenanceManagementRoutes,
  );
const pageNotFound = () =>
  import('./shared/presentation/views/page-not-found/page-not-found').then(
    (module) => module.PageNotFound,
  );

export const routes: Routes = [
  {
    path: 'commercial',
    loadChildren: () =>
      import('./commercial-engagement/presentation/commercial-engagement.routes').then(
        (module) => module.commercialEngagementRoutes,
      ),
  },
  {
    path: 'iam',
    loadChildren: () =>
      import('./identity-access-management/presentation/identity-access-management.routes').then(
        (module) => module.identityAccessManagementRoutes,
      ),
  },
  {
    path: 'production',
    canActivate: [iamGuard, millGuard, roleGuard, subscriptionFeatureGuard],
    canActivateChild: [iamGuard, millGuard, roleGuard, subscriptionFeatureGuard],
    data: { roles: ['administrator', 'operator'], features: ['PRODUCTION_RECORDS'] },
    loadChildren: productionManagementRoutes,
  },
  {
    path: 'quality',
    canActivate: [iamGuard, millGuard, roleGuard, subscriptionFeatureGuard],
    canActivateChild: [iamGuard, millGuard, roleGuard, subscriptionFeatureGuard],
    data: { roles: ['administrator', 'operator'], features: ['QUALITY_INDICATORS'] },
    loadChildren: qualityYieldControlRoutes,
  },
  {
    path: 'reports',
    canActivate: [iamGuard, millGuard, roleGuard, subscriptionFeatureGuard],
    canActivateChild: [iamGuard, millGuard, roleGuard, subscriptionFeatureGuard],
    data: { roles: ['administrator'] },
    loadChildren: () =>
      import('./reporting-analytics/presentation/reporting-analytics.routes').then(
        (module) => module.reportingAnalyticsRoutes,
      ),
  },
  {
    path: 'assets',
    canActivate: [iamGuard, millGuard, roleGuard, subscriptionFeatureGuard],
    canActivateChild: [iamGuard, millGuard, roleGuard, subscriptionFeatureGuard],
    data: { roles: ['administrator', 'technician'], features: ['MAINTENANCE_MANAGEMENT'] },
    loadChildren: assetMaintenanceManagementRoutes,
  },
  {
    path: 'intelligence',
    canActivate: [iamGuard, millGuard, roleGuard, subscriptionFeatureGuard],
    canActivateChild: [iamGuard, millGuard, roleGuard, subscriptionFeatureGuard],
    data: { roles: ['administrator', 'technician'] },
    loadChildren: () =>
      import('./operational-intelligence/presentation/operational-intelligence.routes').then(
        (module) => module.operationalIntelligenceRoutes,
      ),
  },
  {
    path: '',
    pathMatch: 'full',
    canActivate: [
      () => {
        const iam = inject(IamStore);
        return inject(Router).createUrlTree([
          iam.isSignedIn() ? (iam.hasMill() ? iam.homeRoute() : '/iam/mills') : '/commercial/plans',
        ]);
      },
    ],
    children: [],
  },
  {
    path: '**',
    loadComponent: pageNotFound,
    title: applicationTitle('Page not found'),
  },
];
