import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PlanPurchaseStore } from './plan-purchase.store';
import { apiUrl } from '../../shared/infrastructure/api-url';
describe('checkout cancellation recovery', () => {
  afterEach(() => {
    localStorage.removeItem('molinex-private-purchase-v1');
  });
  it('retains a pending capability after checkout failure and reuses it for an explicit retry', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const store = TestBed.inject(PlanPurchaseStore),
      http = TestBed.inject(HttpTestingController);
    const key = { id: crypto.randomUUID(), token: 'a'.repeat(43) };
    store.restore(JSON.stringify(key));
    store.refresh().subscribe();
    http
      .expectOne(apiUrl('/purchases/' + key.id))
      .flush({
        id: key.id,
        email: 'demo@example.test',
        planCode: 'BASIC',
        state: 'PENDING_PAYMENT',
      });
    store.checkout().subscribe({ error: () => {} });
    http
      .expectOne(apiUrl('/purchases/' + key.id + '/checkout'))
      .flush({}, { status: 503, statusText: 'Unavailable' });
    expect(store.purchase()?.state).toBe('PENDING_PAYMENT');
    expect(store.recovery()).toEqual(key);
    store.checkout().subscribe();
    const retry = http.expectOne(apiUrl('/purchases/' + key.id + '/checkout'));
    expect(retry.request.headers.get('X-Purchase-Token')).toBe(key.token);
    retry.flush({ url: 'https://checkout.stripe.com/demo' });
    expect(store.purchase()?.state).toBe('PENDING_PAYMENT');
    http.verify();
  });
});
