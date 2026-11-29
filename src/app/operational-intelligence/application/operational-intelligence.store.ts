import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { IntelligenceRequestState } from './intelligence-request-state';
import { ApiError } from '../../shared/infrastructure/api-error';
import { Alert } from '../domain/model/alert.entity';
import { MachineReference } from '../domain/model/machine-reference';
import { MaintenanceRecommendation } from '../domain/model/maintenance-recommendation';
import { OperationalAnomaly } from '../domain/model/operational-anomaly.entity';
import { OperationalReading } from '../domain/model/operational-reading.entity';
import {
  AlertFilter,
  AnomalyFilter,
  OperationalIntelligenceApi,
} from '../infrastructure/operational-intelligence-api';

export type IntelligenceOperation =
  | 'load-readings'
  | 'ingest-reading'
  | 'load-anomalies'
  | 'acknowledge-anomaly'
  | 'resolve-anomaly'
  | 'load-alerts'
  | 'load-alert-context'
  | 'acknowledge-alert'
  | 'close-alert'
  | 'load-recommendations';

@Injectable({ providedIn: 'root' })
export class OperationalIntelligenceStore {
  readonly #api = inject(OperationalIntelligenceApi);
  readonly #requests = new IntelligenceRequestState<IntelligenceOperation>();
  readonly loading = this.#requests.loading;

  readonly #readings = signal<OperationalReading[]>([]);
  readonly readings = computed(() => newestFirst(this.#readings(), (item) => item.recordedAt));
  readonly #anomalies = signal<OperationalAnomaly[]>([]);
  readonly anomalies = computed(() => newestFirst(this.#anomalies(), (item) => item.detectedAt));
  readonly #alerts = signal<Alert[]>([]);
  readonly alerts = computed(() => newestFirst(this.#alerts(), (item) => item.generatedAt));
  readonly #alertContext = signal<OperationalAnomaly[]>([]);
  /** Anomalies by identifier, to describe what each alert is about. */
  readonly alertContext = computed(
    () => new Map(this.#alertContext().map((anomaly) => [anomaly.id, anomaly])),
  );
  readonly #recommendations = signal<MaintenanceRecommendation[]>([]);
  readonly #resolvedAnomalies = new Set<number>();
  readonly recommendations = this.#recommendations.asReadonly();

  /** Null until known. Empty when the plan or the role does not allow reading machines. */
  readonly #machines = signal<MachineReference[] | null>(null);
  readonly machines = computed(() => this.#machines() ?? []);
  readonly machineMap = computed(
    () => new Map(this.machines().map((machine) => [machine.id, machine])),
  );
  readonly machinesUnavailable = signal(false);

  failed(...operations: IntelligenceOperation[]): ApiError | null {
    return this.#requests.failed(...operations);
  }

  machineLabel(id: number): string {
    const machine = this.machineMap().get(id);
    return machine ? `${machine.code} · ${machine.name}` : `#${id}`;
  }

  /** Machine names are a convenience: failing to read them never blocks these screens. */
  loadMachines(): void {
    this.#machines.set(null);
    this.machinesUnavailable.set(false);
    this.#api.getMachineReferences().subscribe({
      next: (machines) => {
        this.#machines.set(machines);
        this.machinesUnavailable.set(false);
      },
      error: () => {
        this.#machines.set([]);
        this.machinesUnavailable.set(true);
      },
    });
  }

  loadReadings(machineId: number | null): void {
    this.#readings.set([]);
    this.#requests.run('load-readings', this.#api.getReadings(machineId), (readings) =>
      this.#readings.set(readings),
    );
  }

  ingestReading(reading: OperationalReading): Observable<OperationalReading> {
    return this.#requests.track('ingest-reading', this.#api.ingestReading(reading));
  }

  loadAnomalies(filter: AnomalyFilter): void {
    this.#anomalies.set([]);
    this.#requests.run('load-anomalies', this.#api.getAnomalies(filter), (anomalies) =>
      this.#anomalies.set(anomalies),
    );
  }

  acknowledgeAnomaly(id: number): Observable<OperationalAnomaly> {
    return this.#requests.track('acknowledge-anomaly', this.#api.acknowledgeAnomaly(id), (item) =>
      this.#replaceAnomaly(item),
    );
  }

  resolveAnomaly(id: number): Observable<OperationalAnomaly> {
    return this.#requests.track('resolve-anomaly', this.#api.resolveAnomaly(id), (item) => {
      this.#replaceAnomaly(item);
      if (item.status === 'RESOLVED') {
        this.#resolvedAnomalies.add(item.id);
        this.#recommendations.update((items) =>
          items.filter((recommendation) => recommendation.anomalyId !== item.id),
        );
      }
    });
  }

  loadAlerts(filter: AlertFilter): void {
    this.#alerts.set([]);
    this.#alertContext.set([]);
    this.#requests.run('load-alerts', this.#api.getAlerts(filter), (alerts) =>
      this.#alerts.set(alerts),
    );
    this.#requests.run(
      'load-alert-context',
      this.#api.getAnomalies({ machineId: filter.machineId, status: null }),
      (anomalies) => this.#alertContext.set(anomalies),
    );
  }

  acknowledgeAlert(id: number): Observable<Alert> {
    return this.#requests.track('acknowledge-alert', this.#api.acknowledgeAlert(id), (item) =>
      this.#replaceAlert(item),
    );
  }

  closeAlert(id: number): Observable<Alert> {
    return this.#requests.track('close-alert', this.#api.closeAlert(id), (item) =>
      this.#replaceAlert(item),
    );
  }

  loadRecommendations(machineId: number | null): void {
    this.#recommendations.set([]);
    this.#requests.run(
      'load-recommendations',
      this.#api.getRecommendations(machineId),
      (recommendations) =>
        this.#recommendations.set(
          recommendations.filter((item) => !this.#resolvedAnomalies.has(item.anomalyId)),
        ),
    );
  }

  #replaceAnomaly(updated: OperationalAnomaly): void {
    this.#anomalies.update((items) =>
      items.map((item) => (item.id === updated.id ? updated : item)),
    );
  }

  #replaceAlert(updated: Alert): void {
    this.#alerts.update((items) => items.map((item) => (item.id === updated.id ? updated : item)));
  }
}

function newestFirst<T>(items: readonly T[], date: (item: T) => Date): T[] {
  return [...items].sort((first, second) => date(second).getTime() - date(first).getTime());
}
