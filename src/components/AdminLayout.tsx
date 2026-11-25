import { PortalLayout, type PortalNavItem } from './PortalLayout'

const nav: PortalNavItem[] = [
  { to: '/admin', label: 'მიმოხილვა', icon: '📊', end: true },
  { to: '/admin/shelters', label: 'თავშესაფრები', icon: '🏠' },
  { to: '/admin/users', label: 'მომხმარებლები', icon: '👥' },
  { to: '/admin/marketplace', label: 'მარკეტპლეისი', icon: '🛒' },
  { to: '/admin/transfers', label: 'მფლობელობის გადაცემა', icon: '🔄' },
  { to: '/admin/reminders', label: 'შეხსენებები', icon: '🔔' },
]

export function AdminLayout() {
  return (
    <PortalLayout
      title="ადმინ პანელი"
      subtitle="პლატფორმის მართვა და მოდერაცია"
      badge="ადმინისტრატორი"
      nav={nav}
      homePath="/admin"
    />
  )
}
