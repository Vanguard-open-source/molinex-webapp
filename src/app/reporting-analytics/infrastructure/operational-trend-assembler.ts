import { OperationalTrend } from '../domain/model/operational-trend';
import { OperationalTrendResource } from './reporting.response';

export const toOperationalTrend = (resource: OperationalTrendResource): OperationalTrend => ({
  indicator: resource.indicator,
  unit: resource.unit,
  points: resource.points
    .map((point) => ({
      recordedAt: new Date(point.recordedAt),
      value: point.value,
    }))
    .sort((first, second) => first.recordedAt.getTime() - second.recordedAt.getTime()),
});
