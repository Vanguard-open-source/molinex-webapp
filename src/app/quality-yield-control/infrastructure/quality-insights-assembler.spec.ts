import { toRiceComposition, toYieldIndicators } from './quality-insights-assembler';
import { QualityAssessmentResource } from './quality-assessments.response';
import { IndicatorResource } from './quality-insights.response';

describe('quality insights availability', () => {
  it('distinguishes a recorded zero yield from missing observations', () => {
    const recorded: IndicatorResource = {
      indicator: 'YIELD_PERCENTAGE',
      value: 0,
      unit: '%',
      available: true,
      reason: null,
      source: 'QUALITY_ASSESSMENT',
      sourceId: 11,
      productionRecordId: 8,
      observedAt: '2026-11-20T10:00:00Z',
    };

    const result = toYieldIndicators({
      indicators: [
        recorded,
        {
          ...recorded,
          available: false,
          value: null,
          reason: 'No observations for the requested dataset',
          sourceId: null,
          productionRecordId: null,
          observedAt: null,
        },
      ],
    });

    expect(result).toMatchObject([
      { available: true, value: 0, reason: null, observedAt: new Date(recorded.observedAt!) },
      {
        available: false,
        value: null,
        reason: 'No observations for the requested dataset',
        observedAt: null,
      },
    ]);
  });
});

describe('rice composition', () => {
  it('keeps individual assessment sources and measurements for the batch', () => {
    const first: QualityAssessmentResource = {
      id: 31,
      productionRecordId: 101,
      assessedAt: '2026-11-20T10:00:00Z',
      measurements: [
        {
          indicator: 'WHOLE_GRAIN_PERCENTAGE',
          value: 72,
          expectedMinimum: 65,
          expectedMaximum: 90,
        },
      ],
    };
    const second: QualityAssessmentResource = {
      id: 32,
      productionRecordId: 102,
      assessedAt: '2026-11-20T12:00:00Z',
      measurements: [
        {
          indicator: 'WHOLE_GRAIN_PERCENTAGE',
          value: 84,
          expectedMinimum: 70,
          expectedMaximum: 95,
        },
      ],
    };

    const result = toRiceComposition({
      batchId: 7,
      available: true,
      reason: null,
      assessments: [first, second],
    });

    expect(result).toMatchObject({ batchId: 7, available: true, reason: null });
    expect(
      result.assessments.map((assessment) => ({
        id: assessment.id,
        process: assessment.productionRecordId,
        date: assessment.assessedAt.toISOString(),
        wholeGrain: assessment.measurementValue('WHOLE_GRAIN_PERCENTAGE'),
      })),
    ).toEqual([
      { id: 31, process: 101, date: '2026-11-20T10:00:00.000Z', wholeGrain: 72 },
      { id: 32, process: 102, date: '2026-11-20T12:00:00.000Z', wholeGrain: 84 },
    ]);
  });
});
