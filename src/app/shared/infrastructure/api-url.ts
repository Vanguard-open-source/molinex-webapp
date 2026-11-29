import { environment } from '../../../environments/environment';

const base = environment.apiBaseUrl.replace(/\/$/, '');

/** Absolute URL of an API resource path such as `/machines`. */
export const apiUrl = (path: string): string => `${base}${path}`;

/** True only for requests addressed to the configured Molinex API. */
export const isApiUrl = (url: string): boolean =>
  url === base || url.startsWith(`${base}/`) || url.startsWith(`${base}?`);

/** Path of an API request relative to the base URL, without the query string. */
export const apiPath = (url: string): string => url.split('?')[0].slice(base.length);
