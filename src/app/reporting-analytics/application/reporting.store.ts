import { computed, inject, Injectable, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { TrendQuery } from '../domain/model/operational-trend';
import { ReportCategory } from '../domain/model/report';
import { isValidPeriod, ReportPeriod } from '../domain/model/report-period';
import { ReportingApi } from '../infrastructure/reporting-api';

export type ReportingOperation = 'load-summary' | 'load-report' | 'load-trend' | 'load-metrics';

function defaultPeriod(): ReportPeriod {
  const end = new Date().toISOString().slice(0, 10);
  return { start: end.slice(0, 8) + '01', end };
}

@Injectable({ providedIn: 'root' })
export class ReportingStore {
  readonly #api = inject(ReportingApi);
  readonly #period = signal(defaultPeriod());
  readonly period = this.#period.asReadonly();
  readonly #summaryRequest = signal<ReportPeriod | undefined>(undefined);
  readonly #metricsRequest = signal<ReportPeriod | undefined>(undefined);
  readonly #reportRequest = signal<{ period: ReportPeriod; category: ReportCategory } | undefined>(
    undefined,
  );
  readonly #trendRequest = signal<{ period: ReportPeriod; query: TrendQuery } | undefined>(
    undefined,
  );

  readonly #summary = rxResource({
    params: this.#summaryRequest,
    stream: ({ params }) => this.#api.getSummary(params),
  });
  readonly #metrics = rxResource({
    params: this.#metricsRequest,
    stream: ({ params }) => this.#api.getSummary(params),
  });
  readonly #report = rxResource({
    params: this.#reportRequest,
    stream: ({ params }) => this.#api.getReport(params.category, params.period),
  });
  readonly #trend = rxResource({
    params: this.#trendRequest,
    stream: ({ params }) => this.#api.getTrend(params.period, params.query),
  });

  readonly #resources = {
    'load-summary': this.#summary,
    'load-report': this.#report,
    'load-trend': this.#trend,
    'load-metrics': this.#metrics,
  } as const;

  readonly loading = computed(() =>
    Object.values(this.#resources).some((resource) => resource.isLoading()),
  );
  readonly summary = computed(() => (this.#summary.hasValue() ? this.#summary.value() : null));
  readonly report = computed(() => (this.#report.hasValue() ? this.#report.value() : null));
  readonly trend = computed(() => (this.#trend.hasValue() ? this.#trend.value() : null));
  readonly observedMetrics = computed(() =>
    this.#metrics.hasValue() ? this.#metrics.value().metrics : [],
  );

  failed(...operations: ReportingOperation[]): Error | null {
    for (const operation of operations) {
      const error = this.#resources[operation].error();
      if (error) return error;
    }
    return null;
  }

  setPeriod(period: ReportPeriod): void {
    const current = this.period();
    if (current.start === period.start && current.end === period.end) return;
    this.#period.set({ ...period });
    this.#summaryRequest.set(undefined);
    this.#metricsRequest.set(undefined);
    this.#reportRequest.set(undefined);
    this.clearTrend();
  }

  loadSummary(): void {
    const period = this.period();
    this.#summaryRequest.set(isValidPeriod(period) ? { ...period } : undefined);
  }

  loadReport(category: ReportCategory): void {
    const period = this.period();
    this.#reportRequest.set(isValidPeriod(period) ? { period, category } : undefined);
  }

  loadObservedMetrics(): void {
    const period = this.period();
    this.#metricsRequest.set(isValidPeriod(period) ? { ...period } : undefined);
  }

  loadTrend(query: TrendQuery): void {
    const period = this.period();
    this.#trendRequest.set(
      isValidPeriod(period) && query.indicator.trim() ? { period, query: { ...query } } : undefined,
    );
  }

  clearTrend(): void {
    this.#trendRequest.set(undefined);
  }
}
