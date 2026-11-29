import { BaseResource, BaseResponse } from '../../shared/infrastructure/base-response';
import { AlertPriority } from '../domain/model/alert-priority';
import { AlertStatus } from '../domain/model/alert-status';

export interface AlertResource extends BaseResource<number> {
  anomalyId: number;
  priority: AlertPriority;
  status: AlertStatus;
  generatedAt: string;
}

export interface AlertsResponse extends BaseResponse {
  alerts: AlertResource[];
}
