import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { BaseApiEndpoint } from '../../shared/infrastructure/base-api-endpoint';
import { toHttpParams } from '../../shared/infrastructure/query-params';
import { ProductionRecord } from '../domain/model/production-record.entity';
import { ProductionRecordAssembler } from './production-record-assembler';
import { ProductionRecordResource, ProductionRecordsResponse } from './production-records.response';

/** Optional bounds, as ISO instants. */
export interface HistoryPeriod {
  from: string | null;
  to: string | null;
}

export class ProductionRecordsApiEndpoint extends BaseApiEndpoint<
  ProductionRecord,
  ProductionRecordResource,
  ProductionRecordsResponse,
  ProductionRecordAssembler
> {
  constructor(http: HttpClient) {
    super(
      http,
      `${environment.apiBaseUrl}${environment.productionRecordsEndpointPath}`,
      new ProductionRecordAssembler(),
    );
  }

  getHistory(period: HistoryPeriod): Observable<ProductionRecord[]> {
    return this.http
      .get<ProductionRecordResource[]>(`${this.endpointUrl}/history`, {
        params: toHttpParams({ from: period.from, to: period.to }),
      })
      .pipe(
        map((resources) =>
          resources.map((resource) => this.assembler.toEntityFromResource(resource)),
        ),
        catchError(this.handleError('Failed to fetch the production history')),
      );
  }

}
