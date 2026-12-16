import { useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ExternalLink, LogOut, Menu as MenuIcon, PawPrint, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../auth/AuthContext'
import { Badge, Button, IconButton, cn } from './ui'
import { LanguageSwitcher, ThemeSwitcher } from './LanguageSwitcher'
import { NotificationBell } from './NotificationBell'

export interface PortalNavItem {
  to: string
  label: string
  icon: ReactNode
  end?: boolean
  /** Shown as a count pill on the nav item — use for queues needing attention. */
  badge?: number
}

export function PortalLayout({
  title,
  subtitle,
  badge,
  nav,
  homePath,
  children,
}: {
  title: string
  subtitle: string
  badge: string
  nav: PortalNavItem[]
  homePath: string
  children?: ReactNode
}) {
  const { t } = useTranslation()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  // The drawer is open only while the route it was opened on is still active,
  // so navigating anywhere dismisses it without an effect.
  const [openedAt, setOpenedAt] = useState<string | null>(null)
  const mobileNavOpen = openedAt === location.pathname

  const setMobileNavOpen = (open: boolean) => setOpenedAt(open ? location.pathname : null)

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  const initials = user ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}` : ''

  const navList = (
    <nav className="flex-1 space-y-0.5 overflow-y-auto p-2">
      {nav.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            cn(
              'group flex items-center gap-2.5 rounded-control px-2.5 py-2 text-sm font-medium transition',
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
                  'shrink-0 transition [&>svg]:size-4.5',
                  isActive ? 'text-brand' : 'text-fg-subtle group-hover:text-fg-muted',
                )}
              >
                {item.icon}
              </span>
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {item.badge ? (
                <span className="shrink-0 rounded-full bg-warning-bg px-1.5 py-0.5 text-2xs font-semibold tabular-nums text-warning">
                  {item.badge}
                </span>
              ) : null}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )

  const brand = (
    <Link to={homePath} className="flex items-center gap-2.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-control bg-brand text-brand-fg shadow-e1">
        <PawPrint aria-hidden className="size-4.5" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold leading-tight tracking-tight text-fg">
          {t('common.appName')}
        </span>
        <span className="block truncate text-xs text-fg-subtle">{title}</span>
      </span>
    </Link>
  )

  return (
    <div className="min-h-dvh bg-bg">
      <div className="mx-auto flex min-h-dvh w-full max-w-[1600px]">
        {/* ── Desktop sidebar ─────────────────────────────────────────── */}
        <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-surface lg:flex">
          <div className="border-b border-line px-3 py-3.5">
            {brand}
            <Badge tone="brand" className="mt-3">
              {badge}
            </Badge>
          </div>

          {navList}

          <div className="border-t border-line p-2">
            <Link
              to="/"
              className="flex items-center gap-2.5 rounded-control px-2.5 py-2 text-sm font-medium text-fg-muted transition hover:bg-surface-2 hover:text-fg"
            >
              <ExternalLink aria-hidden className="size-4.5 shrink-0 text-fg-subtle" />
              {t('common.publicSite')}
            </Link>
          </div>
        </aside>

        {/* ── Mobile drawer ───────────────────────────────────────────── */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-80 lg:hidden">
            <div
              aria-hidden
              onClick={() => setMobileNavOpen(false)}
              className="animate-fade-in absolute inset-0 bg-stone-950/45 backdrop-blur-[2px]"
            />
            <aside className="animate-slide-in-right absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-line bg-surface shadow-e3">
              <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-3">
                {brand}
                <IconButton label={t('common.close')} onClick={() => setMobileNavOpen(false)}>
                  <X aria-hidden />
                </IconButton>
              </div>
              {navList}
              <div className="border-t border-line p-2">
                <Link
                  to="/"
                  className="flex items-center gap-2.5 rounded-control px-2.5 py-2 text-sm font-medium text-fg-muted transition hover:bg-surface-2 hover:text-fg"
                >
                  <ExternalLink aria-hidden className="size-4.5 shrink-0 text-fg-subtle" />
                  {t('common.publicSite')}
                </Link>
              </div>
            </aside>
          </div>
        )}

        {/* ── Content column ──────────────────────────────────────────── */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 border-b border-line bg-surface/85 backdrop-blur-md">
            <div className="flex items-center justify-between gap-3 px-3 py-2.5 sm:px-5">
              <div className="flex min-w-0 items-center gap-2">
                <IconButton
                  label={t('nav.dashboard')}
                  className="lg:hidden"
                  onClick={() => setMobileNavOpen(true)}
                >
                  <MenuIcon aria-hidden />
                </IconButton>
                <p className="hidden truncate text-sm font-medium text-fg-muted lg:block">
                  {subtitle}
                </p>
                <div className="min-w-0 lg:hidden">{brand}</div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <div className="hidden sm:block">
                  <ThemeSwitcher size="sm" />
                </div>
                <LanguageSwitcher size="sm" />
                <NotificationBell />

                {user && (
                  <div className="ml-1 hidden items-center gap-2 border-l border-line pl-2.5 md:flex">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-subtle text-2xs font-bold text-brand-subtle-fg">
                      {initials}
                    </span>
                    <div className="min-w-0 max-w-40">
                      <p className="truncate text-xs font-semibold text-fg">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="truncate text-2xs text-fg-subtle">{user.email}</p>
                    </div>
                  </div>
                )}

                <Button
                  variant="ghost"
                  size="sm"
                  icon={<LogOut />}
                  onClick={handleLogout}
                  className="ml-0.5"
                >
                  <span className="hidden sm:inline">{t('common.logout')}</span>
                </Button>
              </div>
            </div>
          </header>

          <main className="flex-1 px-3 py-5 sm:px-5 lg:px-7 lg:py-7">
            <div key={location.pathname} className="animate-page-in mx-auto w-full max-w-7xl">{children ?? <Outlet />}</div>
          </main>
        </div>
      </div>
    </div>
  )
}
