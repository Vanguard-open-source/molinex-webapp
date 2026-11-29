import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PlanPurchaseStore } from './plan-purchase.store';
import { apiUrl } from '../../shared/infrastructure/api-url';
describe('invalid purchase recovery files', () => {
  afterEach(() => {
    localStorage.removeItem('molinex-private-purchase-v1');
  });
  it('preserves the current capability and purchase after invalid JSON, null or an invalid UUID', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const store = TestBed.inject(PlanPurchaseStore);
    const key = { id: crypto.randomUUID(), token: 'a'.repeat(43) };
    store.restore(JSON.stringify(key));
    for (const file of ['{', 'null', JSON.stringify({ id: '-'.repeat(36), token: 'a'.repeat(43) })])
      expect(store.restore(file)).toBe(false);
    expect(store.recovery()).toEqual(key);
    expect(JSON.parse(localStorage.getItem('molinex-private-purchase-v1')!)).toEqual(key);
  });
});
