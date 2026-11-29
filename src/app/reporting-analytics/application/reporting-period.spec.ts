import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { ReportingApi } from '../infrastructure/reporting-api';
import { DetailReport } from '../presentation/views/detail-report/detail-report';
import { OperationalSummaryReport } from '../presentation/views/summary/summary';
import { ReportingStore } from './reporting.store';

const period = { start: '2026-11-04', end: '2026-11-17' };

describe('reporting period isolation', () => {
  it('uses the applied summary period when opening a detail report', () => {
    const getSummary = vi.fn(() => of({ ...period, metrics: [] }));
    const getReport = vi.fn(() => of({ ...period, rows: [] }));
    TestBed.configureTestingModule({
      providers: [
        { provide: ReportingApi, useValue: { getSummary, getReport } },
        { provide: ActivatedRoute, useValue: { snapshot: { data: { category: 'maintenance' } } } },
      ],
    });
    const store = TestBed.inject(ReportingStore);
    store.setPeriod(period);

    TestBed.runInInjectionContext(() => new OperationalSummaryReport());
    TestBed.tick();
    TestBed.runInInjectionContext(() => new DetailReport());
    TestBed.tick();

    expect(getSummary).toHaveBeenCalledExactlyOnceWith(period);
    expect(getReport).toHaveBeenCalledExactlyOnceWith('maintenance', period);
    expect(store.period()).toEqual(period);
  });
});

describe('an empty operational summary', () => {
  it('shows the empty state and renders no metric cards', async () => {
    TestBed.configureTestingModule({
      imports: [OperationalSummaryReport],
      providers: [
        provideRouter([]),
        provideTranslateService({ lang: 'en' }),
        { provide: ReportingApi, useValue: { getSummary: () => of({ ...period, metrics: [] }) } },
      ],
    });
    TestBed.inject(TranslateService).setTranslation('en', {
      reports: { empty: 'There is no data for this period.' },
    });
    TestBed.inject(ReportingStore).setPeriod(period);

    const fixture = TestBed.createComponent(OperationalSummaryReport);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('[role="status"]')?.textContent).toContain(
      'There is no data for this period.',
    );
    expect(element.querySelector('.card-grid')).toBeNull();
  });
});
