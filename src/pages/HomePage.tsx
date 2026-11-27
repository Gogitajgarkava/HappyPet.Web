import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  BellRing,
  Heart,
  QrCode,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Syringe,
} from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import {
  BlobBackdrop,
  ButtonLink,
  FeatureCard,
  Pill,
  SoftLinkCard,
  SoftSection,
} from '../components/ui'
import { PawMark } from '../components/BrandMark'

export function HomePage() {
  const { t } = useTranslation()
  const { status, user } = useAuth()
  const isAuthenticated = status === 'authenticated'

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-xsoft border border-line bg-surface shadow-e2">
        <BlobBackdrop />

        <div className="relative grid items-center gap-8 p-7 sm:p-10 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:p-14">
          <div className="min-w-0">
            <Pill tone="accent" icon={<Sparkles />}>
              {t('home.eyebrow')}
            </Pill>

            <h1 className="mt-5 text-4xl font-bold leading-[1.1] tracking-tight text-fg sm:text-5xl lg:text-[3.4rem]">
              {t('home.headline')}{' '}
              <span className="relative inline-block text-brand">
                {t('home.headlineAccent')}
                {/* Hand-drawn underline, so the accent reads warm not corporate */}
                <svg
                  aria-hidden
                  viewBox="0 0 200 12"
                  preserveAspectRatio="none"
                  className="absolute -bottom-1.5 left-0 h-2.5 w-full text-accent"
                >
                  <path
                    d="M2 8.5c38-5 70-6.5 99-5.5s58 3.5 97 1"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-fg-muted sm:text-lg">
              {t('home.subheadline')}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {isAuthenticated ? (
                <>
                  <ButtonLink to="/pets" size="lg" className="rounded-pill" icon={<PawMark />}>
                    {t('home.ctaMyPets')}
                  </ButtonLink>
                  <ButtonLink to="/profile" size="lg" variant="secondary" className="rounded-pill">
                    {t('home.ctaProfile')}
                  </ButtonLink>
                </>
              ) : (
                <>
                  <ButtonLink to="/register" size="lg" className="rounded-pill">
                    {t('home.ctaPrimary')}
                  </ButtonLink>
                  <ButtonLink to="/login" size="lg" variant="secondary" className="rounded-pill">
                    {t('site.auth.login')}
                  </ButtonLink>
                </>
              )}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-fg-subtle">
                <ShieldCheck aria-hidden className="size-4 text-brand" />
                {t('home.trustAirs')}
              </span>
              {isAuthenticated && user && (
                <span className="text-xs text-fg-subtle">
                  {t('home.welcomeBack', { name: user.firstName })}
                </span>
              )}
            </div>
          </div>

          {/* Hero visual. Swap the inner block for an <img> of a real pet
              photo when you have one — the frame and aspect stay the same. */}
          <div className="relative hidden lg:block">
            <div className="relative aspect-4/5 overflow-hidden rounded-soft border border-line bg-gradient-to-br from-brand-100 via-surface to-accent-soft shadow-e2 dark:from-brand-950 dark:via-surface-2 dark:to-accent-bg">
              <PawMark className="absolute left-1/2 top-1/2 size-40 -translate-x-1/2 -translate-y-1/2 text-brand/25 dark:text-brand/20" />
            </div>

            {/* Floating detail card — the one piece of playful depth */}
            <div className="absolute -bottom-5 -left-8 flex items-center gap-3 rounded-soft border border-line bg-surface p-3.5 pr-5 shadow-e3">
              <span className="grid size-10 shrink-0 place-items-center rounded-pill bg-brand-subtle text-brand-subtle-fg">
                <Syringe aria-hidden className="size-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-fg">
                  {t('home.features.reminders')}
                </p>
                <p className="text-xs text-fg-subtle">{t('home.eyebrow')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Public services ──────────────────────────────────────────────── */}
      <SoftSection
        title={t('home.servicesTitle')}
        description={t('home.servicesDescription')}
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SoftLinkCard
            to="/marketplace"
            icon={<ShoppingBag />}
            title={t('home.services.marketplace')}
            description={t('home.services.marketplaceText')}
          />
          <SoftLinkCard
            to="/adoptions"
            icon={<Heart />}
            tone="accent"
            title={t('home.services.adoptions')}
            description={t('home.services.adoptionsText')}
          />
          <SoftLinkCard
            to="/shelters"
            icon={<PawMark />}
            title={t('home.services.shelters')}
            description={t('home.services.sheltersText')}
          />
          <SoftLinkCard
            to="/lost"
            icon={<Search />}
            tone="accent"
            title={t('home.services.lost')}
            description={t('home.services.lostText')}
          />
        </div>
      </SoftSection>

      {/* ── Features ─────────────────────────────────────────────────────── */}
      <SoftSection
        title={t('home.featuresTitle')}
        description={t('home.featuresDescription')}
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <FeatureCard
            icon={<PawMark />}
            title={t('home.features.profile')}
            description={t('home.features.profileText')}
          />
          <FeatureCard
            icon={<BellRing />}
            tone="accent"
            title={t('home.features.reminders')}
            description={t('home.features.remindersText')}
          />
          <FeatureCard
            icon={<Heart />}
            title={t('home.features.adoption')}
            description={t('home.features.adoptionText')}
          />
          <FeatureCard
            icon={<QrCode />}
            tone="accent"
            title={t('home.features.qr')}
            description={t('home.features.qrText')}
          />
        </div>
      </SoftSection>

      {/* ── Closing CTA ──────────────────────────────────────────────────── */}
      {!isAuthenticated && (
        <section className="relative overflow-hidden rounded-xsoft border border-brand-ring bg-brand-subtle px-7 py-12 text-center sm:px-10 sm:py-14">
          <PawMark
            className="absolute -right-6 -top-8 size-44 text-brand/10 dark:text-brand/15"
          />
          <div className="relative mx-auto max-w-lg">
            <h2 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">
              {t('home.ctaBannerTitle')}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-fg-muted sm:text-base">
              {t('home.ctaBannerText')}
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <ButtonLink to="/register" size="lg" className="rounded-pill">
                {t('home.ctaPrimary')}
              </ButtonLink>
              <Link
                to="/adoptions"
                className="inline-flex h-11 items-center rounded-pill px-5 text-sm font-medium text-fg-muted transition hover:text-fg"
              >
                {t('site.nav.adoptions')}
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
