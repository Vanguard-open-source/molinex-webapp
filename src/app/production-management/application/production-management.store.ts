import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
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
  readonly #api = inject(ProductionManagementApi);
  readonly #requests = new RequestState<ProductionManagementOperation>();
  readonly #productionBatches = signal<ProductionBatch[]>([]);
  readonly productionBatches = this.#productionBatches.asReadonly();
  readonly productionBatchCount = computed(() => this.productionBatches().length);
  readonly #rawMaterialReceptions = signal<RawMaterialReception[]>([]);
  readonly rawMaterialReceptions = this.#rawMaterialReceptions.asReadonly();
  readonly rawMaterialReceptionMap = computed(
    () => new Map(this.rawMaterialReceptions().map((reception) => [reception.id, reception])),
  );
  readonly #productionRecords = signal<ProductionRecord[]>([]);
  readonly productionRecords = this.#productionRecords.asReadonly();
  readonly productionRecordCount = computed(() => this.productionRecords().length);
  readonly #history = signal<ProductionRecord[]>([]);
  readonly history = this.#history.asReadonly();
  readonly loading = this.#requests.loading;
  readonly loadError = computed(() =>
    this.#requests.failed('load-batches', 'load-receptions', 'load-records'),
  );
  readonly historyError = computed(() => this.#requests.failed('load-history', 'load-batches'));

  readonly error = computed(() => this.#requests.failure()?.operation ?? null);
  constructor() {
    this.load();
  }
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

  load(): void {
    this.loadBatches();
    this.#requests.run('load-receptions', this.#api.getRawMaterialReceptions(), (receptions) =>
      this.#rawMaterialReceptions.set(receptions),
    );
    this.#requests.run('load-records', this.#api.getProductionRecords(), (records) =>
      this.#productionRecords.set(records),
    );
  }

  loadBatches(): void {
    this.#requests.run('load-batches', this.#api.getProductionBatches(), (batches) =>
      this.#productionBatches.set(batches),
    );
  }

  /** The server applies the period to the date each process was recorded. */
  loadHistory(period: HistoryPeriod): void {
    this.#history.set([]);
    this.#requests.run('load-history', this.#api.getProductionHistory(period), (records) =>
      this.#history.set(records),
    );
  }

  createBatch(productionBatch: ProductionBatch): Observable<ProductionBatch> {
    return this.#requests.track(
      'create-batch',
      this.#api.createProductionBatch(productionBatch),
      (created) => this.#productionBatches.update((batches) => [...batches, created]),
    );
  }

  createReception(reception: RawMaterialReception): Observable<RawMaterialReception> {
    return this.#requests.track(
      'create-reception',
      this.#api.createRawMaterialReception(reception),
      (created) => this.#rawMaterialReceptions.update((receptions) => [...receptions, created]),
    );
  }

  createRecord(productionRecord: ProductionRecord): Observable<ProductionRecord> {
    return this.#requests.track(
      'create-record',
      this.#api.createProductionRecord(productionRecord),
      (created) => this.#productionRecords.update((records) => [...records, created]),
    );
  }

  updateRecord(productionRecord: ProductionRecord): Observable<ProductionRecord> {
    return this.#requests.track(
      'update-record',
      this.#api.updateProductionRecord(productionRecord),
      (updated) =>
        this.#productionRecords.update((records) =>
          records.map((record) => (record.id === updated.id ? updated : record)),
        ),
    );
  }
}
