import { nearestIndex, niceTicks } from './chart-scale';
import { dimensionLabels, metricKey, unitSymbol } from './report-labels';

describe('report presentation', () => {
  it('builds clean axis ticks that cover the data', () => {
    expect(niceTicks(22, 78)).toEqual([20, 40, 60, 80]);
    const flat = niceTicks(5, 5);
    expect(flat[0]).toBeLessThanOrEqual(4);
    expect(flat[flat.length - 1]).toBeGreaterThanOrEqual(6);
  });

  it('selects the point closest to the pointer', () => {
    expect(nearestIndex([10, 50, 90], 62)).toBe(1);
  });

  it('shows unknown names as the server sends them', () => {
    expect(metricKey('processed-weight')).toBe('metric-names.processed-weight');
    expect(metricKey('vibration')).toBe('vibration');
    expect(unitSymbol('C')).toBe('°C');
  });

  it('lists descriptive dimensions only', () => {
    expect(
      dimensionLabels({ status: 'COMPLETED', batchId: '3', sourceContext: 'production.records' }),
    ).toEqual([
      { label: 'report-dimensions.status', value: 'production-record.statuses.COMPLETED' },
      { label: 'report-dimensions.batchId', value: '3' },
    ]);
  });
});
