import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { IamStore } from '../../identity-access-management/application/iam.store';
import { apiErrorKey, toApiError } from '../../shared/infrastructure/api-error';
import { IntelligenceFeatureAccess } from './intelligence-feature-access';

export const intelligenceFeatureGuard: CanActivateFn = (route) => {
  const session = inject(IamStore);
  const router = inject(Router);
  const access = inject(IntelligenceFeatureAccess);
  const denied = () => router.createUrlTree([session.homeRoute()]);
  const required: unknown = route.data['features'];
  if (
    !session.hasRole('administrator', 'technician') ||
    !Array.isArray(required) ||
    !required.length ||
    !required.every((feature) => typeof feature === 'string')
  )
    return denied();
  return access.load().pipe(
    map((features) => {
      if (required.every((feature) => features.has(feature))) return true;
      session.notice.set('errors.forbidden');
      return denied();
    }),
    catchError((error) => {
      const failure = toApiError(error);
      session.notice.set(apiErrorKey(failure));
      if (failure.status === 401) {
        session.signOut();
        return of(router.createUrlTree(['/iam/sign-in']));
      }
      return of(denied());
    }),
  );
};
