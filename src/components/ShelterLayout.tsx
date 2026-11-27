import { useTranslation } from 'react-i18next'
import { Home, LayoutDashboard, PawPrint } from 'lucide-react'
import { PortalLayout, type PortalNavItem } from './PortalLayout'

export function ShelterLayout() {
  const { t } = useTranslation()

  const nav: PortalNavItem[] = [
    { to: '/shelter', label: t('nav.overview'), icon: <LayoutDashboard />, end: true },
    { to: '/shelter/profile', label: t('nav.profile'), icon: <Home /> },
    { to: '/shelter/listings', label: t('nav.listings'), icon: <PawPrint /> },
  ]

  return (
    <PortalLayout
      title={t('shelterPortal.title')}
      subtitle={t('shelterPortal.subtitle')}
      badge={t('shelterPortal.badge')}
      nav={nav}
      homePath="/shelter"
    />
  )
}
