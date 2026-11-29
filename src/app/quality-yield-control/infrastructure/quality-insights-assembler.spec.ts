import { toYieldIndicators } from './quality-insights-assembler';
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
