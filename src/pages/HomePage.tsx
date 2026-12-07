import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { ArrowRight } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { getLostPets } from '../api/pets'
import { getAdoptionListings, getShelters } from '../api/shelter'
import { getMarketplaceListings } from '../api/marketplace'
import { ButtonLink, CardGridSkeleton, formatNumber } from '../components/ui'
import { AdoptionCard, LostPetCard } from '../components/ListingCards'

const PREVIEW_SIZE = 4

const SECTIONS = [
  { key: 'adoptions', to: '/adoptions' },
  { key: 'marketplace', to: '/marketplace' },
  { key: 'lost', to: '/lost' },
  { key: 'shelters', to: '/shelters' },
] as const

export function HomePage() {
  const { t } = useTranslation()
  const { status } = useAuth()
  const isAuthenticated = status === 'authenticated'

  const adoptions = useQuery({
    queryKey: ['adoptions', 'listings', 'home'],
    queryFn: () => getAdoptionListings({ page: 1, pageSize: PREVIEW_SIZE }),
  })
  const lost = useQuery({
    queryKey: ['pets', 'lost', 'home'],
    queryFn: () => getLostPets({ page: 1, pageSize: PREVIEW_SIZE }),
  })
  // Only the totals of these two are shown.
  const market = useQuery({
    queryKey: ['marketplace', 'listings', 'home'],
    queryFn: () => getMarketplaceListings({ page: 1, pageSize: 1 }),
  })
  const shelters = useQuery({
    queryKey: ['shelters', 'home'],
    queryFn: () => getShelters({ page: 1, pageSize: 1 }),
  })

  const totals = {
    adoptions: adoptions.data?.totalCount,
    marketplace: market.data?.totalCount,
    lost: lost.data?.totalCount,
    shelters: shelters.data?.totalCount,
  }

  return (
    <div className="space-y-20">
      {/* Headline on the left, live numbers from the API on the right. */}
      <section className="grid items-center gap-10 pt-4 sm:pt-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="text-xs font-semibold tracking-widest text-fg-subtle">{t('home.eyebrow')}</p>
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.1] tracking-tight text-fg sm:text-5xl">
            {t('home.headline')}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-fg-muted">
            {t('home.subheadline')}
          </p>
          <div className="mt-8 flex flex-wrap gap-2.5">
            <ButtonLink to={isAuthenticated ? '/pets' : '/register'} size="lg">
              {isAuthenticated ? t('home.ctaMyPets') : t('home.ctaPrimary')}
            </ButtonLink>
            <ButtonLink to="/lost" size="lg" variant="secondary">
              {t('home.ctaLost')}
            </ButtonLink>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {SECTIONS.map(({ key, to }) => (
            <Link
              key={key}
              to={to}
              className="rounded-soft border border-line bg-surface p-5 transition-colors hover:border-line-strong"
            >
              <span className="block text-4xl font-extrabold tracking-tight text-fg">
                {totals[key] === undefined ? '—' : formatNumber(totals[key])}
              </span>
              <span className="mt-1 block text-sm text-fg-muted">{t(`home.services.${key}`)}</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-3xl font-bold tracking-tight text-fg">{t('home.servicesTitle')}</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SECTIONS.map(({ key, to }) => (
            <Link
              key={key}
              to={to}
              className="group flex flex-col rounded-soft border border-line bg-surface p-6 transition-colors hover:border-line-strong"
            >
              <h3 className="text-lg font-bold text-fg">{t(`home.services.${key}`)}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-fg-muted">
                {t(`home.services.${key}Text`)}
              </p>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                {t('home.open')}
                <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* A section is hidden when its request fails or returns nothing. */}
      {(adoptions.isPending || Boolean(adoptions.data?.items.length)) && (
        <Preview title={t('home.adoptionsTitle')} to="/adoptions" loading={adoptions.isPending}>
          {adoptions.data?.items.map((listing) => (
            <AdoptionCard key={listing.id} listing={listing} />
          ))}
        </Preview>
      )}

      {(lost.isPending || Boolean(lost.data?.items.length)) && (
        <Preview title={t('home.lostTitle')} to="/lost" loading={lost.isPending}>
          {lost.data?.items.map((pet) => <LostPetCard key={pet.id} pet={pet} />)}
        </Preview>
      )}

      <section>
        <h2 className="text-3xl font-bold tracking-tight text-fg">{t('home.stepsTitle')}</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          {([1, 2, 3] as const).map((step) => (
            <li key={step} className="rounded-soft border border-line bg-surface p-6">
              <span className="text-xs font-semibold tracking-widest text-fg-subtle">0{step}</span>
              <p className="mt-3 text-lg font-bold text-fg">{t(`home.steps.title${step}`)}</p>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                {t(`home.steps.text${step}`)}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {!isAuthenticated && (
        <section className="rounded-xsoft border border-line bg-surface px-6 py-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-fg">{t('home.joinTitle')}</h2>
          <p className="mx-auto mt-3 max-w-lg text-fg-muted">{t('home.joinText')}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-2.5">
            <ButtonLink to="/register" size="lg">
              {t('home.ctaPrimary')}
            </ButtonLink>
            <ButtonLink to="/login" size="lg" variant="secondary">
              {t('site.auth.login')}
            </ButtonLink>
          </div>
        </section>
      )}
    </div>
  )
}

function Preview({
  title,
  to,
  loading,
  children,
}: {
  title: string
  to: string
  loading: boolean
  children: ReactNode
}) {
  const { t } = useTranslation()
  return (
    <section>
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 className="text-3xl font-bold tracking-tight text-fg">{title}</h2>
        <ButtonLink to={to} size="sm" variant="secondary" className="shrink-0">
          {t('home.seeAll')}
        </ButtonLink>
      </div>
      {loading ? (
        <CardGridSkeleton />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
      )}
    </section>
  )
}
