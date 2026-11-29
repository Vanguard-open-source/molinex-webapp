import { BaseResource, BaseResponse } from '../../shared/infrastructure/base-response';
import { AlertPriority } from '../domain/model/alert-priority';
import { AnomalyStatus } from '../domain/model/anomaly-status';

export interface OperationalAnomalyResource extends BaseResource<number> {
  readingId: number;
  variableName: string;
  measuredValue: number;
  unitSymbol: string;
  minimumValue: number | null;
  maximumValue: number | null;
  detectedAt: string;
  status: AnomalyStatus;
  priority: AlertPriority;
  recommendation: string | null;
}

export interface OperationalAnomaliesResponse extends BaseResponse {
  operationalAnomalies: OperationalAnomalyResource[];
}
