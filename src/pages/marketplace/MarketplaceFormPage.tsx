import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createMarketplaceListing,
  getMarketplaceListing,
  updateMarketplaceListing,
} from '../../api/marketplace'
import { getPetsByOwner } from '../../api/pets'
import { getErrorMessage } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import {
  Alert,
  Button,
  ButtonLink,
  Card,
  Field,
  Input,
  PageHeader,
  Select,
  Spinner,
  Textarea,
} from '../../components/ui'
import { genderLabels, sizeLabels, speciesLabels } from '../../components/public'
import { PET_GENDERS, PET_SIZES, PET_SPECIES } from '../../types/petOptions'
import type {
  CreateMarketplaceListingRequest,
  ListingType,
  PetGender,
  PetSize,
  PetSpecies,
} from '../../types/api'

const emptyForm: CreateMarketplaceListingRequest = {
  petId: null,
  petName: '',
  species: 'Dog',
  breed: '',
  gender: 'Male',
  birthDate: '',
  color: '',
  size: null,
  isSterilized: false,
  isVaccinated: false,
  microchipNumber: '',
  listingType: 'Sale',
  price: null,
  city: '',
  contactPhone: '',
  description: '',
}

export function MarketplaceFormPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const listingId = id ? Number(id) : null
  const isEdit = listingId !== null && !Number.isNaN(listingId)
  const { user } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [form, setForm] = useState<CreateMarketplaceListingRequest>(emptyForm)
  const [priceInput, setPriceInput] = useState('')
  const [message, setMessage] = useState<string | null>(null)

  const listingQuery = useQuery({
    queryKey: ['marketplace', 'listing', listingId],
    queryFn: () => getMarketplaceListing(listingId!),
    enabled: isEdit,
  })

  const petsQuery = useQuery({
    queryKey: ['pets', user?.id, 'marketplace-form'],
    queryFn: () => getPetsByOwner(user!.id, 1, 100),
    enabled: Boolean(user),
  })

  useEffect(() => {
    if (!listingQuery.data) return
    const listing = listingQuery.data
    setForm({
      petId: listing.petId,
      petName: listing.petName,
      species: listing.species,
      breed: listing.breed ?? '',
      gender: listing.gender,
      birthDate: listing.birthDate.slice(0, 10),
      color: listing.color ?? '',
      size: listing.size,
      isSterilized: listing.isSterilized,
      isVaccinated: listing.isVaccinated,
      microchipNumber: listing.microchipNumber ?? '',
      listingType: listing.listingType,
      price: listing.price,
      city: listing.city,
      contactPhone: listing.contactPhone,
      description: listing.description ?? '',
    })
    setPriceInput(listing.price?.toString() ?? '')
  }, [listingQuery.data])

  const mutation = useMutation({
    mutationFn: (payload: CreateMarketplaceListingRequest) =>
      isEdit ? updateMarketplaceListing(listingId!, payload) : createMarketplaceListing(payload),
    onSuccess: async (listing) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['marketplace'] }),
        queryClient.invalidateQueries({ queryKey: ['pets'] }),
      ])
      navigate(`/marketplace/${listing.id}`)
    },
    onError: (error) => setMessage(getErrorMessage(error)),
  })

  function update<K extends keyof CreateMarketplaceListingRequest>(
    key: K,
    value: CreateMarketplaceListingRequest[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function selectPet(petIdValue: string) {
    if (!petIdValue) {
      update('petId', null)
      return
    }
    const pet = petsQuery.data?.items.find((item) => item.id === Number(petIdValue))
    if (!pet) return
    setForm((current) => ({
      ...current,
      petId: pet.id,
      petName: pet.name,
      species: pet.species,
      breed: pet.breed ?? '',
      gender: pet.gender,
      birthDate: pet.birthDate ? pet.birthDate.slice(0, 10) : '',
      color: pet.color ?? '',
      size: pet.size,
      isSterilized: pet.isSterilized,
      microchipNumber: pet.microchipNumber,
    }))
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    setMessage(null)
    if (!form.petName.trim()) return setMessage(t('account.listingForm.petNameRequired'))
    if (!form.birthDate) return setMessage(t('validation.birthRequired'))
    if (!form.city.trim()) return setMessage(t('account.listingForm.cityRequired'))
    if (!form.contactPhone.trim()) return setMessage(t('account.listingForm.contactPhoneRequired'))
    if (form.listingType === 'Sale' && (!priceInput.trim() || Number(priceInput) <= 0)) {
      return setMessage(t('account.listingForm.priceRequired'))
    }

    mutation.mutate({
      ...form,
      petName: form.petName.trim(),
      breed: form.breed?.trim() || null,
      color: form.color?.trim() || null,
      microchipNumber: form.microchipNumber?.trim() || null,
      city: form.city.trim(),
      contactPhone: form.contactPhone.trim(),
      description: form.description?.trim() || null,
      price: form.listingType === 'Sale' ? Number(priceInput) : null,
    })
  }

  if (isEdit && listingQuery.isLoading) return <Spinner label={t('account.listingForm.loading')} />
  if (isEdit && listingQuery.isError) {
    return <Alert title={t('account.listingForm.loadError')}>{getErrorMessage(listingQuery.error)}</Alert>
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title={isEdit ? t('account.listingForm.editTitle') : t('account.listingForm.newTitle')}
        description={t('account.listingForm.subtitle')}
        action={
          <ButtonLink
            to={isEdit ? `/marketplace/${listingId}` : '/marketplace'}
            variant="secondary"
            className="rounded-pill"
          >
            {t('common.back')}
          </ButtonLink>
        }
      />

      {message && (
        <div className="mb-4">
          <Alert>{message}</Alert>
        </div>
      )}

      <Card>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
          <div className="sm:col-span-2">
            <Field
              label={t('account.listingForm.registeredPet')}
              htmlFor="listing-pet"
              hint={t('account.listingForm.registeredPetHint')}
            >
              <Select
                id="listing-pet"
                value={form.petId ?? ''}
                onChange={(event) => selectPet(event.target.value)}
              >
                <option value="">{t('account.listingForm.standalone')}</option>
                {petsQuery.data?.items.map((pet) => (
                  <option key={pet.id} value={pet.id}>
                    {pet.name} · {pet.microchipNumber}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <Field label={t('account.listingForm.petName')} htmlFor="listing-name">
            <Input
              id="listing-name"
              value={form.petName}
              onChange={(event) => update('petName', event.target.value)}
            />
          </Field>
          <Field label={t('account.listingForm.species')} htmlFor="listing-species">
            <Select
              id="listing-species"
              value={form.species}
              onChange={(event) => update('species', event.target.value as PetSpecies)}
            >
              {PET_SPECIES.map((value) => (
                <option key={value} value={value}>
                  {speciesLabels[value]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t('detail.breed')} htmlFor="listing-breed">
            <Input
              id="listing-breed"
              value={form.breed ?? ''}
              onChange={(event) => update('breed', event.target.value)}
            />
          </Field>
          <Field label={t('account.listingForm.gender')} htmlFor="listing-gender">
            <Select
              id="listing-gender"
              value={form.gender}
              onChange={(event) => update('gender', event.target.value as PetGender)}
            >
              {PET_GENDERS.map((value) => (
                <option key={value} value={value}>
                  {genderLabels[value]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t('account.listingForm.birthDate')} htmlFor="listing-birth" hint={t('account.listingForm.birthDateHint')}>
            <Input
              id="listing-birth"
              type="date"
              value={form.birthDate}
              onChange={(event) => update('birthDate', event.target.value)}
            />
          </Field>
          <Field label={t('detail.color')} htmlFor="listing-color">
            <Input
              id="listing-color"
              value={form.color ?? ''}
              onChange={(event) => update('color', event.target.value)}
            />
          </Field>
          <Field label={t('detail.size')} htmlFor="listing-size">
            <Select
              id="listing-size"
              value={form.size ?? ''}
              onChange={(event) => update('size', (event.target.value || null) as PetSize | null)}
            >
              <option value="">{t('account.listingForm.sizeNotSet')}</option>
              {PET_SIZES.map((value) => (
                <option key={value} value={value}>
                  {sizeLabels[value]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t('account.listingForm.microchip')} htmlFor="listing-microchip">
            <Input
              id="listing-microchip"
              inputMode="numeric"
              value={form.microchipNumber ?? ''}
              onChange={(event) => update('microchipNumber', event.target.value)}
            />
          </Field>
          <div className="flex flex-col justify-end gap-2 text-sm text-fg-muted">
            <label className="flex items-center gap-2 font-medium">
              <input
                type="checkbox"
                className="size-4 rounded border-line-strong text-brand"
                checked={form.isSterilized}
                onChange={(event) => update('isSterilized', event.target.checked)}
              />
              {t('account.listingForm.sterilized')}
            </label>
            <label className="flex items-center gap-2 font-medium">
              <input
                type="checkbox"
                className="size-4 rounded border-line-strong text-brand"
                checked={form.isVaccinated}
                onChange={(event) => update('isVaccinated', event.target.checked)}
              />
              {t('account.listingForm.vaccinated')}
            </label>
          </div>

          <Field label={t('account.listingForm.listingType')} htmlFor="listing-type">
            <Select
              id="listing-type"
              value={form.listingType}
              onChange={(event) => update('listingType', event.target.value as ListingType)}
            >
              <option value="Sale">{t('marketplace.forSale')}</option>
              <option value="Giveaway">{t('marketplace.giveaway')}</option>
            </Select>
          </Field>
          {form.listingType === 'Sale' && (
            <Field label={t('account.listingForm.price')} htmlFor="listing-price">
              <Input
                id="listing-price"
                inputMode="decimal"
                value={priceInput}
                onChange={(event) => setPriceInput(event.target.value)}
              />
            </Field>
          )}
          <Field label={t('account.listingForm.city')} htmlFor="listing-city">
            <Input
              id="listing-city"
              value={form.city}
              onChange={(event) => update('city', event.target.value)}
            />
          </Field>
          <Field label={t('account.listingForm.contactPhone')} htmlFor="listing-phone">
            <Input
              id="listing-phone"
              value={form.contactPhone}
              onChange={(event) => update('contactPhone', event.target.value)}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label={t('detail.description')} htmlFor="listing-description">
              <Textarea
                id="listing-description"
                rows={4}
                value={form.description ?? ''}
                onChange={(event) => update('description', event.target.value)}
              />
            </Field>
          </div>

          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" loading={mutation.isPending}>
              {isEdit ? t('account.listingForm.saveChanges') : t('account.listingForm.publish')}
            </Button>
            <ButtonLink
              to={isEdit ? `/marketplace/${listingId}` : '/marketplace'}
              variant="secondary"
              className="rounded-pill"
            >
              {t('common.cancel')}
            </ButtonLink>
          </div>
        </form>
      </Card>
    </div>
  )
}
