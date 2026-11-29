import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { toApiError } from '../../shared/infrastructure/api-error';
import { BaseApi } from '../../shared/infrastructure/base-api';
import { intelligenceParams, intelligenceUrl } from './intelligence-api-endpoint';
import { Alert } from '../domain/model/alert.entity';
import { AlertStatus } from '../domain/model/alert-status';
import { AnomalyStatus } from '../domain/model/anomaly-status';
import { MachineReference } from '../domain/model/machine-reference';
import { MaintenanceRecommendation } from '../domain/model/maintenance-recommendation';
import { OperationalAnomaly } from '../domain/model/operational-anomaly.entity';
import { OperationalReading } from '../domain/model/operational-reading.entity';
import { AlertsApiEndpoint } from './alerts-api-endpoint';
import { OperationalAnomaliesApiEndpoint } from './operational-anomalies-api-endpoint';
import { OperationalReadingsApiEndpoint } from './operational-readings-api-endpoint';

export interface AnomalyFilter {
  machineId: number | null;
  status: AnomalyStatus | null;
}

export interface AlertFilter {
  machineId: number | null;
  status: AlertStatus | null;
}

@Injectable({ providedIn: 'root' })
export class OperationalIntelligenceApi extends BaseApi {
  readonly #readings = new OperationalReadingsApiEndpoint(this.http);
  readonly #anomalies = new OperationalAnomaliesApiEndpoint(this.http);
  readonly #alerts = new AlertsApiEndpoint(this.http);

  getReadings(machineId: number | null): Observable<OperationalReading[]> {
    return this.#readings.getAll({ machineId });
  }

  ingestReading(reading: OperationalReading): Observable<OperationalReading> {
    return this.#readings.create(reading);
  }

  getAnomalies(filter: AnomalyFilter): Observable<OperationalAnomaly[]> {
    return this.#anomalies.getAll({ ...filter });
  }

  acknowledgeAnomaly(id: number): Observable<OperationalAnomaly> {
    return this.#anomalies.acknowledge(id);
  }

  resolveAnomaly(id: number): Observable<OperationalAnomaly> {
    return this.#anomalies.resolve(id);
  }

  getAlerts(filter: AlertFilter): Observable<Alert[]> {
    return this.#alerts.getAll({ ...filter });
  }

  acknowledgeAlert(id: number): Observable<Alert> {
    return this.#alerts.acknowledge(id);
  }

  closeAlert(id: number): Observable<Alert> {
    return this.#alerts.close(id);
  }

  getRecommendations(machineId: number | null): Observable<MaintenanceRecommendation[]> {
    const url = intelligenceUrl('/maintenance-recommendations');
    return this.http
      .get<MaintenanceRecommendation[]>(url, { params: intelligenceParams({ machineId }) })
      .pipe(
        catchError((error: unknown) =>
          throwError(() => toApiError(error, 'Failed to fetch recommendations')),
        ),
      );
  }

  /** Machines belong to Asset Management; only the labels are read here. */
  getMachineReferences(): Observable<MachineReference[]> {
    const url = intelligenceUrl('/machines');
    return this.http.get<MachineReference[]>(url).pipe(
      map((machines) => machines.map(({ id, code, name }) => ({ id, code, name }))),
      catchError((error: unknown) =>
        throwError(() => toApiError(error, 'Failed to fetch machines')),
      ),
    );
  }
}
