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

  /** The recording date is set when the process is created and cannot be edited. */
  override update(entity: ProductionRecord, id: number): Observable<ProductionRecord> {
    const {
      id: _id,
      recordedAt: _recordedAt,
      ...body
    } = this.assembler.toResourceFromEntity(entity);
    return this.http.put<ProductionRecordResource>(`${this.endpointUrl}/${id}`, body).pipe(
      map((updated) => this.assembler.toEntityFromResource(updated)),
      catchError(this.handleError('Failed to update entity')),
    );
  }
}
