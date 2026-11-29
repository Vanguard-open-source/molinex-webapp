import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PlanPurchaseStore } from './plan-purchase.store';
import { apiUrl } from '../../shared/infrastructure/api-url';
describe('purchase browser reload', () => {
  afterEach(() => {
    localStorage.removeItem('molinex-private-purchase-v1');
    TestBed.resetTestingModule();
  });
  it('recovers a pending purchase in a new application instance without creating or checking out again', () => {
    const key = { id: crypto.randomUUID(), token: 'a'.repeat(43) };
    localStorage.setItem('molinex-private-purchase-v1', JSON.stringify(key));
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const store = TestBed.inject(PlanPurchaseStore),
      http = TestBed.inject(HttpTestingController);
    expect(store.recovery()).toEqual(key);
    store.refresh().subscribe();
    const get = http.expectOne(apiUrl('/purchases/' + key.id));
    expect(get.request.method).toBe('GET');
    expect(get.request.headers.get('X-Purchase-Token')).toBe(key.token);
    get.flush({
      id: key.id,
      email: 'demo@example.test',
      planCode: 'BASIC',
      state: 'PENDING_PAYMENT',
    });
    expect(store.purchase()?.state).toBe('PENDING_PAYMENT');
    http.verify();
  });
});
