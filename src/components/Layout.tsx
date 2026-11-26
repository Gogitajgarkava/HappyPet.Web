import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Button, cn } from './ui'

const currentYear = new Date().getFullYear()

function navClass({ isActive }: { isActive: boolean }) {
  return cn(
    'rounded-lg px-3 py-2 text-sm font-medium transition',
    isActive ? 'bg-brand-50 text-brand-800' : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900',
  )
}

export function Layout() {
  const { user, status, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b border-stone-200/80 bg-stone-50/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <Link to="/" className="mr-2 flex items-center gap-2 font-bold text-stone-900">
            <span className="grid size-9 place-items-center rounded-xl bg-brand-600 text-lg text-white shadow-sm">
              🐾
            </span>
            <span className="text-lg tracking-tight">HappyPet</span>
          </Link>

          <nav className="flex flex-1 flex-wrap items-center gap-1">
            <NavLink to="/" end className={navClass}>
              მთავარი
            </NavLink>
            <NavLink to="/marketplace" className={navClass}>
              ბაზარი
            </NavLink>
            <NavLink to="/adoptions" className={navClass}>
              ადოპცია
            </NavLink>
            <NavLink to="/shelters" className={navClass}>
              თავშესაფრები
            </NavLink>
            <NavLink to="/lost" className={navClass}>
              დაკარგულები
            </NavLink>
            {status === 'authenticated' && (
              <>
                <NavLink to="/pets" className={navClass}>
                  ჩემი ცხოველები
                </NavLink>
                <NavLink to="/adoptions/applications" className={navClass}>
                  ჩემი განაცხადები
                </NavLink>
                <NavLink to="/reminders" className={navClass}>
                  შეხსენებები
                </NavLink>
                <NavLink to="/profile" className={navClass}>
                  პროფილი
                </NavLink>
                {user?.role === 'Admin' && (
                  <NavLink
                    to="/admin"
                    className="rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                  >
                    ადმინ პანელი
                  </NavLink>
                )}
                {user?.role === 'Shelter' && (
                  <NavLink
                    to="/shelter"
                    className="rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                  >
                    თავშესაფრის პორტალი
                  </NavLink>
                )}
              </>
            )}
          </nav>

          <div className="flex items-center gap-2">
            {status === 'authenticated' && user ? (
              <>
                <Link
                  to="/profile"
                  className="hidden items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-stone-700 hover:bg-stone-100 sm:flex"
                >
                  <span className="grid size-8 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-800">
                    {user.firstName.charAt(0)}
                    {user.lastName.charAt(0)}
                  </span>
                  <span className="font-medium">{user.firstName}</span>
                </Link>
                <Button variant="ghost" onClick={handleLogout}>
                  გასვლა
                </Button>
              </>
            ) : status === 'anonymous' ? (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  შესვლა
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
                >
                  რეგისტრაცია
                </Link>
              </>
            ) : null}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <Outlet />
      </main>

      <footer className="border-t border-stone-200 py-6 text-center text-xs text-stone-500">
        HappyPet · pet care პლატფორმა · {currentYear}
      </footer>
    </div>
  )
}
