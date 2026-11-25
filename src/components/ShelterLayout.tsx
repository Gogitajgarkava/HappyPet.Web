import { PortalLayout, type PortalNavItem } from './PortalLayout'

const nav: PortalNavItem[] = [
  { to: '/shelter', label: 'მიმოხილვა', icon: '📊', end: true },
  { to: '/shelter/profile', label: 'პროფილი', icon: '🏠' },
  { to: '/shelter/listings', label: 'განცხადებები', icon: '🐾' },
]

export function ShelterLayout() {
  return (
    <PortalLayout
      title="თავშესაფრის პორტალი"
      subtitle="განცხადებები, განაცხადები და ადოპციები"
      badge="თავშესაფარი"
      nav={nav}
      homePath="/shelter"
    />
  )
}
