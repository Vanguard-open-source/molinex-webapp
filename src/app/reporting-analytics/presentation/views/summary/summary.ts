import { DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AsyncState } from '../../../../shared/presentation/components/async-state/async-state';
import { ReportingStore } from '../../../application/reporting.store';
import { ReportHeader } from '../../components/report-header/report-header';
import { metricKey, unitSymbol } from '../../utils/report-labels';

@Component({
  selector: 'app-operational-summary-report',
  imports: [AsyncState, DecimalPipe, ReportHeader, TranslatePipe],
  styleUrl: '../report-view.css',
  templateUrl: './summary.html',
})
export class OperationalSummaryReport {
  protected readonly store = inject(ReportingStore);
  protected readonly metricKey = metricKey;
  protected readonly unitSymbol = unitSymbol;

  constructor() {
    this.load();
  }

  protected load(): void {
    this.store.loadSummary();
  }
}
