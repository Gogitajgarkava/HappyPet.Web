import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createMarketplaceListing,
  getMarketplaceListing,
  updateMarketplaceListing,
} from '../../api/marketplace'
import { getPetsByOwner } from '../../api/pets'
import { getErrorMessage } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { Alert, Button, Card, Field, PageHeader, Spinner, inputClass } from '../../components/ui'
import { genderLabels, sizeLabels, speciesLabels } from '../../components/public'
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
    if (!form.petName.trim()) return setMessage('ცხოველის სახელი სავალდებულოა.')
    if (!form.birthDate) return setMessage('დაბადების თარიღი სავალდებულოა.')
    if (!form.city.trim()) return setMessage('ქალაქი სავალდებულოა.')
    if (!form.contactPhone.trim()) return setMessage('საკონტაქტო ტელეფონი სავალდებულოა.')
    if (form.listingType === 'Sale' && (!priceInput.trim() || Number(priceInput) <= 0)) {
      return setMessage('გასაყიდი განცხადებისთვის დადებითი ფასი სავალდებულოა.')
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

  if (isEdit && listingQuery.isLoading) return <Spinner label="განცხადება იტვირთება…" />
  if (isEdit && listingQuery.isError) {
    return <Alert title="განცხადება ვერ ჩაიტვირთა">{getErrorMessage(listingQuery.error)}</Alert>
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title={isEdit ? 'განცხადების რედაქტირება' : 'ახალი განცხადება ბაზარზე'}
        description="შეგიძლია დააკავშირო რეგისტრირებული ცხოველი — მონაცემები ავტომატურად შეივსება."
        action={
          <Link
            to={isEdit ? `/marketplace/${listingId}` : '/marketplace'}
            className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 shadow-sm hover:bg-stone-50"
          >
            უკან
          </Link>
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
              label="რეგისტრირებული ცხოველი (არასავალდებულო)"
              htmlFor="listing-pet"
              hint="დაკავშირებული ცხოველის მონაცემები გადაეცემა მყიდველს გარიგების დასრულებისას."
            >
              <select
                id="listing-pet"
                className={inputClass}
                value={form.petId ?? ''}
                onChange={(event) => selectPet(event.target.value)}
              >
                <option value="">დამოუკიდებელი განცხადება</option>
                {petsQuery.data?.items.map((pet) => (
                  <option key={pet.id} value={pet.id}>
                    {pet.name} · {pet.microchipNumber}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="ცხოველის სახელი *" htmlFor="listing-name">
            <input
              id="listing-name"
              className={inputClass}
              value={form.petName}
              onChange={(event) => update('petName', event.target.value)}
            />
          </Field>
          <Field label="სახეობა *" htmlFor="listing-species">
            <select
              id="listing-species"
              className={inputClass}
              value={form.species}
              onChange={(event) => update('species', event.target.value as PetSpecies)}
            >
              {(Object.keys(speciesLabels) as PetSpecies[]).map((value) => (
                <option key={value} value={value}>
                  {speciesLabels[value]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="ჯიში" htmlFor="listing-breed">
            <input
              id="listing-breed"
              className={inputClass}
              value={form.breed ?? ''}
              onChange={(event) => update('breed', event.target.value)}
            />
          </Field>
          <Field label="სქესი *" htmlFor="listing-gender">
            <select
              id="listing-gender"
              className={inputClass}
              value={form.gender}
              onChange={(event) => update('gender', event.target.value as PetGender)}
            >
              {(Object.keys(genderLabels) as PetGender[]).map((value) => (
                <option key={value} value={value}>
                  {genderLabels[value]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="დაბადების თარიღი *" htmlFor="listing-birth" hint="მინიმუმ 8 კვირის">
            <input
              id="listing-birth"
              type="date"
              className={inputClass}
              value={form.birthDate}
              onChange={(event) => update('birthDate', event.target.value)}
            />
          </Field>
          <Field label="ფერი" htmlFor="listing-color">
            <input
              id="listing-color"
              className={inputClass}
              value={form.color ?? ''}
              onChange={(event) => update('color', event.target.value)}
            />
          </Field>
          <Field label="ზომა" htmlFor="listing-size">
            <select
              id="listing-size"
              className={inputClass}
              value={form.size ?? ''}
              onChange={(event) => update('size', (event.target.value || null) as PetSize | null)}
            >
              <option value="">არ არის მითითებული</option>
              {(Object.keys(sizeLabels) as PetSize[]).map((value) => (
                <option key={value} value={value}>
                  {sizeLabels[value]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="მიკროჩიპი (15 ციფრი)" htmlFor="listing-microchip">
            <input
              id="listing-microchip"
              className={inputClass}
              inputMode="numeric"
              value={form.microchipNumber ?? ''}
              onChange={(event) => update('microchipNumber', event.target.value)}
            />
          </Field>
          <div className="flex flex-col justify-end gap-2 text-sm text-stone-700">
            <label className="flex items-center gap-2 font-medium">
              <input
                type="checkbox"
                className="size-4 rounded border-stone-300 text-brand-600"
                checked={form.isSterilized}
                onChange={(event) => update('isSterilized', event.target.checked)}
              />
              სტერილიზებული
            </label>
            <label className="flex items-center gap-2 font-medium">
              <input
                type="checkbox"
                className="size-4 rounded border-stone-300 text-brand-600"
                checked={form.isVaccinated}
                onChange={(event) => update('isVaccinated', event.target.checked)}
              />
              ვაქცინირებული
            </label>
          </div>

          <Field label="განცხადების ტიპი *" htmlFor="listing-type">
            <select
              id="listing-type"
              className={inputClass}
              value={form.listingType}
              onChange={(event) => update('listingType', event.target.value as ListingType)}
            >
              <option value="Sale">იყიდება</option>
              <option value="Giveaway">უსასყიდლოდ</option>
            </select>
          </Field>
          {form.listingType === 'Sale' && (
            <Field label="ფასი (GEL) *" htmlFor="listing-price">
              <input
                id="listing-price"
                className={inputClass}
                inputMode="decimal"
                value={priceInput}
                onChange={(event) => setPriceInput(event.target.value)}
              />
            </Field>
          )}
          <Field label="ქალაქი *" htmlFor="listing-city">
            <input
              id="listing-city"
              className={inputClass}
              value={form.city}
              onChange={(event) => update('city', event.target.value)}
            />
          </Field>
          <Field label="საკონტაქტო ტელეფონი *" htmlFor="listing-phone">
            <input
              id="listing-phone"
              className={inputClass}
              value={form.contactPhone}
              onChange={(event) => update('contactPhone', event.target.value)}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="აღწერა" htmlFor="listing-description">
              <textarea
                id="listing-description"
                className={`${inputClass} min-h-28`}
                value={form.description ?? ''}
                onChange={(event) => update('description', event.target.value)}
              />
            </Field>
          </div>

          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" loading={mutation.isPending}>
              {isEdit ? 'ცვლილებების შენახვა' : 'განცხადების გამოქვეყნება'}
            </Button>
            <Link
              to={isEdit ? `/marketplace/${listingId}` : '/marketplace'}
              className="inline-flex items-center rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 hover:bg-stone-50"
            >
              გაუქმება
            </Link>
          </div>
        </form>
      </Card>
    </div>
  )
}
