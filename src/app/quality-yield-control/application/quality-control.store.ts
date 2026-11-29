import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ProductionRecordReference } from '../domain/model/production-record-reference';
import { QualityAssessment } from '../domain/model/quality-assessment.entity';
import { WasteRecord } from '../domain/model/waste-record.entity';
import { QualityControlApi } from '../infrastructure/quality-control-api';

export type QualityOperationError =
  'create-assessment' | 'create-waste' | 'load-assessments' | 'load-processes' | 'load-waste';

@Injectable({ providedIn: 'root' })
export class QualityControlStore {
  readonly #api = inject(QualityControlApi);
  readonly #destroyRef = inject(DestroyRef);
  readonly #assessmentsSignal = signal<QualityAssessment[]>([]);
  readonly assessments = this.#assessmentsSignal.asReadonly();
  readonly assessmentCount = computed(() => this.assessments().length);
  readonly #wasteRecordsSignal = signal<WasteRecord[]>([]);
  readonly wasteRecords = this.#wasteRecordsSignal.asReadonly();
  readonly wasteRecordCount = computed(() => this.wasteRecords().length);
  readonly #productionRecordsSignal = signal<ProductionRecordReference[]>([]);
  readonly productionRecords = this.#productionRecordsSignal.asReadonly();
  readonly productionRecordMap = computed(
    () => new Map(this.productionRecords().map((record) => [record.id, record])),
  );
  readonly #pendingRequestCount = signal(0);
  readonly loading = computed(() => this.#pendingRequestCount() > 0);
  readonly #errors = signal<ReadonlySet<QualityOperationError>>(new Set());
  readonly #pendingLoads = new Set<QualityOperationError>();

  failed(...operations: QualityOperationError[]): boolean {
    const errors = this.#errors();
    return operations.some((operation) => errors.has(operation));
  }

  addAssessment(assessment: QualityAssessment, onSuccess: () => void): void {
    this.#startRequest('create-assessment');
    this.#api
      .createQualityAssessment(assessment)
      .subscribe({
        next: (createdAssessment) => {
          this.#assessmentsSignal.update((assessments) => [...assessments, createdAssessment]);
          this.#completeRequest();
          onSuccess();
        },
        error: () => this.#failRequest('create-assessment'),
      });
  }

  addWasteRecord(wasteRecord: WasteRecord, onSuccess: () => void): void {
    this.#startRequest('create-waste');
    this.#api
      .createWasteRecord(wasteRecord)
      .subscribe({
        next: (createdWasteRecord) => {
          this.#wasteRecordsSignal.update((records) => [...records, createdWasteRecord]);
          this.#completeRequest();
          onSuccess();
        },
        error: () => this.#failRequest('create-waste'),
      });
  }


  loadAssessments(): void {
    if (this.#pendingLoads.has('load-assessments')) return;
    this.#pendingLoads.add('load-assessments');
    this.#startRequest('load-assessments');
    this.#api
      .getQualityAssessments()
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe({
        next: (assessments) => {
          this.#assessmentsSignal.set(assessments);
          this.#pendingLoads.delete('load-assessments');
          this.#completeRequest();
        },
        error: () => this.#failRequest('load-assessments'),
      });
  }

  loadProductionRecords(): void {
    if (this.#pendingLoads.has('load-processes')) return;
    this.#pendingLoads.add('load-processes');
    this.#startRequest('load-processes');
    this.#api
      .getProductionRecordReferences()
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe({
        next: (records) => {
          this.#productionRecordsSignal.set(records);
          this.#pendingLoads.delete('load-processes');
          this.#completeRequest();
        },
        error: () => this.#failRequest('load-processes'),
      });
  }

  loadWasteRecords(): void {
    if (this.#pendingLoads.has('load-waste')) return;
    this.#pendingLoads.add('load-waste');
    this.#startRequest('load-waste');
    this.#api
      .getWasteRecords()
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe({
        next: (records) => {
          this.#wasteRecordsSignal.set(records);
          this.#pendingLoads.delete('load-waste');
          this.#completeRequest();
        },
        error: () => this.#failRequest('load-waste'),
      });
  }

  #startRequest(operation: QualityOperationError): void {
    this.#pendingRequestCount.update((count) => count + 1);
    this.#errors.update((errors) => {
      const next = new Set(errors);
      next.delete(operation);
      return next;
    });
  }

  #completeRequest(): void {
    this.#pendingRequestCount.update((count) => Math.max(0, count - 1));
  }

  #failRequest(error: QualityOperationError): void {
    this.#pendingLoads.delete(error);
    this.#errors.update((errors) => new Set(errors).add(error));
    this.#completeRequest();
  }
}
