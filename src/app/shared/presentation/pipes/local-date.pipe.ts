import { inject, Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

/** A calendar day without time is read in the browser time zone, not as UTC midnight. */
const parseDate = (value: string): Date =>
  new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value);

/** Formats a date and time in the interface language. */
@Pipe({ name: 'localDate', pure: false })
export class LocalDatePipe implements PipeTransform {
  readonly #translate = inject(TranslateService);

  transform(value: Date | string | null | undefined, style: 'date' | 'datetime' = 'datetime') {
    if (!value) return '—';
    const date = value instanceof Date ? value : parseDate(value);
    if (Number.isNaN(date.getTime())) return '—';
    const locale = this.#translate.getCurrentLang() === 'es' ? 'es-PE' : 'en-US';
    const time = style === 'datetime' ? ({ timeStyle: 'short' } as const) : {};
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', ...time }).format(date);
  }
}
