import { BaseResource, BaseResponse } from '../../shared/infrastructure/base-response';

export interface OperationalReadingResource extends BaseResource<number> {
  machineId: number;
  variableName: string;
  value: number;
  unitSymbol: string;
  recordedAt: string;
}

export interface OperationalReadingsResponse extends BaseResponse {
  operationalReadings: OperationalReadingResource[];
}
