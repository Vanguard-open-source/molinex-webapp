import { languageInterceptor } from './shared/infrastructure/language.interceptor';
import { iamInterceptor } from './identity-access-management/infrastructure/iam.interceptor';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideHttpClient, withXhr, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';
import { routes } from './app.routes';

import {
  defaultLanguage,
  readInterfaceLanguage,
  supportedLanguages,
} from './shared/application/language-preference';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withXhr(), withInterceptors([languageInterceptor, iamInterceptor])),
    provideTranslateService({
      loader: provideTranslateHttpLoader({ prefix: './i18n/', suffix: '.json' }),
      fallbackLang: defaultLanguage,
    }),
    provideAppInitializer(() => {
      const translate = inject(TranslateService);
      translate.addLangs([...supportedLanguages]);
      const language = readInterfaceLanguage();
      document.documentElement.lang = language;
      return translate.use(language);
    }),
    provideRouter(routes, withComponentInputBinding()),
  ],
};
