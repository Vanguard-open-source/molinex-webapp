import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { finalize, of, Subject } from 'rxjs';
import { vi } from 'vitest';
import { OperationalSummary } from '../domain/model/operational-summary';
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

describe('changing a reporting period', () => {
  it('cancels the old request and keeps the newer response when the old one arrives late', async () => {
    const nextPeriod = { start: '2026-11-18', end: '2026-11-24' };
    const oldResponse = new Subject<OperationalSummary>();
    const newResponse = new Subject<OperationalSummary>();
    const canceled = vi.fn();
    const getSummary = vi
      .fn()
      .mockReturnValueOnce(oldResponse.pipe(finalize(canceled)))
      .mockReturnValueOnce(newResponse);
    TestBed.configureTestingModule({
      providers: [{ provide: ReportingApi, useValue: { getSummary } }],
    });
    const store = TestBed.inject(ReportingStore);
    store.setPeriod(period);
    store.loadSummary();
    TestBed.tick();
    expect(getSummary).toHaveBeenNthCalledWith(1, period);

    store.setPeriod(nextPeriod);
    store.loadSummary();
    TestBed.tick();

    expect(getSummary).toHaveBeenNthCalledWith(2, nextPeriod);
    expect(canceled).toHaveBeenCalledTimes(1);
    const current = {
      ...nextPeriod,
      metrics: [{ name: 'processed-weight', value: 12, unit: 'kg' }],
    };
    newResponse.next(current);
    newResponse.complete();
    oldResponse.next({ ...period, metrics: [{ name: 'processed-weight', value: 99, unit: 'kg' }] });
    oldResponse.complete();

    await vi.waitFor(() => expect(store.summary()).toEqual(current));
    expect(store.loading()).toBe(false);
  });
});
