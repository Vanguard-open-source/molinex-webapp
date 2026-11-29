import { QualityAssessmentResource } from './quality-assessments.response';

export interface RiceCompositionResource {
  batchId: number;
  available: boolean;
  reason: string | null;
  assessments: QualityAssessmentResource[] | null;
}

export interface IndicatorResource {
  indicator: string;
  value: number | null;
  unit: string | null;
  available: boolean;
  reason: string | null;
  source: string;
  sourceId: number | null;
  productionRecordId: number | null;
  observedAt: string | null;
}

export interface IndicatorSetResource {
  indicators: IndicatorResource[];
}
