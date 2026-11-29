import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { apiUrl } from '../../../../shared/infrastructure/api-url';
import { ProductionHistory } from './production-history';
import { ProductionManagementStore } from '../../../application/production-management.store';
describe('real production history filters', () => {
  it('preserves the selected dates after failure and cancels superseded history queries', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const view = TestBed.runInInjectionContext(() => new ProductionHistory()) as unknown as {
      dateFrom: () => string;
      updateDateFrom: (e: Event) => void;
      reload: () => void;
    };
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(apiUrl('/production-batches')).flush([]);
    const old = http.expectOne(apiUrl('/production-records/history'));
    view.updateDateFrom({ target: { value: '2026-11-01' } } as unknown as Event);
    expect(old.cancelled).toBe(true);
    const filtered = http.expectOne((req) => req.url === apiUrl('/production-records/history'));
    expect(filtered.request.params.get('from')).toContain('2026-11-01');
    filtered.flush({}, { status: 503, statusText: 'Unavailable' });
    expect(view.dateFrom()).toBe('2026-11-01');
    expect(TestBed.inject(ProductionManagementStore).historyError()?.status).toBe(503);
    view.reload();
    http.expectOne(apiUrl('/production-batches')).flush([]);
    const retry = http.expectOne((req) => req.url === apiUrl('/production-records/history'));
    expect(retry.request.params.get('from')).toBe(filtered.request.params.get('from'));
    retry.flush([]);
    http.verify();
  });
});
