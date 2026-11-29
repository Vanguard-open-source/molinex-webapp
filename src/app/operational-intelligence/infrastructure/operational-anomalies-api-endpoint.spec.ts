import { provideHttpClient, HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { OperationalAnomaliesApiEndpoint } from './operational-anomalies-api-endpoint';
import { intelligenceUrl } from './intelligence-api-endpoint';
import { ApiError } from '../../shared/infrastructure/api-error';

const resource = {
  id: 2,
  readingId: 3,
  variableName: 'temperature',
  measuredValue: 85,
  unitSymbol: 'C',
  minimumValue: null,
  maximumValue: 80,
  detectedAt: '2026-11-28T10:00:00.000Z',
  status: 'DETECTED' as const,
  priority: 'HIGH' as const,
  recommendation: null,
};
describe('Anomaly HTTP contract', () => {
  let endpoint: OperationalAnomaliesApiEndpoint;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    endpoint = new OperationalAnomaliesApiEndpoint(TestBed.inject(HttpClient));
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  it('queries machine and status filters and preserves unknown limits and recommendations', () => {
    endpoint.getAll({ machineId: 7, status: 'DETECTED' }).subscribe((items) => {
      expect(items[0].minimumValue).toBeNull();
      expect(items[0].recommendation).toBeNull();
      expect(items[0].detectedAt.toISOString()).toBe(resource.detectedAt);
    });
    const request = http.expectOne((req) => req.url === intelligenceUrl('/operational-anomalies'));
    expect(request.request.params.get('machineId')).toBe('7');
    expect(request.request.params.get('status')).toBe('DETECTED');
    request.flush([resource]);
  });
  it('acknowledges using the documented PUT and trusts the returned lifecycle state', () => {
    let acknowledged = false;
    endpoint.acknowledge(2).subscribe((anomaly) => (acknowledged = anomaly.canResolve));
    const request = http.expectOne(intelligenceUrl('/operational-anomalies/2/acknowledgement'));
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toBeNull();
    request.flush({ ...resource, status: 'ACKNOWLEDGED' });
    expect(acknowledged).toBe(true);
  });
  it('resolves through the documented endpoint without inventing the result', () => {
    let resolved = false;
    endpoint.resolve(2).subscribe((anomaly) => (resolved = anomaly.status === 'RESOLVED'));
    const request = http.expectOne(intelligenceUrl('/operational-anomalies/2/resolution'));
    expect(request.request.method).toBe('PUT');
    request.flush({ ...resource, status: 'RESOLVED' });
    expect(resolved).toBe(true);
  });
  it('keeps a transition rejection as a structured conflict', () => {
    let failure: ApiError | undefined;
    endpoint.resolve(2).subscribe({ error: (error) => (failure = error) });
    http
      .expectOne(intelligenceUrl('/operational-anomalies/2/resolution'))
      .flush({ detail: 'Acknowledge first' }, { status: 409, statusText: 'Conflict' });
    expect(failure?.status).toBe(409);
    expect(failure?.explanation).toBe('Acknowledge first');
  });
});
