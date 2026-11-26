import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

const features = [
  {
    icon: '🐶',
    title: 'ცხოველის პროფილი',
    text: 'მიკროჩიპი, ვაქცინაცია, ფოტოები და ჯანმრთელობის ისტორია ერთ სივრცეში.',
  },
  {
    icon: '🔔',
    title: 'შეხსენებები',
    text: 'ვაქცინაციის ვადები ავტომატურად გამოითვლება და დროულად შეგახსენებს.',
  },
  {
    icon: '🏠',
    title: 'ადოპცია და თავშესაფრები',
    text: 'იპოვე მეგობარი, გახადე ადოპცია მარტივი და გამჭვირვალე.',
  },
]

export function HomePage() {
  const { status, user } = useAuth()

  return (
    <div className="space-y-14">
      <section className="relative overflow-hidden rounded-3xl border border-brand-100 bg-gradient-to-br from-brand-50 via-white to-amber-50 px-6 py-12 sm:px-10 sm:py-16">
        <div className="absolute -right-8 -top-10 text-[10rem] opacity-10 sm:text-[14rem]" aria-hidden>
          🐾
        </div>
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center rounded-full border border-brand-200 bg-white/80 px-3 py-1 text-xs font-semibold text-brand-800">
            HappyPet · pet care პლატფორმა
          </span>
          <h1 className="mt-5 text-4xl font-black tracking-tight text-stone-900 sm:text-5xl">
            შენი ცხოველის ჯანმრთელობა —{' '}
            <span className="text-brand-700">ერთ სივრცეში</span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
            დაარეგისტრირე ცხოველი, აკონტროლე ვაქცინაცია, მიიღე შეხსენებები და იპოვე ახალი
            მეგობარი ადოპციის გზით.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {status === 'authenticated' ? (
              <>
                <Link
                  to="/pets"
                  className="rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
                >
                  ჩემი ცხოველები
                </Link>
                <Link
                  to="/profile"
                  className="rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 shadow-sm transition hover:bg-stone-50"
                >
                  პროფილი
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/register"
                  className="rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
                >
                  დაიწყე უფასოდ
                </Link>
                <Link
                  to="/login"
                  className="rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 shadow-sm transition hover:bg-stone-50"
                >
                  შესვლა
                </Link>
              </>
            )}
          </div>
          {status === 'authenticated' && user && (
            <p className="mt-4 text-sm text-stone-500">
              კეთილი იყოს შენი დაბრუნება, {user.firstName}!
            </p>
          )}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold tracking-tight text-stone-900">საჯარო სერვისები</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { to: '/marketplace', icon: '🛒', title: 'ცხოველების ბაზარი', text: 'აქტიური განცხადებები' },
            { to: '/adoptions', icon: '🏡', title: 'ადოპცია', text: 'იპოვე ახალი მეგობარი' },
            { to: '/shelters', icon: '🏠', title: 'თავშესაფრები', text: 'ვერიფიცირებული ორგანიზაციები' },
            { to: '/lost', icon: '🔎', title: 'დაკარგული ცხოველები', text: 'დაეხმარე დაბრუნებაში' },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="grid size-10 place-items-center rounded-xl bg-stone-50 text-xl">
                {item.icon}
              </div>
              <h3 className="mt-3 font-semibold text-stone-900">{item.title}</h3>
              <p className="mt-1 text-sm text-stone-600">{item.text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold tracking-tight text-stone-900">რას გთავაზობთ</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="grid size-11 place-items-center rounded-xl bg-brand-50 text-2xl">
                {feature.icon}
              </div>
              <h3 className="mt-4 font-semibold text-stone-900">{feature.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{feature.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
