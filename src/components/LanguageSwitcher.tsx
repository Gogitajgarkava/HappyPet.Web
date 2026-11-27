import { Languages, Monitor, Moon, Sun } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Menu, SegmentedControl } from './ui'
import { SUPPORTED_LANGUAGES, type Language } from '../i18n'
import { useTheme, type ThemePreference } from '../theme/ThemeContext'

/** Compact ka/en toggle for headers. */
export function LanguageSwitcher({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const { t, i18n } = useTranslation()
  const active = (
    SUPPORTED_LANGUAGES as readonly string[]
  ).includes(i18n.resolvedLanguage ?? '')
    ? (i18n.resolvedLanguage as Language)
    : 'ka'

  return (
    <SegmentedControl<Language>
      label={t('lang.label')}
      size={size}
      value={active}
      onChange={(language) => void i18n.changeLanguage(language)}
      options={[
        { value: 'ka', label: t('lang.ka') },
        { value: 'en', label: 'ENG' },
      ]}
    />
  )
}

/** Dropdown variant for tight spaces, with the full language names. */
export function LanguageMenu({ trigger }: { trigger: React.ReactNode }) {
  const { t, i18n } = useTranslation()

  return (
    <Menu
      label={t('lang.label')}
      trigger={trigger}
      items={SUPPORTED_LANGUAGES.map((language) => ({
        label: t(`lang.${language}`),
        icon: <Languages />,
        onSelect: () => void i18n.changeLanguage(language),
      }))}
    />
  )
}

export function ThemeSwitcher({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const { t } = useTranslation()
  const { preference, setPreference } = useTheme()

  return (
    <SegmentedControl<ThemePreference>
      label={t('theme.label')}
      size={size}
      value={preference}
      onChange={setPreference}
      options={[
        { value: 'light', label: '', srLabel: t('theme.light'), icon: <Sun /> },
        { value: 'dark', label: '', srLabel: t('theme.dark'), icon: <Moon /> },
        { value: 'system', label: '', srLabel: t('theme.system'), icon: <Monitor /> },
      ]}
    />
  )
}
