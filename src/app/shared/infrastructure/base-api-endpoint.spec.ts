import { HttpClient, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { BaseApiEndpoint } from './base-api-endpoint';
import { ApiError } from './api-error';
interface Item {
  id: number;
  name: string;
}
interface Items {
  items: Item[];
}
const assembler = {
  toEntityFromResource: (item: Item) => ({ ...item }),
  toResourceFromEntity: (item: Item) => item,
  toEntitiesFromResponse: (response: Items) => response.items.map((item) => ({ ...item })),
};
class Endpoint extends BaseApiEndpoint<Item, Item, Items, typeof assembler> {
  constructor(client: HttpClient) {
    super(client, '/test-api/items', assembler);
  }
}
describe('Shared real API contract', () => {
  let endpoint: Endpoint;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    endpoint = new Endpoint(TestBed.inject(HttpClient));
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  it('supports filtered arrays and existing response envelopes', () => {
    let received: Item[] = [];
    endpoint.getAll({ active: false, missing: null }).subscribe((items) => (received = items));
    const filtered = http.expectOne((req) => req.url === '/test-api/items');
    expect(filtered.request.params.get('active')).toBe('false');
    expect(filtered.request.params.has('missing')).toBe(false);
    filtered.flush([{ id: 3, name: 'DEMO' }]);
    expect(received[0].id).toBe(3);
    endpoint.getAll().subscribe((items) => (received = items));
    http.expectOne('/test-api/items').flush({ items: [] });
    expect(received).toEqual([]);
  });
  it('leaves identity assignment to the backend without mutating input', () => {
    const item = { id: 0, name: 'DEMO' };
    let assigned = 0;
    endpoint.create(item).subscribe((result) => (assigned = result.id));
    const request = http.expectOne('/test-api/items');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ name: 'DEMO' });
    expect(item.id).toBe(0);
    request.flush({ id: 7, name: 'DEMO' });
    expect(assigned).toBe(7);
  });
  it('keeps update identity in the URL and preserves localized backend failures', () => {
    let failure: ApiError | undefined;
    endpoint.update({ id: 7, name: 'DEMO' }, 7).subscribe({ error: (error) => (failure = error) });
    const request = http.expectOne('/test-api/items/7');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).not.toHaveProperty('id');
    request.flush(
      { code: 'MACHINE_CONFLICT', detail: 'El codigo ya existe.' },
      { status: 409, statusText: 'Conflict' },
    );
    expect(failure).toBeInstanceOf(ApiError);
    expect(failure?.status).toBe(409);
    expect(failure?.code).toBe('MACHINE_CONFLICT');
    expect(failure?.explanation).toBe('El codigo ya existe.');
  });
});
