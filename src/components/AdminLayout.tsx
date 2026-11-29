import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import {
  BellRing,
  Home,
  LayoutDashboard,
  RefreshCcw,
  ScrollText,
  ShoppingBag,
  Users,
} from 'lucide-react'
import { PortalLayout, type PortalNavItem } from './PortalLayout'
import { getAdminPlatformStats } from '../api/admin'

export function AdminLayout() {
  const { t } = useTranslation()

  // Pending transfers are the one queue that needs chasing, so the count sits
  // on the nav item. Same query key as the dashboard, so the two share one
  // cached response rather than each fetching their own.
  const stats = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: getAdminPlatformStats,
    staleTime: 60_000,
  })

  const nav: PortalNavItem[] = [
    { to: '/admin', label: t('nav.overview'), icon: <LayoutDashboard />, end: true },
    { to: '/admin/shelters', label: t('nav.shelters'), icon: <Home /> },
    { to: '/admin/users', label: t('nav.users'), icon: <Users /> },
    { to: '/admin/marketplace', label: t('nav.marketplace'), icon: <ShoppingBag /> },
    {
      to: '/admin/transfers',
      label: t('nav.transfers'),
      icon: <RefreshCcw />,
      badge: stats.data?.transfers.pending,
    },
    { to: '/admin/reminders', label: t('nav.reminders'), icon: <BellRing /> },
    { to: '/admin/audit-log', label: t('auditLog.title'), icon: <ScrollText /> },
  ]

  return (
    <PortalLayout
      title={t('admin.panelTitle')}
      subtitle={t('admin.panelSubtitle')}
      badge={t('admin.badge')}
      nav={nav}
      homePath="/admin"
    />
  )
}
