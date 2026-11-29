import { Alert } from './alert.entity';
import { AlertStatus } from './alert-status';
import { AnomalyStatus } from './anomaly-status';
import { OperationalAnomaly } from './operational-anomaly.entity';

describe('Intelligence action availability', () => {
  it.each([
    ['OPEN', true, false],
    ['ACKNOWLEDGED', false, true],
    ['CLOSED', false, false],
  ] as const)(
    'allows only the next legal alert action for %s',
    (status: AlertStatus, acknowledge, close) => {
      const alert = new Alert({
        id: 1,
        anomalyId: 2,
        priority: 'HIGH',
        status,
        generatedAt: new Date('2026-11-28T10:00:00Z'),
      });
      expect(alert.canAcknowledge).toBe(acknowledge);
      expect(alert.canClose).toBe(close);
      expect(alert.status).toBe(status);
    },
  );
  it.each([
    ['DETECTED', true, false],
    ['ACKNOWLEDGED', false, true],
    ['RESOLVED', false, false],
  ] as const)(
    'allows only the next legal anomaly action for %s',
    (status: AnomalyStatus, acknowledge, resolve) => {
      const anomaly = new OperationalAnomaly({
        id: 2,
        readingId: 3,
        variableName: 'temperature',
        measuredValue: 85,
        unitSymbol: 'C',
        minimumValue: null,
        maximumValue: 80,
        detectedAt: new Date('2026-11-28T10:00:00Z'),
        status,
        priority: 'HIGH',
        recommendation: null,
      });
      expect(anomaly.canAcknowledge).toBe(acknowledge);
      expect(anomaly.canResolve).toBe(resolve);
      expect(anomaly.minimumValue).toBeNull();
      expect(anomaly.recommendation).toBeNull();
      expect(anomaly.status).toBe(status);
    },
  );
});
