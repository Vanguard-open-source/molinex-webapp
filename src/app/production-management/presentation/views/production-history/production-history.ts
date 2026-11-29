import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AsyncState } from '../../../../shared/presentation/components/async-state/async-state';
import { LocalDatePipe } from '../../../../shared/presentation/pipes/local-date.pipe';
import { toDateInput } from '../../../../shared/presentation/utils/date-time';
import { ProductionManagementStore } from '../../../application/production-management.store';
import { ProductionRecord } from '../../../domain/model/production-record.entity';
import { ProductionStatus } from '../../../domain/model/production-status';

interface ProductionHistoryGroup {
  date: string;
  records: ProductionRecord[];
}

type StatusFilter = ProductionStatus | 'ALL';

@Component({
  imports: [
    AsyncState,
    DatePipe,
    DecimalPipe,
    LocalDatePipe,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinner,
    MatSelectModule,
    RouterLink,
    TranslatePipe,
  ],
  selector: 'app-production-history',
  styleUrl: './production-history.css',
  templateUrl: './production-history.html',
})
export class ProductionHistory {
  protected readonly store = inject(ProductionManagementStore);
  protected readonly statuses: readonly StatusFilter[] = [
    'ALL',
    'REGISTERED',
    'IN_PROGRESS',
    'COMPLETED',
  ];
  protected readonly dateFrom = signal('');
  protected readonly dateTo = signal('');
  protected readonly batchId = signal(0);
  protected readonly status = signal<StatusFilter>('ALL');
  protected readonly invalidPeriod = computed(() =>
    Boolean(this.dateFrom() && this.dateTo() && this.dateFrom() > this.dateTo()),
  );
  protected readonly batchMap = computed(
    () => new Map(this.store.productionBatches().map((batch) => [batch.id, batch])),
  );
  /** The API filters the period; batch and status narrow the returned records. */
  protected readonly filteredRecords = computed(() => {
    if (this.invalidPeriod()) return [];

    return this.store
      .history()
      .filter((record) => {
        const matchesBatch = this.batchId() === 0 || record.batchId === this.batchId();
        const matchesStatus = this.status() === 'ALL' || record.details.status === this.status();
        return matchesBatch && matchesStatus;
      })
      .sort((first, second) => second.recordedAt.getTime() - first.recordedAt.getTime());
  });
  protected readonly historyGroups = computed<ProductionHistoryGroup[]>(() => {
    const groups = new Map<string, ProductionRecord[]>();
    for (const record of this.filteredRecords()) {
      const date = toDateInput(record.recordedAt);
      groups.set(date, [...(groups.get(date) ?? []), record]);
    }
    return [...groups.entries()].map(([date, records]) => ({ date, records }));
  });
  protected readonly processedWeightKilograms = computed(() =>
    this.filteredRecords().reduce(
      (total, record) =>
        total +
        (record.details.processedWeight.unit === 'METRIC_TON'
          ? record.details.processedWeight.value * 1000
          : record.details.processedWeight.value),
      0,
    ),
  );
  protected readonly completedCount = computed(
    () => this.filteredRecords().filter((record) => record.details.status === 'COMPLETED').length,
  );
  protected readonly involvedBatchCount = computed(
    () => new Set(this.filteredRecords().map((record) => record.batchId)).size,
  );

  constructor() {
    this.reload();
  }

  protected reload(): void {
    this.store.loadBatches();
    this.#loadPeriod();
  }

  protected updateDateFrom(event: Event): void {
    this.dateFrom.set((event.target as HTMLInputElement).value);
    this.#loadPeriod();
  }

  protected updateDateTo(event: Event): void {
    this.dateTo.set((event.target as HTMLInputElement).value);
    this.#loadPeriod();
  }

  protected clearFilters(): void {
    const reloadPeriod = Boolean(this.dateFrom() || this.dateTo());
    this.dateFrom.set('');
    this.dateTo.set('');
    this.batchId.set(0);
    this.status.set('ALL');
    if (reloadPeriod) this.#loadPeriod();
  }

  protected measurementUnitSymbol(unit: string): string {
    return unit === 'METRIC_TON' ? 't' : 'kg';
  }

  /** The chosen days are whole days in the browser time zone. */
  #loadPeriod(): void {
    if (this.invalidPeriod()) return;
    const from = this.dateFrom();
    const to = this.dateTo();
    this.store.loadHistory({
      from: from ? new Date(`${from}T00:00:00`).toISOString() : null,
      to: to ? new Date(`${to}T23:59:59.999`).toISOString() : null,
    });
  }
}
