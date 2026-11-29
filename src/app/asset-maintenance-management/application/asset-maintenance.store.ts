import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, take } from 'rxjs';
import { ApiError, toApiError } from '../../shared/infrastructure/api-error';
import { Machine } from '../domain/model/machine.entity';
import { MachineStatus } from '../domain/model/machine-status';
import { MaintenanceRecord } from '../domain/model/maintenance-record.entity';
import { AssetMaintenanceApi } from '../infrastructure/asset-maintenance-api';

export type AssetMaintenanceOperationError =
  'create-machine' | 'create-maintenance' | 'load-machines' | 'load-maintenance';
@Injectable({ providedIn: 'root' })
export class AssetMaintenanceStore {
  readonly #api = inject(AssetMaintenanceApi);
  readonly #destroyRef = inject(DestroyRef);
  readonly #machinesSignal = signal<Machine[]>([]);
  readonly machines = this.#machinesSignal.asReadonly();
  readonly machineCount = computed(() => this.machines().length);
  readonly machineMap = computed(
    () => new Map(this.machines().map((machine) => [machine.id, machine])),
  );
  readonly #maintenanceRecordsSignal = signal<MaintenanceRecord[]>([]);
  readonly maintenanceRecords = this.#maintenanceRecordsSignal.asReadonly();
  readonly preventiveMaintenanceRecords = computed(() =>
    this.maintenanceRecords().filter((record) => record.type === 'PREVENTIVE'),
  );
  readonly preventiveMaintenanceCount = computed(() => this.preventiveMaintenanceRecords().length);
  readonly #pending = signal<ReadonlySet<AssetMaintenanceOperationError>>(new Set());
  readonly #errors = signal<ReadonlyMap<AssetMaintenanceOperationError, ApiError>>(new Map());
  readonly loading = computed(() => this.#pending().size > 0);
  // Compatibility for views being migrated within this feature.
  readonly error = computed(() => this.#errors().keys().next().value ?? null);
  pending(...operations: AssetMaintenanceOperationError[]): boolean {
    return operations.some((operation) => this.#pending().has(operation));
  }
  failed(...operations: AssetMaintenanceOperationError[]): ApiError | null {
    for (const operation of operations) {
      const failure = this.#errors().get(operation);
      if (failure) return failure;
    }
    return null;
  }
  countByStatus(status: MachineStatus): number {
    return this.machines().filter((machine) => machine.status === status).length;
  }
  codeExists(code: string): boolean {
    const normalized = code.trim().toUpperCase();
    return this.machines().some((machine) => machine.code.value === normalized);
  }
  machineExists(id: number): boolean {
    return this.machineMap().has(id);
  }
  load(): void {
    this.loadMachines();
    this.loadMaintenance();
  }
  reloadMachines(): void {
    this.loadMachines();
  }
  reloadMaintenance(): void {
    this.loadMaintenance();
  }
  loadMachines(): void {
    if (!this.#start('load-machines')) return;
    this.#api
      .getMachines()
      .pipe(
        takeUntilDestroyed(this.#destroyRef),
        finalize(() => this.#complete('load-machines')),
      )
      .subscribe({
        next: (machines) => this.#machinesSignal.set(machines),
        error: (failure) => this.#fail('load-machines', failure),
      });
  }
  loadMaintenance(): void {
    if (!this.#start('load-maintenance')) return;
    this.#api
      .getMaintenanceRecords()
      .pipe(
        takeUntilDestroyed(this.#destroyRef),
        finalize(() => this.#complete('load-maintenance')),
      )
      .subscribe({
        next: (records) => this.#maintenanceRecordsSignal.set(records),
        error: (failure) => this.#fail('load-maintenance', failure),
      });
  }
  addMachine(machine: Machine, onSuccess: () => void = () => undefined): void {
    if (!this.#start('create-machine')) return;
    this.#api
      .createMachine(machine)
      .pipe(
        take(1),
        takeUntilDestroyed(this.#destroyRef),
        finalize(() => this.#complete('create-machine')),
      )
      .subscribe({
        next: (created) => {
          this.#machinesSignal.update((machines) => [
            ...machines.filter((value) => value.id !== created.id),
            created,
          ]);
          onSuccess();
        },
        error: (failure) => this.#fail('create-machine', failure),
      });
  }
  addMaintenanceRecord(record: MaintenanceRecord, onSuccess: () => void = () => undefined): void {
    if (!this.machineExists(record.machineId)) {
      this.#fail('create-maintenance', new ApiError('Machine is not available', 404));
      return;
    }
    if (!this.#start('create-maintenance')) return;
    this.#api
      .createMaintenanceRecord(record)
      .pipe(
        take(1),
        takeUntilDestroyed(this.#destroyRef),
        finalize(() => this.#complete('create-maintenance')),
      )
      .subscribe({
        next: (created) => {
          this.#maintenanceRecordsSignal.update((records) => [
            ...records.filter((value) => value.id !== created.id),
            created,
          ]);
          onSuccess();
        },
        error: (failure) => this.#fail('create-maintenance', failure),
      });
  }
  #start(operation: AssetMaintenanceOperationError): boolean {
    if (this.#pending().has(operation)) return false;
    this.#pending.update((pending) => new Set(pending).add(operation));
    this.#errors.update((errors) => {
      const next = new Map(errors);
      next.delete(operation);
      return next;
    });
    return true;
  }
  #complete(operation: AssetMaintenanceOperationError): void {
    this.#pending.update((pending) => {
      const next = new Set(pending);
      next.delete(operation);
      return next;
    });
  }
  #fail(operation: AssetMaintenanceOperationError, error: unknown): void {
    this.#errors.update((errors) => new Map(errors).set(operation, toApiError(error)));
  }
}
