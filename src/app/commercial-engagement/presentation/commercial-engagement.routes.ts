import { iamGuard } from '../../identity-access-management/infrastructure/iam.guard';
import { roleGuard } from '../../identity-access-management/infrastructure/role.guard';
import { inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Routes } from '@angular/router';
export const commercialEngagementRoutes: Routes = [
  {
    path: 'purchase',
    title: () => inject(TranslateService).instant('purchase.title'),
    loadComponent: () =>
      import('./views/plan-purchase/plan-purchase').then((m) => m.PlanPurchaseView),
  },
  {
    path: 'plans',
    title: () => inject(TranslateService).instant('commercial.plans-title'),
    loadComponent: () =>
      import('./views/plan-catalog/plan-catalog').then((module) => module.PlanCatalog),
  },
  {
    path: 'value-proposition',
    title: () => inject(TranslateService).instant('commercial.value-title'),
    loadComponent: () =>
      import('./views/value-proposition/value-proposition').then(
        (module) => module.ValuePropositionView,
      ),
  },
  {
    path: 'inquiries/new',
    title: () => inject(TranslateService).instant('commercial.request'),
    loadComponent: () =>
      import('./views/commercial-inquiry-form/commercial-inquiry-form').then(
        (module) => module.CommercialInquiryForm,
      ),
  },
  {
    path: 'subscription',
    canActivate: [iamGuard, roleGuard],
    data: { roles: ['administrator'] },
    title: () => inject(TranslateService).instant('commercial-live.subscription'),
    loadComponent: () =>
      import('./views/subscription-overview/subscription-overview').then(
        (module) => module.SubscriptionOverview,
      ),
  },
  { path: '', pathMatch: 'full', redirectTo: 'plans' },
];
