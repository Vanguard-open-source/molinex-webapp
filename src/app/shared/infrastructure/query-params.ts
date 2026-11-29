import { HttpParams } from '@angular/common/http';

export type QueryParams = Record<string, string | number | boolean | null | undefined>;

/** Builds query parameters, leaving out the values that were not provided. */
export function toHttpParams(query: QueryParams): HttpParams {
  return Object.entries(query).reduce(
    (params, [name, value]) =>
      value === null || value === undefined || value === '' ? params : params.set(name, value),
    new HttpParams(),
  );
}
