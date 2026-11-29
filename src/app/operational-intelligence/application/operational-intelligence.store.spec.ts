import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { intelligenceUrl as apiUrl } from '../infrastructure/intelligence-api-endpoint';
import { OperationalIntelligenceStore } from './operational-intelligence.store';

const anomaly = (status: string) => ({
  id: 1,
  readingId: 2,
  variableName: 'temperature',
  measuredValue: 91,
  unitSymbol: 'C',
  minimumValue: 0,
  maximumValue: 80,
  detectedAt: '2026-11-20T10:00:00Z',
  status,
  priority: 'HIGH',
  recommendation: 'Inspect cooling',
});

describe('OperationalIntelligenceStore', () => {
  let store: OperationalIntelligenceStore;
  let backend: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(OperationalIntelligenceStore);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => backend.verify());

  it('orders readings by their server timestamp while preserving units and measurements', () => {
    store.loadReadings(7);
    const earlier = {
      id: 1,
      machineId: 7,
      variableName: 'temperature',
      value: 0,
      unitSymbol: 'C',
      recordedAt: '2026-11-20T10:00:00Z',
    };
    const later = { ...earlier, id: 2, value: -0.25, recordedAt: '2026-11-20T11:00:00Z' };
    backend
      .expectOne((request) => request.url === apiUrl('/operational-readings'))
      .flush([earlier, later]);
    expect(store.readings().map((item) => item.id)).toEqual([2, 1]);
    expect(store.readings().map((item) => [item.value, item.unitSymbol])).toEqual([
      [-0.25, 'C'],
      [0, 'C'],
    ]);
  });

  it('keeps working when machines cannot be read', () => {
    store.loadMachines();
    backend.expectOne(apiUrl('/machines')).flush({}, { status: 403, statusText: 'Forbidden' });

    expect(store.machinesUnavailable()).toBe(true);
    expect(store.machineLabel(4)).toBe('#4');
    expect(store.failed('load-readings', 'load-anomalies')).toBeNull();
  });

  it('moves an anomaly forward with the state the server returns', () => {
    store.loadAnomalies({ machineId: null, status: null });
    backend.expectOne(apiUrl('/operational-anomalies')).flush([anomaly('DETECTED')]);
    expect(store.anomalies()[0].canAcknowledge).toBe(true);
    expect(store.anomalies()[0].canResolve).toBe(false);

    store.acknowledgeAnomaly(1).subscribe();
    const request = backend.expectOne(apiUrl('/operational-anomalies/1/acknowledgement'));
    expect(request.request.method).toBe('PUT');
    request.flush(anomaly('ACKNOWLEDGED'));

    expect(store.anomalies()[0].canResolve).toBe(true);
  });
});
