import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <p className="text-6xl font-black text-brand-200">404</p>
      <h1 className="mt-4 text-2xl font-bold text-stone-900">გვერდი ვერ მოიძებნა</h1>
      <p className="mt-2 text-sm text-stone-600">
        მისამართი არ არსებობს ან გვერდი გადატანილია.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
      >
        მთავარზე დაბრუნება
      </Link>
    </div>
  )
}
