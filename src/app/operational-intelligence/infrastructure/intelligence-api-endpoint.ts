import { HttpErrorResponse, HttpParams } from '@angular/common/http';
import { catchError, map, Observable, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BaseApiEndpoint } from '../../shared/infrastructure/base-api-endpoint';
import { BaseAssembler } from '../../shared/infrastructure/base-assembler';
import { BaseResource, BaseResponse } from '../../shared/infrastructure/base-response';
import { BaseEntity } from '../../shared/domain/model/base-entity';
import { toApiError } from '../../shared/infrastructure/api-error';

export type IntelligenceQuery = Record<string, string | number | boolean | null | undefined>;
export const intelligenceUrl = (path: string): string =>
  `${environment.apiBaseUrl.replace(/\/$/, '')}${path}`;
export function intelligenceParams(query: IntelligenceQuery): HttpParams {
  return Object.entries(query).reduce(
    (params, [name, value]) =>
      value === null || value === undefined || value === '' ? params : params.set(name, value),
    new HttpParams(),
  );
}

/** Intelligence's filtered resources, compatible with the currently integrated Shared contracts. */
export abstract class IntelligenceApiEndpoint<
  TEntity extends BaseEntity,
  TResource extends BaseResource,
  TResponse extends BaseResponse,
  TAssembler extends BaseAssembler<TEntity, TResource, TResponse>,
> extends BaseApiEndpoint<TEntity, TResource, TResponse, TAssembler> {
  override getAll(query: IntelligenceQuery = {}): Observable<TEntity[]> {
    return this.http
      .get<TResponse | TResource[]>(this.endpointUrl, { params: intelligenceParams(query) })
      .pipe(
        map((response) =>
          Array.isArray(response)
            ? response.map((resource) => this.assembler.toEntityFromResource(resource))
            : this.assembler.toEntitiesFromResponse(response),
        ),
        catchError(this.handleError('Failed to fetch intelligence data')),
      );
  }
  protected override handleError(operation: string) {
    return (error: HttpErrorResponse): Observable<never> =>
      throwError(() => toApiError(error, operation));
  }
}
