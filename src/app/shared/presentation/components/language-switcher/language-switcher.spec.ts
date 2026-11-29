import { TestBed } from '@angular/core/testing';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import {
  readInterfaceLanguage,
  saveInterfaceLanguage,
} from '../../../application/language-preference';
import { LanguageSwitcher } from './language-switcher';

class TestLanguageSwitcher extends LanguageSwitcher {
  select(language: string): void {
    this.useLanguage(language);
  }
}

describe('the selected interface language', () => {
  it('restores the chosen language after recreating the session services', () => {
    const initialLanguage = readInterfaceLanguage();
    const initialDocumentLanguage = document.documentElement.lang;
    try {
      TestBed.configureTestingModule({ providers: [provideTranslateService({ lang: 'en' })] });
      TestBed.runInInjectionContext(() => new TestLanguageSwitcher()).select('es');
      expect(document.documentElement.lang).toBe('es');

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [provideTranslateService({ lang: readInterfaceLanguage() })],
      });

      expect(TestBed.inject(TranslateService).getCurrentLang()).toBe('es');
    } finally {
      saveInterfaceLanguage(initialLanguage);
      document.documentElement.lang = initialDocumentLanguage;
    }
  });
});
