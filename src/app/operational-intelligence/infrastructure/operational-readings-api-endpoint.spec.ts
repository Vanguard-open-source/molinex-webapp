import { provideHttpClient, HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { OperationalReadingsApiEndpoint } from './operational-readings-api-endpoint';
import { OperationalReadingAssembler } from './operational-reading-assembler';
import { intelligenceUrl } from './intelligence-api-endpoint';
import { ApiError } from '../../shared/infrastructure/api-error';

const resource = {
  id: 1,
  machineId: 7,
  variableName: 'temperature',
  value: 0,
  unitSymbol: 'C',
  recordedAt: '2026-11-28T10:00:00.000Z',
};
describe('Reading HTTP contract', () => {
  let endpoint: OperationalReadingsApiEndpoint;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    endpoint = new OperationalReadingsApiEndpoint(TestBed.inject(HttpClient));
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  it('sends only an explicit machine filter and preserves a zero reading with its unit and timestamp', () => {
    let value: number | undefined;
    endpoint.getAll({ machineId: 7, status: null }).subscribe((items) => {
      value = items[0].value;
      expect(items[0].unitSymbol).toBe('C');
      expect(items[0].recordedAt.toISOString()).toBe(resource.recordedAt);
    });
    const request = http.expectOne((req) => req.url === intelligenceUrl('/operational-readings'));
    expect(request.request.params.get('machineId')).toBe('7');
    expect(request.request.params.has('status')).toBe(false);
    request.flush([resource]);
    expect(value).toBe(0);
  });
  it('posts reading fields while leaving identity assignment to the backend', () => {
    const reading = new OperationalReadingAssembler().toEntityFromResource({ ...resource, id: 0 });
    let id: number | undefined;
    endpoint.create(reading).subscribe((created) => (id = created.id));
    const request = http.expectOne(intelligenceUrl('/operational-readings'));
    expect(request.request.method).toBe('POST');
    expect(request.request.body).not.toHaveProperty('id');
    expect(request.request.body.value).toBe(0);
    request.flush({ ...resource, id: 25 });
    expect(id).toBe(25);
  });
  it('preserves backend problem details for rejected access without retrying', () => {
    let error: ApiError | undefined;
    endpoint.getAll().subscribe({ error: (value) => (error = value) });
    http
      .expectOne(intelligenceUrl('/operational-readings'))
      .flush(
        { code: 'FORBIDDEN', detail: 'Access denied' },
        { status: 403, statusText: 'Forbidden' },
      );
    expect(error?.status).toBe(403);
    expect(error?.explanation).toBe('Access denied');
  });
  it('accepts an empty response envelope without making up measurements', () => {
    let count = -1;
    endpoint.getAll().subscribe((items) => (count = items.length));
    http.expectOne(intelligenceUrl('/operational-readings')).flush({ operationalReadings: [] });
    expect(count).toBe(0);
  });
});
