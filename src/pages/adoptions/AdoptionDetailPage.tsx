import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { BadgeCheck, CheckCircle2, Globe, Mail, MapPin, Phone } from 'lucide-react'
import { applyToAdoptionListing, getAdoptionListing } from '../../api/shelter'
import { getErrorMessage } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import {
  Alert,
  Button,
  ButtonLink,
  DetailError,
  Field,
  InfoList,
  InfoRow,
  Input,
  PageHeader,
  Pill,
  SoftCard,
  Spinner,
  Textarea,
  formatMoney,
  useToast,
} from '../../components/ui'
import { PhotoGallery } from '../../components/PhotoGallery'
import {
  formatAgeMonths,
  genderLabels,
  sizeLabels,
  speciesLabels,
} from '../../components/public'
import type { CreateAdoptionApplicationRequest } from '../../types/api'

export function AdoptionDetailPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const { id } = useParams()
  const listingId = Number(id)
  const { status, user } = useAuth()

  const [submitted, setSubmitted] = useState(false)
  const [fieldError, setFieldError] = useState<string | null>(null)
  // Only what the person has actually typed. Merged over the signed-in user's
  // details below, so the form prefills without a state-syncing effect.
  const [edits, setEdits] = useState<Partial<CreateAdoptionApplicationRequest>>({})

  const listingQuery = useQuery({
    queryKey: ['adoptions', 'listing', listingId],
    queryFn: () => getAdoptionListing(listingId),
    enabled: Number.isFinite(listingId),
  })

  const defaults = useMemo<CreateAdoptionApplicationRequest>(
    () => ({
      fullName: user ? `${user.firstName} ${user.lastName}`.trim() : '',
      email: user?.email ?? '',
      phone: user?.phoneNumber ?? '',
      address: user?.address ?? '',
      message: '',
    }),
    [user],
  )

  const form: CreateAdoptionApplicationRequest = { ...defaults, ...edits }

  const applyMutation = useMutation({
    mutationFn: () =>
      applyToAdoptionListing(listingId, {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address?.trim() || null,
        message: form.message?.trim() || null,
      }),
    onSuccess: () => {
      setSubmitted(true)
      toast.success(t('application.success'))
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  function update<K extends keyof CreateAdoptionApplicationRequest>(
    key: K,
    value: CreateAdoptionApplicationRequest[K],
  ) {
    setEdits((current) => ({ ...current, [key]: value }))
    if (fieldError) setFieldError(null)
  }

  function submit() {
    if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim()) {
      setFieldError(t('application.requiredFields'))
      return
    }
    applyMutation.mutate()
  }

  if (listingQuery.isLoading) return <Spinner />

  if (listingQuery.isError || !listingQuery.data) {
    return (
      <DetailError
        title={t('detail.loadErrorListing')}
        message={listingQuery.error ? getErrorMessage(listingQuery.error) : undefined}
        backTo="/adoptions"
        backLabel={t('detail.backToAdoptions')}
      />
    )
  }

  const listing = listingQuery.data
  const { shelter } = listing

  return (
    <div>
      <PageHeader
        title={listing.petName}
        description={`${speciesLabels[listing.species]}${
          listing.breed ? ` · ${listing.breed}` : ''
        } · ${formatAgeMonths(listing.ageMonths)} · ${listing.city}`}
        action={
          <ButtonLink to="/adoptions" variant="secondary" className="rounded-pill">
            {t('detail.allListings')}
          </ButtonLink>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <SoftCard>
            <PhotoGallery
              photos={listing.photos}
              species={listing.species}
              alt={listing.petName}
            />
            {listing.isUrgent && (
              <div className="mt-4">
                <Pill tone="accent">{t('adoptions.urgent')}</Pill>
              </div>
            )}
          </SoftCard>

          {listing.description && (
            <SoftCard>
              <h2 className="text-base font-semibold tracking-tight text-fg">
                {t('detail.description')}
              </h2>
              <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-fg-muted">
                {listing.description}
              </p>
            </SoftCard>
          )}

          <SoftCard>
            <h2 className="text-base font-semibold tracking-tight text-fg">
              {t('detail.petDetails')}
            </h2>
            <InfoList className="mt-4">
              <InfoRow label={t('detail.species')} value={speciesLabels[listing.species]} />
              <InfoRow label={t('detail.breed')} value={listing.breed || t('common.none')} />
              <InfoRow label={t('detail.gender')} value={genderLabels[listing.gender]} />
              <InfoRow label={t('detail.age')} value={formatAgeMonths(listing.ageMonths)} />
              <InfoRow
                label={t('detail.size')}
                value={listing.size ? sizeLabels[listing.size] : t('common.none')}
              />
              <InfoRow label={t('detail.color')} value={listing.color || t('common.none')} />
              <InfoRow
                label={t('detail.sterilized')}
                value={listing.isSterilized ? t('common.yes') : t('common.no')}
              />
              <InfoRow
                label={t('adoptions.adoptionFee')}
                value={
                  listing.adoptionFee
                    ? formatMoney(listing.adoptionFee, listing.currency)
                    : t('adoptions.free')
                }
              />
            </InfoList>
          </SoftCard>
        </div>

        <div className="space-y-6">
          <SoftCard>
            <p className="text-2xs font-semibold uppercase tracking-wider text-fg-subtle">
              {t('detail.shelter')}
            </p>
            <h2 className="mt-1.5 flex flex-wrap items-center gap-2 text-base font-semibold tracking-tight text-fg">
              {shelter.organizationName}
              {shelter.isVerified && (
                <Pill tone="brand" icon={<BadgeCheck />}>
                  {t('shelters.verified')}
                </Pill>
              )}
            </h2>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-fg-muted">
              <MapPin aria-hidden className="size-3.5 text-fg-subtle" />
              {shelter.city}
            </p>

            <div className="mt-4 space-y-2">
              <a
                href={`tel:${shelter.phoneNumber}`}
                className="flex items-center justify-center gap-2 rounded-pill bg-brand px-4 py-2.5 text-sm font-semibold text-brand-fg shadow-e1 transition hover:bg-brand-hover"
              >
                <Phone aria-hidden className="size-4" />
                {shelter.phoneNumber}
              </a>

              {shelter.email && (
                <a
                  href={`mailto:${shelter.email}`}
                  className="flex min-w-0 items-center justify-center gap-1.5 text-sm text-brand hover:underline"
                >
                  <Mail aria-hidden className="size-3.5 shrink-0" />
                  <span className="truncate">{shelter.email}</span>
                </a>
              )}
              {shelter.website && (
                <a
                  href={shelter.website}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-w-0 items-center justify-center gap-1.5 text-sm text-brand hover:underline"
                >
                  <Globe aria-hidden className="size-3.5 shrink-0" />
                  <span className="truncate">{shelter.website}</span>
                </a>
              )}

              <Link
                to={`/shelters/${listing.shelterId}`}
                className="block text-center text-xs font-medium text-fg-muted hover:text-fg hover:underline"
              >
                {t('detail.shelterProfile')}
              </Link>
            </div>
          </SoftCard>

          <SoftCard>
            <h2 className="text-base font-semibold tracking-tight text-fg">
              {t('application.title')}
            </h2>

            {status !== 'authenticated' ? (
              <>
                <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">
                  {t('application.loginPrompt')}
                </p>
                <ButtonLink to="/login" className="mt-4 rounded-pill">
                  {t('site.auth.login')}
                </ButtonLink>
              </>
            ) : submitted && listing.status === 'Active' ? (
              <div className="mt-3 space-y-3">
                <Alert tone="success" title={t('application.sentTitle')}>
                  {t('application.sentHint')}
                </Alert>
                <ButtonLink
                  to="/adoptions/applications"
                  variant="secondary"
                  className="rounded-pill"
                  icon={<CheckCircle2 />}
                >
                  {t('site.nav.myApplications')}
                </ButtonLink>
              </div>
            ) : (
              <>
                <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">
                  {t('application.formPrompt')}
                </p>
                <form
                  className="mt-4 space-y-3.5"
                  onSubmit={(event) => {
                    event.preventDefault()
                    submit()
                  }}
                >
                  <Field
                    label={t('application.fullName')}
                    htmlFor="app-name"
                    required
                    error={fieldError ?? undefined}
                  >
                    <Input
                      id="app-name"
                      value={form.fullName}
                      aria-invalid={fieldError ? true : undefined}
                      onChange={(event) => update('fullName', event.target.value)}
                    />
                  </Field>
                  <Field label={t('common.email')} htmlFor="app-email" required>
                    <Input
                      id="app-email"
                      type="email"
                      value={form.email}
                      onChange={(event) => update('email', event.target.value)}
                    />
                  </Field>
                  <Field label={t('common.phone')} htmlFor="app-phone" required>
                    <Input
                      id="app-phone"
                      value={form.phone}
                      onChange={(event) => update('phone', event.target.value)}
                    />
                  </Field>
                  <Field
                    label={t('detail.address')}
                    htmlFor="app-address"
                    hint={t('common.optional')}
                  >
                    <Input
                      id="app-address"
                      value={form.address ?? ''}
                      onChange={(event) => update('address', event.target.value)}
                    />
                  </Field>
                  <Field
                    label={t('application.messageLabel')}
                    htmlFor="app-message"
                    hint={t('common.optional')}
                  >
                    <Textarea
                      id="app-message"
                      rows={4}
                      value={form.message ?? ''}
                      placeholder={t('application.messagePlaceholder')}
                      onChange={(event) => update('message', event.target.value)}
                    />
                  </Field>
                  <Button
                    type="submit"
                    fullWidth
                    className="rounded-pill"
                    loading={applyMutation.isPending}
                  >
                    {t('application.submit')}
                  </Button>
                </form>
              </>
            )}
          </SoftCard>
        </div>
      </div>
    </div>
  )
}
