import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AsyncState } from '../../../../shared/presentation/components/async-state/async-state';
import { LocalDatePipe } from '../../../../shared/presentation/pipes/local-date.pipe';
import { ReportingStore } from '../../../application/reporting.store';
import { TrendQuery } from '../../../domain/model/operational-trend';
import { ReportHeader } from '../../components/report-header/report-header';
import { TrendChart } from '../../components/trend-chart/trend-chart';
import { KNOWN_METRICS, metricKey, unitSymbol } from '../../utils/report-labels';

interface IndicatorOption extends TrendQuery {
  id: string;
}

const option = (indicator: string, unit: string | null): IndicatorOption => ({
  id: `${indicator}|${unit ?? ''}`,
  indicator,
  unit,
});

@Component({
  selector: 'app-operational-trends',
  imports: [
    AsyncState,
    DecimalPipe,
    LocalDatePipe,
    MatFormFieldModule,
    MatSelectModule,
    ReportHeader,
    TranslatePipe,
    TrendChart,
  ],
  styleUrl: '../report-view.css',
  templateUrl: './trends.html',
})
export class OperationalTrends {
  protected readonly store = inject(ReportingStore);
  readonly #translate = inject(TranslateService);
  protected readonly metricKey = metricKey;
  protected readonly unitSymbol = unitSymbol;
  protected readonly selectedId = signal<string | null>(null);
  readonly #language = toSignal(this.#translate.onLangChange);

  /**
   * The indicators with data in the period, each with its unit. A plan without the dashboard
   * cannot list them, so the known indicators are offered instead.
   */
  protected readonly options = computed<IndicatorOption[]>(() => {
    const observed = this.store.observedMetrics();
    return observed.length
      ? observed.map((metric) => option(metric.name, metric.unit))
      : KNOWN_METRICS.map((name) => option(name, null));
  });
  protected readonly selected = computed(
    () => this.options().find((item) => item.id === this.selectedId()) ?? null,
  );
  protected readonly chartLabel = computed(() => {
    this.#language();
    const trend = this.store.trend();
    return trend ? this.#translate.instant(metricKey(trend.indicator)) : '';
  });

  constructor() {
    this.store.clearTrend();
    this.#loadIndicators();
  }

  protected select(id: string): void {
    this.selectedId.set(id);
    this.loadTrend();
  }

  protected reload(): void {
    this.#loadIndicators();
    this.loadTrend();
  }

  protected loadTrend(): void {
    const [indicator, unit] = this.selectedId()?.split('|') ?? [];
    if (indicator) this.store.loadTrend({ indicator, unit: unit || null });
  }

  #loadIndicators(): void {
    this.store.loadObservedMetrics();
  }
}
