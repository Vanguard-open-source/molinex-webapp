import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { IntelligenceApiEndpoint, intelligenceUrl } from './intelligence-api-endpoint';
import { Alert } from '../domain/model/alert.entity';
import { AlertAssembler } from './alert-assembler';
import { AlertResource, AlertsResponse } from './alerts.response';

export class AlertsApiEndpoint extends IntelligenceApiEndpoint<
  Alert,
  AlertResource,
  AlertsResponse,
  AlertAssembler
> {
  constructor(http: HttpClient) {
    super(http, intelligenceUrl('/alerts'), new AlertAssembler());
  }

  acknowledge(id: number): Observable<Alert> {
    return this.#transition(id, 'acknowledgement', 'Failed to acknowledge the alert');
  }

  close(id: number): Observable<Alert> {
    return this.#transition(id, 'closure', 'Failed to close the alert');
  }

  #transition(id: number, action: string, failure: string): Observable<Alert> {
    return this.http.put<AlertResource>(`${this.endpointUrl}/${id}/${action}`, null).pipe(
      map((resource) => this.assembler.toEntityFromResource(resource)),
      catchError(this.handleError(failure)),
    );
  }
}
