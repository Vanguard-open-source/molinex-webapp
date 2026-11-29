import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PlanPurchaseStore } from './plan-purchase.store';
import { apiUrl } from '../../shared/infrastructure/api-url';
import { isPublicRequest } from '../../identity-access-management/infrastructure/iam.interceptor';
describe('Visitor purchase recovery', () => {
  let store: PlanPurchaseStore;
  let backend: HttpTestingController;
  beforeEach(() => {
    localStorage.removeItem('molinex-private-purchase-v1');
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(PlanPurchaseStore);
    backend = TestBed.inject(HttpTestingController);
  });
  afterEach(() => {
    backend.verify();
    localStorage.removeItem('molinex-private-purchase-v1');
  });
  it('reuses a private credential after interrupted creation and never sends price or mill identifiers', () => {
    store.start('demo@example.test', 'BASIC').subscribe({ error: () => {} });
    const first = backend.expectOne(apiUrl('/purchases'));
    const id = first.request.body.id;
    const secret = first.request.headers.get('X-Purchase-Token');
    expect(secret?.length).toBe(43);
    expect(first.request.body).toEqual({ id, email: 'demo@example.test', planCode: 'BASIC' });
    first.flush({}, { status: 503, statusText: 'Unavailable' });
    store.start('demo@example.test', 'BASIC').subscribe();
    const retry = backend.expectOne(apiUrl('/purchases'));
    expect(retry.request.headers.get('X-Purchase-Token')).toBe(secret);
    expect(retry.request.body.id).toBe(id);
    retry.flush({ id, email: 'demo@example.test', planCode: 'BASIC', state: 'PENDING_PAYMENT' });
  });
  it('restores recovery from a private file and obtains authoritative state from the API', () => {
    const id = crypto.randomUUID();
    expect(store.restore(JSON.stringify({ id, token: 'a'.repeat(43) }))).toBe(true);
    store.refresh().subscribe();
    backend
      .expectOne(apiUrl(`/purchases/${id}`))
      .flush({ id, email: 'demo@example.test', planCode: 'BASIC', state: 'PAID' });
    expect(store.purchase()?.state).toBe('PAID');
  });
  it('rejects malformed recovery without overwriting the previous credential', () => {
    const key = { id: crypto.randomUUID(), token: 'a'.repeat(43) };
    store.restore(JSON.stringify(key));
    expect(store.restore('{"id":"x","token":"short"}')).toBe(false);
    expect(store.recovery()).toEqual(key);
  });
  it('does not discard a paid or pending purchase and allow an accidental second checkout', () => {
    const id = crypto.randomUUID();
    store.restore(JSON.stringify({ id, token: 'a'.repeat(43) }));
    store.refresh().subscribe();
    backend
      .expectOne(apiUrl(`/purchases/${id}`))
      .flush({ id, email: 'demo@example.test', planCode: 'BASIC', state: 'PAID' });
    store.forgetCompleted();
    expect(store.recovery()?.id).toBe(id);
  });
  it('keeps visitor requests separate from authenticated tenant subscriptions', () => {
    const id = crypto.randomUUID();
    expect(isPublicRequest('POST', '/purchases')).toBe(true);
    expect(isPublicRequest('GET', `/purchases/${id}`)).toBe(true);
    expect(isPublicRequest('POST', `/purchases/${id}/checkout`)).toBe(true);
    expect(isPublicRequest('POST', `/purchases/${id}/cancel`)).toBe(true);
    expect(isPublicRequest('POST', '/subscriptions/1/checkout')).toBe(false);
  });
});
