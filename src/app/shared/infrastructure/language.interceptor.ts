import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { isApiUrl } from './api-url';

/** Asks the API for messages and catalog labels in the language of the interface. */
export const languageInterceptor: HttpInterceptorFn = (request, next) => {
  if (!isApiUrl(request.url)) return next(request);
  const language = inject(TranslateService).getCurrentLang() ?? 'en';
  return next(request.clone({ setHeaders: { 'Accept-Language': language } }));
};
