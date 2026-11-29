import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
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
