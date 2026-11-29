import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { BaseEntity } from '../domain/model/base-entity';
import { BaseAssembler } from './base-assembler';
import { BaseResource, BaseResponse } from './base-response';
import { ErrorHandlingEnabledBaseType } from './error-handling-enabled-base-type';
import { QueryParams, toHttpParams } from './query-params';

export abstract class BaseApiEndpoint<
  TEntity extends BaseEntity,
  TResource extends BaseResource,
  TResponse extends BaseResponse,
  TAssembler extends BaseAssembler<TEntity, TResource, TResponse>,
> extends ErrorHandlingEnabledBaseType {
  protected constructor(
    protected readonly http: HttpClient,
    protected readonly endpointUrl: string,
    protected readonly assembler: TAssembler,
  ) {
    super();
  }

  getAll(query: QueryParams = {}): Observable<TEntity[]> {
    return this.http
      .get<TResponse | TResource[]>(this.endpointUrl, { params: toHttpParams(query) })
      .pipe(
        map((response) => {
          if (Array.isArray(response)) {
            return response.map((resource) => this.assembler.toEntityFromResource(resource));
          }

          return this.assembler.toEntitiesFromResponse(response);
        }),
        catchError(this.handleError('Failed to fetch entities')),
      );
  }

  getById(id: TEntity['id']): Observable<TEntity> {
    return this.http.get<TResource>(`${this.endpointUrl}/${id}`).pipe(
      map((resource) => this.assembler.toEntityFromResource(resource)),
      catchError(this.handleError('Failed to fetch entity')),
    );
  }

  protected toRequestBody(entity: TEntity): object {
    const body: Partial<TResource> = { ...this.assembler.toResourceFromEntity(entity) };
    delete body.id;
    return body;
  }

  create(entity: TEntity): Observable<TEntity> {
    const resource = this.toRequestBody(entity);
    return this.http.post<TResource>(this.endpointUrl, resource).pipe(
      map((created) => this.assembler.toEntityFromResource(created)),
      catchError(this.handleError('Failed to create entity')),
    );
  }

  update(entity: TEntity, id: TEntity['id']): Observable<TEntity> {
    const resource = this.toRequestBody(entity);
    return this.http.put<TResource>(`${this.endpointUrl}/${id}`, resource).pipe(
      map((updated) => this.assembler.toEntityFromResource(updated)),
      catchError(this.handleError('Failed to update entity')),
    );
  }

  delete(id: TEntity['id']): Observable<void> {
    return this.http
      .delete<void>(`${this.endpointUrl}/${id}`)
      .pipe(catchError(this.handleError('Failed to delete entity')));
  }
}
