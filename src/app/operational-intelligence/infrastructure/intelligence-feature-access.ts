import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { catchError, map, tap, throwError } from 'rxjs';
import { toApiError } from '../../shared/infrastructure/api-error';
import { intelligenceUrl } from './intelligence-api-endpoint';

interface PublishedAccess {
  active: boolean;
  features: { code: string; included: boolean }[];
}
/** Consumer ACL: navigation offers only capabilities published by the backend. */
@Injectable({ providedIn: 'root' })
export class IntelligenceFeatureAccess {
  readonly #http = inject(HttpClient);
  readonly #features = signal<ReadonlySet<string>>(new Set());
  includes(feature: string): boolean {
    return this.#features().has(feature);
  }
  load() {
    this.#features.set(new Set());
    return this.#http.get<PublishedAccess>(intelligenceUrl('/subscription-access')).pipe(
      map(
        (access) =>
          new Set(
            access.active
              ? access.features.filter((feature) => feature.included).map((feature) => feature.code)
              : [],
          ),
      ),
      tap((features) => this.#features.set(features)),
      catchError((error: unknown) => throwError(() => toApiError(error))),
    );
  }
}
