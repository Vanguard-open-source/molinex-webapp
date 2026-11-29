import { DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AsyncState } from '../../../../shared/presentation/components/async-state/async-state';
import { ReportingStore } from '../../../application/reporting.store';
import { ReportCategory } from '../../../domain/model/report';
import { ReportHeader } from '../../components/report-header/report-header';
import { dimensionLabels, metricKey, unitSymbol } from '../../utils/report-labels';

/** Production or maintenance report, according to the route data. */
@Component({
  selector: 'app-detail-report',
  imports: [AsyncState, DecimalPipe, ReportHeader, TranslatePipe],
  styleUrl: '../report-view.css',
  templateUrl: './detail-report.html',
})
export class DetailReport {
  protected readonly store = inject(ReportingStore);
  protected readonly category = inject(ActivatedRoute).snapshot.data['category'] as ReportCategory;
  protected readonly metricKey = metricKey;
  protected readonly unitSymbol = unitSymbol;
  protected readonly rows = computed(() =>
    (this.store.report()?.rows ?? []).map((row) => ({
      dimensions: dimensionLabels(row.dimensions),
      metrics: row.metrics,
    })),
  );

  constructor() {
    this.load();
  }

  protected load(): void {
    this.store.loadReport(this.category);
  }
}
