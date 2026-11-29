export const supportedLanguages = ['en', 'es'] as const;
export type InterfaceLanguage = (typeof supportedLanguages)[number];
export const defaultLanguage: InterfaceLanguage = 'en';

const preferenceKey = 'molinex.interface-language';

export function isInterfaceLanguage(value: string | null): value is InterfaceLanguage {
  return value === 'en' || value === 'es';
}

export function readInterfaceLanguage(): InterfaceLanguage {
  try {
    const saved = globalThis.localStorage.getItem(preferenceKey);
    return isInterfaceLanguage(saved) ? saved : defaultLanguage;
  } catch {
    return defaultLanguage;
  }
}

export function saveInterfaceLanguage(language: InterfaceLanguage): void {
  try {
    globalThis.localStorage.setItem(preferenceKey, language);
  } catch {
    // The selected language still applies when browser storage is unavailable.
  }
}
