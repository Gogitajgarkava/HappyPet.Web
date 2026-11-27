import type { ka } from './locales/ka'

/**
 * Makes `t()` key-checked at compile time: a typo in a translation key is a
 * TypeScript error, not a string rendered raw in the UI.
 */
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation'
    resources: {
      translation: typeof ka
    }
  }
}
