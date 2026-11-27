import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { ka } from './locales/ka'
import { en } from './locales/en'

export const SUPPORTED_LANGUAGES = ['ka', 'en'] as const
export type Language = (typeof SUPPORTED_LANGUAGES)[number]

export const LANGUAGE_STORAGE_KEY = 'happypet.lang'

/** BCP 47 tags for Intl formatting, keyed by UI language. */
export const LOCALES: Record<Language, string> = {
  ka: 'ka-GE',
  en: 'en-GB',
}

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      ka: { translation: ka },
      en: { translation: en },
    },
    fallbackLng: 'ka',
    supportedLngs: SUPPORTED_LANGUAGES,
    nonExplicitSupportedLngs: true,
    interpolation: {
      // React escapes for us.
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: LANGUAGE_STORAGE_KEY,
      caches: ['localStorage'],
    },
  })

function applyLanguageToDocument(lng: string) {
  const lang = (SUPPORTED_LANGUAGES as readonly string[]).includes(lng) ? lng : 'ka'
  document.documentElement.lang = lang
}

applyLanguageToDocument(i18n.resolvedLanguage ?? 'ka')
i18n.on('languageChanged', applyLanguageToDocument)

export function currentLanguage(): Language {
  const lng = i18n.resolvedLanguage ?? 'ka'
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(lng) ? (lng as Language) : 'ka'
}

export function currentLocale(): string {
  return LOCALES[currentLanguage()]
}

export default i18n
