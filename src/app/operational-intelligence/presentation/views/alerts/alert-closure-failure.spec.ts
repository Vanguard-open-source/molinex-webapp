import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { OperationalIntelligenceStore } from '../../../application/operational-intelligence.store';
import { intelligenceUrl } from '../../../infrastructure/intelligence-api-endpoint';
import { AlertList } from './alerts';

describe('Rejected alert closure', () => {
  afterEach(() => TestBed.inject(HttpTestingController).verify());
  it('keeps the acknowledged alert and reports the failure without retrying the write', () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslateService({ lang: 'en' }),
      ],
    });
    const fixture = TestBed.createComponent(AlertList);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(intelligenceUrl('/machines')).flush([]);
    http.expectOne(intelligenceUrl('/operational-anomalies')).flush([]);
    http
      .expectOne(intelligenceUrl('/alerts'))
      .flush([
        {
          id: 4,
          anomalyId: 2,
          status: 'ACKNOWLEDGED',
          priority: 'HIGH',
          generatedAt: '2026-11-28T10:00:00Z',
        },
      ]);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('tbody button').click();
    expect(TestBed.inject(OperationalIntelligenceStore).alerts()[0].status).toBe('ACKNOWLEDGED');
    http
      .expectOne(intelligenceUrl('/alerts/4/closure'))
      .flush({ detail: 'Anomaly remains open' }, { status: 409, statusText: 'Conflict' });
    fixture.detectChanges();
    const store = TestBed.inject(OperationalIntelligenceStore);
    expect(store.alerts()[0].status).toBe('ACKNOWLEDGED');
    expect(store.failed('close-alert')?.status).toBe(409);
    expect(store.loading()).toBe(false);
    expect(fixture.nativeElement.querySelector('[role="alert"]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('tbody').textContent).toContain('ACKNOWLEDGED');
    http.expectNone(intelligenceUrl('/alerts/4/closure'));
    expect(fixture.nativeElement.querySelector('tbody button').disabled).toBe(false);
  });
});
