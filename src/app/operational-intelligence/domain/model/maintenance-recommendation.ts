import { AlertPriority } from './alert-priority';

export interface MaintenanceRecommendation {
  machineId: number;
  anomalyId: number;
  variableName: string;
  suggestedAction: string;
  priority: AlertPriority;
}
