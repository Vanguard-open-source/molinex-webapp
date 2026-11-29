import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { apiPath, isApiUrl } from '../../shared/infrastructure/api-url';
import { IamStore } from '../application/iam.store';

export function isPublicRequest(method: string, path: string): boolean {
  if (
    method === 'POST' &&
    ['/tokens', '/registrations', '/commercial-inquiries', '/purchases'].includes(path)
  )
    return true;
  if (method === 'GET' && (path === '/plans' || path.startsWith('/plans/'))) return true;
  return (
    (method === 'GET' && /^\/purchases\/[a-f0-9-]+$/i.test(path)) ||
    (method === 'POST' && /^\/purchases\/[a-f0-9-]+\/(checkout|cancel)$/i.test(path))
  );
}

export const iamInterceptor: HttpInterceptorFn = (request, next) => {
  if (!isApiUrl(request.url)) return next(request);
  const path = apiPath(request.url);
  const publicRequest = isPublicRequest(request.method, path);
  const store = inject(IamStore);
  const router = inject(Router);
  const requestToken = store.token();
  const authorized =
    !publicRequest && store.token()
      ? request.clone({ setHeaders: { Authorization: `Bearer ${store.token()}` } })
      : request;
  return next(authorized).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        !publicRequest &&
        error.status === 401 &&
        store.token() === requestToken
      ) {
        store.signOut();
        store.notice.set('iam.errors.expired');
        void router.navigate(['/iam/sign-in']);
      } else if (
        error instanceof HttpErrorResponse &&
        error.status === 403 &&
        store.token() === requestToken
      ) {
        store.notice.set('iam.errors.forbidden');
      }
      return throwError(() => error);
    }),
  );
};
