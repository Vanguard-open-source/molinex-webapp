import { RiceComposition } from '../domain/model/rice-composition';
import { YieldIndicator } from '../domain/model/yield-indicator';
import { QualityAssessmentAssembler } from './quality-assessment-assembler';
import { IndicatorSetResource, RiceCompositionResource } from './quality-insights.response';

const assessmentAssembler = new QualityAssessmentAssembler();

export const toRiceComposition = (resource: RiceCompositionResource): RiceComposition => ({
  batchId: resource.batchId,
  available: resource.available && !!resource.assessments?.length,
  reason: resource.reason,
  assessments: (resource.assessments ?? []).map((assessment) =>
    assessmentAssembler.toEntityFromResource(assessment),
  ),
});

export const toYieldIndicators = (resource: IndicatorSetResource): YieldIndicator[] =>
  resource.indicators.map((item) => ({
    indicator: item.indicator,
    value: item.value,
    unit: item.unit,
    available: item.available && item.value !== null,
    reason: item.reason,
    source: item.source,
    productionRecordId: item.productionRecordId,
    observedAt: item.observedAt ? new Date(item.observedAt) : null,
  }));
