import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { intelligenceUrl } from '../infrastructure/intelligence-api-endpoint';
import { OperationalIntelligenceStore } from './operational-intelligence.store';

describe('Recommendations after anomaly resolution', () => {
  afterEach(() => TestBed.inject(HttpTestingController).verify());
  it('keeps recommendations on rejection and excludes resolved anomalies from a late response', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const store = TestBed.inject(OperationalIntelligenceStore),
      http = TestBed.inject(HttpTestingController);
    const recommendations = [
      {
        machineId: 7,
        anomalyId: 2,
        variableName: 'temperature',
        suggestedAction: 'Inspect cooling',
        priority: 'HIGH',
      },
      {
        machineId: 8,
        anomalyId: 3,
        variableName: 'vibration',
        suggestedAction: 'Inspect bearings',
        priority: 'MEDIUM',
      },
    ];
    store.loadRecommendations(null);
    http.expectOne(intelligenceUrl('/maintenance-recommendations')).flush(recommendations);
    store.resolveAnomaly(2).subscribe({ error: () => undefined });
    http
      .expectOne(intelligenceUrl('/operational-anomalies/2/resolution'))
      .flush({ detail: 'Conflict' }, { status: 409, statusText: 'Conflict' });
    expect(store.recommendations().map((r) => r.anomalyId)).toEqual([2, 3]);
    store.loadRecommendations(null);
    const late = http.expectOne(intelligenceUrl('/maintenance-recommendations'));
    store.resolveAnomaly(2).subscribe();
    http
      .expectOne(intelligenceUrl('/operational-anomalies/2/resolution'))
      .flush({
        id: 2,
        readingId: 3,
        variableName: 'temperature',
        measuredValue: 85,
        unitSymbol: 'C',
        minimumValue: null,
        maximumValue: 80,
        detectedAt: '2026-11-28T10:00:00Z',
        status: 'RESOLVED',
        priority: 'HIGH',
        recommendation: 'Inspect cooling',
      });
    late.flush(recommendations);
    expect(store.recommendations().map((r) => r.anomalyId)).toEqual([3]);
    expect(store.failed('resolve-anomaly')).toBeNull();
  });
});
