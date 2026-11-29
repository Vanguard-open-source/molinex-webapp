import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { apiUrl } from '../../shared/infrastructure/api-url';
/** UI access reflects server benefits; the backend remains the authorization boundary. */
export const subscriptionFeatureGuard: CanActivateFn = (route) => {
  const requested = route.data['features'] as string[] | undefined;
  if (!requested?.length) return true;
  const router = inject(Router);
  return inject(HttpClient)
    .get<{ active: boolean; features: { code: string; included: boolean }[] }>(
      apiUrl('/subscription-access'),
    )
    .pipe(
      map((access) =>
        access.active === true &&
        requested.every((code) =>
          access.features.some((f) => f.code === code && f.included === true),
        )
          ? true
          : router.createUrlTree(['/commercial/subscription']),
      ),
      catchError(() => of(router.createUrlTree(['/commercial/subscription']))),
    );
};
