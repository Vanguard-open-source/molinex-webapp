import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, EMPTY, filter, Observable, Subscription, throwError } from 'rxjs';
import { SessionCoordinator } from '../../shared/application/session-coordinator';
import { RequestState } from '../../shared/application/request-state';
import { ApiError } from '../../shared/infrastructure/api-error';
import { ProductionBatch } from '../domain/model/production-batch.entity';
import { ProductionRecord } from '../domain/model/production-record.entity';
import { RawMaterialReception } from '../domain/model/raw-material-reception.entity';
import {
  HistoryPeriod,
  ProductionManagementApi,
} from '../infrastructure/production-management-api';

export type ProductionManagementOperation =
  | 'load-batches'
  | 'load-receptions'
  | 'load-records'
  | 'load-history'
  | 'create-batch'
  | 'create-reception'
  | 'create-record'
  | 'update-record';

@Injectable({ providedIn: 'root' })
export class ProductionManagementStore {
  readonly #session = inject(SessionCoordinator);
  readonly #loadedRevision = signal(this.#session.revision());
  readonly #api = inject(ProductionManagementApi);
  readonly #requests = new RequestState<ProductionManagementOperation>();
  readonly #productionBatches = signal<ProductionBatch[]>([]);
  readonly productionBatches = computed(() =>
    this.#loadedRevision() === this.#session.revision() ? this.#productionBatches() : [],
  );
  readonly productionBatchCount = computed(() => this.productionBatches().length);
  readonly #rawMaterialReceptions = signal<RawMaterialReception[]>([]);
  readonly rawMaterialReceptions = computed(() =>
    this.#loadedRevision() === this.#session.revision() ? this.#rawMaterialReceptions() : [],
  );
  readonly rawMaterialReceptionMap = computed(
    () => new Map(this.rawMaterialReceptions().map((reception) => [reception.id, reception])),
  );
  readonly #productionRecords = signal<ProductionRecord[]>([]);
  readonly productionRecords = computed(() =>
    this.#loadedRevision() === this.#session.revision() ? this.#productionRecords() : [],
  );
  readonly productionRecordCount = computed(() => this.productionRecords().length);
  readonly #history = signal<ProductionRecord[]>([]);
  readonly history = computed(() =>
    this.#loadedRevision() === this.#session.revision() ? this.#history() : [],
  );
  readonly loading = this.#requests.loading;
  readonly loadError = computed(() =>
    this.#requests.failed('load-batches', 'load-receptions', 'load-records'),
  );
  readonly historyError = computed(() => this.#requests.failed('load-history', 'load-batches'));

  readonly error = computed(() => this.#requests.failure()?.operation ?? null);
  reloadProductionData(): void {
    this.load();
  }

  addProductionBatch(entity: ProductionBatch): void {
    this.createBatch(entity).subscribe({ error: () => undefined });
  }

  addRawMaterialReception(entity: RawMaterialReception): void {
    this.createReception(entity).subscribe({ error: () => undefined });
  }

  addProductionRecord(entity: ProductionRecord): void {
    this.createRecord(entity).subscribe({ error: () => undefined });
  }

  updateProductionRecord(entity: ProductionRecord): void {
    this.updateRecord(entity).subscribe({ error: () => undefined });
  }

  failed(...operations: ProductionManagementOperation[]): ApiError | null {
    return this.#requests.failed(...operations);
  }

  #prepareScope(): void {
    if (this.#loadedRevision() === this.#session.revision()) return;
    this.#productionBatches.set([]);
    this.#rawMaterialReceptions.set([]);
    this.#productionRecords.set([]);
    this.#history.set([]);
    this.#loadedRevision.set(this.#session.revision());
  }

  #scopedSource<T>(source: Observable<T>): Observable<T> {
    const revision = this.#session.revision();
    return source.pipe(
      filter(() => revision === this.#session.revision()),
      catchError((error) =>
        revision === this.#session.revision() ? throwError(() => error) : EMPTY,
      ),
    );
  }

  load(): void {
    this.#prepareScope();
    this.loadBatches();
    this.#requests.run(
      'load-receptions',
      this.#scopedSource(this.#api.getRawMaterialReceptions()),
      (receptions) => this.#rawMaterialReceptions.set(receptions),
    );
    this.#requests.run(
      'load-records',
      this.#scopedSource(this.#api.getProductionRecords()),
      (records) => this.#productionRecords.set(records),
    );
  }

  loadBatches(): void {
    this.#prepareScope();
    this.#requests.run(
      'load-batches',
      this.#scopedSource(this.#api.getProductionBatches()),
      (batches) => this.#productionBatches.set(batches),
    );
  }

  /** The server applies the period to the date each process was recorded. */
  #historyRequest?: Subscription;

  loadHistory(period: HistoryPeriod): void {
    this.#prepareScope();
    this.#historyRequest?.unsubscribe();
    this.#history.set([]);
    this.#historyRequest = this.#requests
      .track(
        'load-history',
        this.#scopedSource(this.#api.getProductionHistory(period)),
        (records) => this.#history.set(records),
      )
      .subscribe({ error: () => undefined });
  }

  createBatch(productionBatch: ProductionBatch): Observable<ProductionBatch> {
    return this.#requests.track(
      'create-batch',
      this.#scopedSource(this.#api.createProductionBatch(productionBatch)),
      (created) => this.#productionBatches.update((batches) => [...batches, created]),
    );
  }

  createReception(reception: RawMaterialReception): Observable<RawMaterialReception> {
    return this.#requests.track(
      'create-reception',
      this.#scopedSource(this.#api.createRawMaterialReception(reception)),
      (created) => this.#rawMaterialReceptions.update((receptions) => [...receptions, created]),
    );
  }

  createRecord(productionRecord: ProductionRecord): Observable<ProductionRecord> {
    return this.#requests.track(
      'create-record',
      this.#scopedSource(this.#api.createProductionRecord(productionRecord)),
      (created) => this.#productionRecords.update((records) => [...records, created]),
    );
  }

  updateRecord(productionRecord: ProductionRecord): Observable<ProductionRecord> {
    return this.#requests.track(
      'update-record',
      this.#scopedSource(this.#api.updateProductionRecord(productionRecord)),
      (updated) =>
        this.#productionRecords.update((records) =>
          records.map((record) => (record.id === updated.id ? updated : record)),
        ),
    );
  }
}
