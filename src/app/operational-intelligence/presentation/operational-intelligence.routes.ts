import { Routes } from '@angular/router';
import { intelligenceFeatureGuard } from '../infrastructure/intelligence-feature.guard';
import { applicationTitle } from '../../shared/presentation/application-title';

const readings = () =>
  import('./views/readings/readings').then((module) => module.OperationalReadings);
const anomalies = () =>
  import('./views/anomalies/anomalies').then((module) => module.OperationalAnomalies);
const alerts = () => import('./views/alerts/alerts').then((module) => module.AlertList);
const recommendations = () =>
  import('./views/recommendations/recommendations').then(
    (module) => module.MaintenanceRecommendations,
  );

export const operationalIntelligenceRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'readings' },
  {
    path: 'readings',
    canActivate: [intelligenceFeatureGuard],
    loadComponent: readings,
    title: applicationTitle('Operational readings'),
    data: { features: ['OPERATIONAL_DASHBOARD'] },
  },
  {
    path: 'anomalies',
    canActivate: [intelligenceFeatureGuard],
    loadComponent: anomalies,
    title: applicationTitle('Operational anomalies'),
    data: { features: ['ALERTS_AND_RECOMMENDATIONS'] },
  },
  {
    path: 'alerts',
    canActivate: [intelligenceFeatureGuard],
    loadComponent: alerts,
    title: applicationTitle('Alerts'),
    data: { features: ['ALERTS_AND_RECOMMENDATIONS'] },
  },
  {
    path: 'recommendations',
    canActivate: [intelligenceFeatureGuard],
    loadComponent: recommendations,
    title: applicationTitle('Maintenance recommendations'),
    data: { features: ['ALERTS_AND_RECOMMENDATIONS'] },
  },
];
