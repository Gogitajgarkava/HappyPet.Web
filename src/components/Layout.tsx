import { useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  BellRing,
  ChevronDown,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  PawPrint,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { Button, IconButton, Menu, cn } from './ui'
import { BrandLockup, PawMark } from './BrandMark'
import { LanguageSwitcher, ThemeSwitcher } from './LanguageSwitcher'
import { NotificationBell } from './NotificationBell'

// Evaluated once at module load: calling Date() during render is impure.
const CURRENT_YEAR = new Date().getFullYear()

interface PublicNavItem {
  to: string
  label: string
  icon: ReactNode
  end?: boolean
}

export function Layout() {
  const { t } = useTranslation()
  const { user, status, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Open only while the route it was opened on is still active, so navigating
  // dismisses the drawer without an effect.
  const [openedAt, setOpenedAt] = useState<string | null>(null)
  const drawerOpen = openedAt === location.pathname
  const setDrawerOpen = (open: boolean) => setOpenedAt(open ? location.pathname : null)

  const isAuthenticated = status === 'authenticated'

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  // The public nav stays at five items. Everything personal moves into the
  // account menu — the old header tried to show nine links in one row.
  const publicNav: PublicNavItem[] = [
    { to: '/', label: t('site.nav.home'), icon: <Home />, end: true },
    { to: '/marketplace', label: t('site.nav.marketplace'), icon: <ShoppingBag /> },
    { to: '/adoptions', label: t('site.nav.adoptions'), icon: <Heart /> },
    { to: '/shelters', label: t('site.nav.shelters'), icon: <PawPrint /> },
    { to: '/lost', label: t('site.nav.lost'), icon: <Search /> },
  ]

  const accountNav: PublicNavItem[] = isAuthenticated
    ? [
        { to: '/pets', label: t('site.nav.myPets'), icon: <PawPrint /> },
        { to: '/adoptions/applications', label: t('site.nav.myApplications'), icon: <Heart /> },
        { to: '/reminders', label: t('site.nav.reminders'), icon: <BellRing /> },
        { to: '/profile', label: t('site.nav.profile'), icon: <User /> },
      ]
    : []

  const portalLink =
    user?.role === 'Admin'
      ? { to: '/admin', label: t('site.nav.adminPanel') }
      : user?.role === 'Shelter'
        ? { to: '/shelter', label: t('site.nav.shelterPortal') }
        : null

  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5">
        <div className="glass mx-auto flex h-16 w-full max-w-6xl items-center gap-3 rounded-[1.25rem] px-4 shadow-e2">
          <Link to="/" className="shrink-0">
            <BrandLockup size="sm" />
          </Link>

          {/* Desktop nav — pill-shaped, grouped in a tinted track */}
          <nav className="hidden flex-1 items-center justify-center gap-1 lg:flex">
            {publicNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'rounded-control px-3 py-2 text-[0.8125rem] font-semibold tracking-wide transition-colors',
                    isActive ? 'bg-surface-3 text-fg' : 'text-fg-muted hover:text-fg',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            <div className="hidden sm:block">
              <ThemeSwitcher size="sm" />
            </div>
            <LanguageSwitcher size="sm" />
            {isAuthenticated && <NotificationBell />}

            {isAuthenticated && user ? (
              <div className="ml-1 hidden lg:block">
                <Menu
                  label={t('site.nav.account')}
                  trigger={
                    <span className="flex cursor-pointer items-center gap-2 rounded-pill border border-line bg-surface py-1 pl-1 pr-2.5 shadow-e1 transition hover:border-line-strong">
                      <span className="grid size-7 place-items-center rounded-pill bg-brand-subtle text-2xs font-bold text-brand-subtle-fg">
                        {user.firstName.charAt(0)}
                        {user.lastName.charAt(0)}
                      </span>
                      <span className="max-w-24 truncate text-sm font-medium text-fg">
                        {user.firstName}
                      </span>
                      <ChevronDown aria-hidden className="size-3.5 text-fg-subtle" />
                    </span>
                  }
                  items={[
                    ...accountNav.map((item) => ({
                      label: item.label,
                      icon: item.icon,
                      onSelect: () => navigate(item.to),
                    })),
                    ...(portalLink
                      ? [
                          {
                            label: portalLink.label,
                            icon: <LayoutDashboard />,
                            onSelect: () => navigate(portalLink.to),
                          },
                        ]
                      : []),
                    {
                      label: t('common.logout'),
                      icon: <LogOut />,
                      tone: 'danger' as const,
                      onSelect: () => void handleLogout(),
                    },
                  ]}
                />
              </div>
            ) : status === 'anonymous' ? (
              <div className="ml-1 hidden items-center gap-1.5 lg:flex">
                <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
                  {t('site.auth.login')}
                </Button>
                <Button size="sm" onClick={() => navigate('/register')}>
                  {t('site.auth.register')}
                </Button>
              </div>
            ) : null}

            <IconButton
              label={t('site.nav.menu')}
              className="lg:hidden"
              onClick={() => setDrawerOpen(true)}
            >
              <MenuIcon aria-hidden />
            </IconButton>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-80 lg:hidden">
          <div
            aria-hidden
            onClick={() => setDrawerOpen(false)}
            className="animate-fade-in absolute inset-0 bg-stone-950/45 backdrop-blur-[2px]"
          />
          <aside className="animate-slide-in-right absolute inset-y-0 right-0 flex w-80 max-w-[88vw] flex-col border-l border-line bg-surface shadow-e3">
            <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
              <BrandLockup size="sm" />
              <IconButton label={t('common.close')} onClick={() => setDrawerOpen(false)}>
                <X aria-hidden />
              </IconButton>
            </div>

            <nav className="flex-1 overflow-y-auto p-3">
              <DrawerGroup items={publicNav} />

              {accountNav.length > 0 && (
                <>
                  <p className="mt-5 px-3 text-2xs font-semibold uppercase tracking-wider text-fg-subtle">
                    {t('site.nav.account')}
                  </p>
                  <div className="mt-1.5">
                    <DrawerGroup items={accountNav} />
                  </div>
                </>
              )}

              {portalLink && (
                <Link
                  to={portalLink.to}
                  className="mt-3 flex items-center gap-2.5 rounded-control bg-brand-subtle px-3 py-2.5 text-sm font-semibold text-brand-subtle-fg"
                >
                  <LayoutDashboard aria-hidden className="size-4.5 shrink-0" />
                  {portalLink.label}
                </Link>
              )}
            </nav>

            <div className="space-y-3 border-t border-line p-3">
              <div className="flex items-center justify-between gap-2 px-1">
                <ThemeSwitcher size="sm" />
                <LanguageSwitcher size="sm" />
              </div>

              {isAuthenticated ? (
                <Button variant="secondary" fullWidth icon={<LogOut />} onClick={handleLogout}>
                  {t('common.logout')}
                </Button>
              ) : status === 'anonymous' ? (
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="secondary" onClick={() => navigate('/login')}>
                    {t('site.auth.login')}
                  </Button>
                  <Button onClick={() => navigate('/register')}>{t('site.auth.register')}</Button>
                </div>
              ) : null}
            </div>
          </aside>
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <div key={location.pathname} className="animate-page-in">
          <Outlet />
        </div>
      </main>

      <footer className="mt-12 overflow-hidden border-t border-line">
        <div className="mx-auto w-full max-w-6xl px-4 pb-8 pt-16 sm:px-6">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr]">
            <div>
              <BrandLockup size="md" />
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-fg-muted">
                {t('site.footer.tagline')}
              </p>
            </div>

            <FooterColumn title={t('site.footer.explore')} items={publicNav.slice(1)} />
            <FooterColumn
              title={t('site.footer.account')}
              items={
                accountNav.length > 0
                  ? accountNav
                  : [
                      { to: '/login', label: t('site.auth.login'), icon: null },
                      { to: '/register', label: t('site.auth.register'), icon: null },
                    ]
              }
            />
          </div>

          <p
            aria-hidden
            className="mt-12 select-none text-center text-[clamp(3.5rem,15vw,11rem)] font-extrabold leading-none tracking-tighter text-surface-3"
          >
            HappyPet
          </p>

          <div className="mt-6 flex items-center gap-2 border-t border-line pt-6 text-xs text-fg-subtle">
            <PawMark className="size-3.5 text-fg-subtle" />
            {t('site.footer.rights', { year: CURRENT_YEAR })}
          </div>
        </div>
      </footer>
    </div>
  )
}

function DrawerGroup({ items }: { items: PublicNavItem[] }) {
  return (
    <div className="space-y-0.5">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-2.5 rounded-control px-3 py-2.5 text-sm font-medium transition',
              isActive
                ? 'bg-brand-subtle text-brand-subtle-fg'
                : 'text-fg-muted hover:bg-surface-2 hover:text-fg',
            )
          }
        >
          {({ isActive }) => (
            <>
              <span
                aria-hidden
                className={cn(
                  'shrink-0 [&>svg]:size-4.5',
                  isActive ? 'text-brand' : 'text-fg-subtle',
                )}
              >
                {item.icon}
              </span>
              {item.label}
            </>
          )}
        </NavLink>
      ))}
    </div>
  )
}

function FooterColumn({
  title,
  items,
}: {
  title: string
  items: Array<{ to: string; label: string }>
}) {
  return (
    <div>
      <p className="text-2xs font-semibold uppercase tracking-wider text-fg-subtle">{title}</p>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item.to}>
            <Link
              to={item.to}
              className="text-sm text-fg-muted transition hover:text-brand"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
