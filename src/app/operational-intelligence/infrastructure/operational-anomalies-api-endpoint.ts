import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { IntelligenceApiEndpoint, intelligenceUrl } from './intelligence-api-endpoint';
import { OperationalAnomaly } from '../domain/model/operational-anomaly.entity';
import {
  OperationalAnomaliesResponse,
  OperationalAnomalyResource,
} from './operational-anomalies.response';
import { OperationalAnomalyAssembler } from './operational-anomaly-assembler';

export class OperationalAnomaliesApiEndpoint extends IntelligenceApiEndpoint<
  OperationalAnomaly,
  OperationalAnomalyResource,
  OperationalAnomaliesResponse,
  OperationalAnomalyAssembler
> {
  constructor(http: HttpClient) {
    super(http, intelligenceUrl('/operational-anomalies'), new OperationalAnomalyAssembler());
  }

  acknowledge(id: number): Observable<OperationalAnomaly> {
    return this.#transition(id, 'acknowledgement', 'Failed to acknowledge the anomaly');
  }

  resolve(id: number): Observable<OperationalAnomaly> {
    return this.#transition(id, 'resolution', 'Failed to resolve the anomaly');
  }

  #transition(id: number, action: string, failure: string): Observable<OperationalAnomaly> {
    return this.http
      .put<OperationalAnomalyResource>(`${this.endpointUrl}/${id}/${action}`, null)
      .pipe(
        map((resource) => this.assembler.toEntityFromResource(resource)),
        catchError(this.handleError(failure)),
      );
  }
}
