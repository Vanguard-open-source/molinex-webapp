import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator } from '@angular/material/paginator';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatSort, MatSortHeader } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AsyncState } from '../../../../shared/presentation/components/async-state/async-state';
import { LocalDatePipe } from '../../../../shared/presentation/pipes/local-date.pipe';
import { ProductionManagementStore } from '../../../application/production-management.store';

@Component({
  imports: [
    AsyncState,
    DecimalPipe,
    LocalDatePipe,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatPaginator,
    MatProgressSpinner,
    MatSort,
    MatSortHeader,
    MatTableModule,
    TranslatePipe,
  ],
  selector: 'app-production-batch-list',
  styleUrl: './production-batch-list.css',
  templateUrl: './production-batch-list.html',
})
export class ProductionBatchList {
  protected readonly store = inject(ProductionManagementStore);
  readonly #router = inject(Router);
  protected readonly displayedColumns = [
    'code',
    'reception',
    'supplier',
    'quantity',
    'registeredAt',
  ];
  protected readonly sort = viewChild(MatSort);
  protected readonly paginator = viewChild(MatPaginator);
  protected readonly searchTerm = signal('');
  protected readonly linkedReceptionCount = computed(() => {
    const receptionMap = this.store.rawMaterialReceptionMap();
    return new Set(
      this.store
        .productionBatches()
        .filter((batch) => receptionMap.has(batch.receptionId))
        .map((batch) => batch.receptionId),
    ).size;
  });
  protected readonly registeredTodayCount = computed(() => {
    const today = new Date();
    return this.store
      .productionBatches()
      .filter((batch) => this.#isSameLocalDate(batch.registeredAt, today)).length;
  });
  protected readonly filteredProductionBatches = computed(() => {
    const searchTerm = this.searchTerm().trim().toLocaleLowerCase();
    if (!searchTerm) return this.store.productionBatches();

    const receptionMap = this.store.rawMaterialReceptionMap();
    return this.store.productionBatches().filter((batch) => {
      const reception = receptionMap.get(batch.receptionId);
      return [
        batch.code,
        batch.receptionId.toString(),
        reception?.supplierName ?? '',
        reception?.originDescription ?? '',
      ].some((value) => value.toLocaleLowerCase().includes(searchTerm));
    });
  });

  protected readonly dataSource = computed(() => {
    const source = new MatTableDataSource(this.filteredProductionBatches());
    const sort = this.sort();
    const paginator = this.paginator();

    source.sortingDataAccessor = (batch, column) => {
      if (column === 'reception') return batch.receptionId;
      return column === 'registeredAt' ? batch.registeredAt.getTime() : batch.code;
    };

    if (sort) source.sort = sort;
    if (paginator) source.paginator = paginator;

    return source;
  });

  constructor() {
    this.store.load();
  }

  protected navigateToNew(): void {
    this.#router.navigate(['/production/batches/new']).then();
  }

  protected navigateToReceptions(): void {
    this.#router.navigate(['/production/receptions']).then();
  }

  protected updateSearchTerm(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  protected measurementUnitSymbol(unit: string): string {
    return unit === 'METRIC_TON' ? 't' : 'kg';
  }

  #isSameLocalDate(first: Date, second: Date): boolean {
    return (
      first.getFullYear() === second.getFullYear() &&
      first.getMonth() === second.getMonth() &&
      first.getDate() === second.getDate()
    );
  }
}
