import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import english from '../../../../../../public/i18n/en.json';
import spanish from '../../../../../../public/i18n/es.json';
import { AsyncState } from './async-state';

describe('localized request feedback', () => {
  it.each([
    { language: 'en', dictionary: english, detail: 'Try again shortly.' },
    { language: 'es', dictionary: spanish, detail: 'Inténtalo de nuevo en unos minutos.' },
  ])(
    'announces API failures and offers a localized retry in $language',
    ({ language, dictionary, detail }) => {
      TestBed.configureTestingModule({
        imports: [AsyncState],
        providers: [provideTranslateService({ lang: language })],
      });
      TestBed.inject(TranslateService).setTranslation(language, dictionary);
      const fixture = TestBed.createComponent(AsyncState);
      const element: HTMLElement = fixture.nativeElement;

      for (const [status, key] of [
        [0, 'network'],
        [400, 'invalid'],
        [401, 'unauthorized'],
        [403, 'forbidden'],
        [404, 'not-found'],
        [409, 'conflict'],
        [422, 'business-rule'],
        [503, 'unavailable'],
        [500, 'service'],
      ] as const) {
        fixture.componentRef.setInput(
          'error',
          new HttpErrorResponse({ status, error: { detail } }),
        );
        fixture.detectChanges();

        const alert = element.querySelector('[role="alert"]');
        const message = alert?.querySelector('.state__title')?.textContent?.trim();
        expect(message).toBe(dictionary.errors[key]);
        expect(message).not.toBe('errors.' + key);
        expect(alert?.textContent).toContain(detail);
        expect(alert?.querySelector('button')?.textContent?.trim()).toBe(dictionary.common.retry);
      }
    },
  );
});
