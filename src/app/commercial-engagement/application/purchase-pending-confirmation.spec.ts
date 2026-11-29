import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PlanPurchaseStore } from './plan-purchase.store';
import { apiUrl } from '../../shared/infrastructure/api-url';
import { convertToParamMap, ActivatedRoute } from '@angular/router';
import { PlanPurchaseView } from '../presentation/views/plan-purchase/plan-purchase';
describe('Stripe redirect versus webhook confirmation', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    localStorage.removeItem('molinex-private-purchase-v1');
  });
  it('keeps payment pending even when the return URL claims success', () => {
    const key = { id: crypto.randomUUID(), token: 'a'.repeat(43) };
    localStorage.setItem('molinex-private-purchase-v1', JSON.stringify(key));
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: convertToParamMap({ payment: 'success' }) } },
        },
      ],
    });
    TestBed.runInInjectionContext(() => new PlanPurchaseView());
    const store = TestBed.inject(PlanPurchaseStore),
      http = TestBed.inject(HttpTestingController);
    http
      .expectOne(apiUrl('/purchases/' + key.id))
      .flush({
        id: key.id,
        email: 'demo@example.test',
        planCode: 'BASIC',
        state: 'PENDING_PAYMENT',
      });
    expect(store.purchase()?.state).toBe('PENDING_PAYMENT');
    http.verify();
  });
});
