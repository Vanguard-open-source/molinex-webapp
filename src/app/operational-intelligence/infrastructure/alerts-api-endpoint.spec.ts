import { HttpClient, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ApiError } from '../../shared/infrastructure/api-error';
import { AlertsApiEndpoint } from './alerts-api-endpoint';
import { intelligenceUrl } from './intelligence-api-endpoint';
import { OperationalIntelligenceApi } from './operational-intelligence-api';

const alert = {
  id: 1,
  anomalyId: 2,
  priority: 'HIGH' as const,
  status: 'OPEN' as const,
  generatedAt: '2026-11-28T10:00:00.000Z',
};
describe('Alerts and recommendations HTTP contracts', () => {
  let endpoint: AlertsApiEndpoint;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    endpoint = new AlertsApiEndpoint(TestBed.inject(HttpClient));
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  it('queries alerts by machine and lifecycle state', () => {
    endpoint
      .getAll({ machineId: 7, status: 'OPEN' })
      .subscribe((items) => expect(items[0].generatedAt.toISOString()).toBe(alert.generatedAt));
    const request = http.expectOne((req) => req.url === intelligenceUrl('/alerts'));
    expect(request.request.params.get('machineId')).toBe('7');
    expect(request.request.params.get('status')).toBe('OPEN');
    request.flush([alert]);
  });
  it('acknowledges and closes through the two server transitions', () => {
    endpoint.acknowledge(1).subscribe((item) => expect(item.canClose).toBe(true));
    const acknowledge = http.expectOne(intelligenceUrl('/alerts/1/acknowledgement'));
    expect(acknowledge.request.method).toBe('PUT');
    acknowledge.flush({ ...alert, status: 'ACKNOWLEDGED' });
    endpoint.close(1).subscribe((item) => expect(item.status).toBe('CLOSED'));
    const close = http.expectOne(intelligenceUrl('/alerts/1/closure'));
    expect(close.request.method).toBe('PUT');
    close.flush({ ...alert, status: 'CLOSED' });
  });
  it('preserves a closure conflict as a structured error', () => {
    let failure: ApiError | undefined;
    endpoint.close(1).subscribe({ error: (error) => (failure = error) });
    http
      .expectOne(intelligenceUrl('/alerts/1/closure'))
      .flush({ detail: 'Acknowledge first' }, { status: 409, statusText: 'Conflict' });
    expect(failure?.status).toBe(409);
    expect(failure?.explanation).toBe('Acknowledge first');
  });
  it('keeps recommendation source identifiers and sends the selected machine filter', () => {
    const api = TestBed.inject(OperationalIntelligenceApi);
    const recommendation = {
      machineId: 7,
      anomalyId: 2,
      variableName: 'temperature',
      suggestedAction: 'Inspect cooling',
      priority: 'HIGH',
    };
    api.getRecommendations(7).subscribe((items) => expect(items).toEqual([recommendation]));
    const request = http.expectOne(
      (req) => req.url === intelligenceUrl('/maintenance-recommendations'),
    );
    expect(request.request.params.get('machineId')).toBe('7');
    request.flush([recommendation]);
  });
});
