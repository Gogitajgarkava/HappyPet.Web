import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuth } from '../auth/AuthContext'
import { Button, cn } from './ui'

export interface PortalNavItem {
  to: string
  label: string
  icon: ReactNode
  end?: boolean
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
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-stone-100">
      <div className="mx-auto flex min-h-screen w-full max-w-[1500px]">
        <aside className="hidden w-72 shrink-0 flex-col border-r border-stone-200 bg-white lg:flex">
          <div className="border-b border-stone-200 px-5 py-5">
            <Link to={homePath} className="flex items-center gap-2 font-bold text-stone-900">
              <span className="grid size-10 place-items-center rounded-xl bg-brand-600 text-lg text-white shadow-sm">
                🐾
              </span>
              <span>
                <span className="block text-lg leading-tight tracking-tight">HappyPet</span>
                <span className="block text-xs font-medium text-stone-500">{title}</span>
              </span>
            </Link>
            <span className="mt-4 inline-flex rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-800">
              {badge}
            </span>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto p-3">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                    isActive
                      ? 'bg-brand-50 text-brand-900'
                      : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900',
                  )
                }
              >
                <span className="w-5 text-center text-base" aria-hidden>
                  {item.icon}
                </span>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="border-t border-stone-200 p-3">
            <Link
              to="/"
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-stone-600 hover:bg-stone-100"
            >
              <span aria-hidden>↩</span> საჯარო საიტი
            </Link>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/95 backdrop-blur">
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
              <div className="flex items-center gap-3 lg:hidden">
                <Link to={homePath} className="grid size-9 place-items-center rounded-xl bg-brand-600 text-white">
                  🐾
                </Link>
                <div>
                  <p className="text-sm font-bold text-stone-900">{title}</p>
                  <p className="text-xs text-stone-500">{badge}</p>
                </div>
              </div>

              <div className="hidden lg:block">
                <p className="text-sm font-semibold text-stone-900">{subtitle}</p>
              </div>

              <div className="flex items-center gap-2">
                {user && (
                  <div className="hidden items-center gap-2 rounded-xl bg-stone-50 px-3 py-1.5 sm:flex">
                    <span className="grid size-8 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-800">
                      {user.firstName.charAt(0)}
                      {user.lastName.charAt(0)}
                    </span>
                    <div className="text-xs">
                      <p className="font-semibold text-stone-800">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="text-stone-500">{user.email}</p>
                    </div>
                  </div>
                )}
                <Button variant="ghost" className="px-3 py-2 text-xs" onClick={handleLogout}>
                  გასვლა
                </Button>
              </div>
            </div>

            <nav className="flex gap-1 overflow-x-auto border-t border-stone-100 px-3 py-2 lg:hidden">
              {nav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition',
                      isActive
                        ? 'bg-brand-50 text-brand-900'
                        : 'text-stone-600 hover:bg-stone-100',
                    )
                  }
                >
                  {item.icon} {item.label}
                </NavLink>
              ))}
            </nav>
          </header>

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto w-full max-w-6xl">{children ?? <Outlet />}</div>
          </main>
        </div>
      </div>
    </div>
  )
}
