import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { createPet, getPet, updatePet } from '../../api/pets'
import { getErrorMessage } from '../../api/client'
import { getAirsAnimalByMicrochip } from '../../api/airs'
import {
  Alert,
  Button,
  Card,
  Field,
  Input,
  PageHeader,
  Select,
  Spinner,
  Textarea,
} from '../../components/ui'
import {
  genderLabels,
  sizeLabels,
  speciesLabels,
} from '../../components/public'
import { PET_GENDERS, PET_SIZES, PET_SPECIES } from '../../types/petOptions'
import type {
  AirsAnimal,
  CreatePetRequest,
  PetGender,
  PetSize,
  PetSpecies,
} from '../../types/api'

const emptyForm: CreatePetRequest = {
  name: '',
  species: 'Dog',
  breed: '',
  microchipNumber: '',
  birthDate: '',
  gender: 'Male',
  color: '',
  distinguishingMarks: '',
  size: null,
  isSterilized: false,
  sterilizedAt: '',
  isLost: false,
}

export function PetFormPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const petId = id ? Number(id) : null
  const isEdit = petId !== null && !Number.isNaN(petId)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [form, setForm] = useState<CreatePetRequest>(emptyForm)
  const [message, setMessage] = useState<string | null>(null)
  const [airsNotice, setAirsNotice] = useState<string | null>(null)

  const airsMutation = useMutation({
    mutationFn: (microchip: string) => getAirsAnimalByMicrochip(microchip),
    onSuccess: ({ animal }) => {
      setForm((current) => applyAirsAnimal(current, animal))
      setAirsNotice(t('pets.form.airsFilled'))
    },
    onError: (error) => setMessage(getErrorMessage(error)),
  })

  function lookupAirs() {
    setMessage(null)
    setAirsNotice(null)
    const microchip = form.microchipNumber.trim()
    if (!microchip) {
      setMessage(t('pets.form.airsMicrochipRequired'))
      return
    }
    airsMutation.mutate(microchip)
  }

  const petQuery = useQuery({
    queryKey: ['pet', petId],
    queryFn: () => getPet(petId!),
    enabled: isEdit,
  })

  useEffect(() => {
    if (!petQuery.data) return
    const pet = petQuery.data
    setForm({
      name: pet.name,
      species: pet.species,
      breed: pet.breed ?? '',
      microchipNumber: pet.microchipNumber,
      birthDate: pet.birthDate ? pet.birthDate.slice(0, 10) : '',
      gender: pet.gender,
      color: pet.color ?? '',
      distinguishingMarks: pet.distinguishingMarks ?? '',
      size: pet.size,
      isSterilized: pet.isSterilized,
      sterilizedAt: pet.sterilizedAt ? pet.sterilizedAt.slice(0, 10) : '',
      isLost: pet.isLost,
    })
  }, [petQuery.data])

  const mutation = useMutation({
    mutationFn: (payload: CreatePetRequest) =>
      isEdit ? updatePet(petId!, payload) : createPet(payload),
    onSuccess: async (pet) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['pets'] }),
        queryClient.invalidateQueries({ queryKey: ['pet', pet.id] }),
      ])
      navigate(`/pets/${pet.id}`)
    },
    onError: (error) => setMessage(getErrorMessage(error)),
  })

  function update<K extends keyof CreatePetRequest>(key: K, value: CreatePetRequest[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    setMessage(null)
    if (!form.name.trim()) {
      setMessage(t('pets.form.nameRequired'))
      return
    }

    mutation.mutate({
      ...form,
      name: form.name.trim(),
      microchipNumber: form.microchipNumber.trim(),
      breed: form.breed?.trim() || null,
      color: form.color?.trim() || null,
      distinguishingMarks: form.distinguishingMarks?.trim() || null,
      birthDate: form.birthDate || null,
      sterilizedAt: form.isSterilized ? form.sterilizedAt || null : null,
      size: form.size || null,
    })
  }

  if (isEdit && petQuery.isLoading) return <Spinner label={t('pets.loadingPet')} />

  if (isEdit && petQuery.isError) {
    return (
      <Alert title={t('pets.loadError')}>
        <p>{getErrorMessage(petQuery.error)}</p>
        <Link to="/pets" className="mt-3 inline-flex text-sm font-semibold text-brand">
          {t('pets.myPetsLink')}
        </Link>
      </Alert>
    )
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title={isEdit ? t('pets.form.editTitle') : t('pets.form.createTitle')}
        description={t('pets.form.description')}
        action={
          <Link
            to={isEdit ? `/pets/${petId}` : '/pets'}
            className="inline-flex h-10.5 items-center rounded-control border border-line-strong bg-surface px-4.5 text-sm font-semibold text-fg hover:bg-surface-2"
          >
            {t('common.back')}
          </Link>
        }
      />

      {message && (
        <div className="mb-4">
          <Alert>{message}</Alert>
        </div>
      )}
      {airsNotice && !message && (
        <div className="mb-4">
          <Alert tone="success">{airsNotice}</Alert>
        </div>
      )}

      <Card>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
          <Field label={t('pets.form.name')} htmlFor="pet-name">
            <Input
              id="pet-name"
              value={form.name}
              onChange={(event) => update('name', event.target.value)}
              required
            />
          </Field>
          <Field
            label={t('pets.form.microchip')}
            htmlFor="pet-microchip"
            hint={t('pets.form.airsLookupHint')}
          >
            <div className="flex gap-2">
              <Input
                id="pet-microchip"
                value={form.microchipNumber}
                onChange={(event) => update('microchipNumber', event.target.value)}
              />
              <Button
                type="button"
                variant="secondary"
                className="shrink-0"
                loading={airsMutation.isPending}
                onClick={lookupAirs}
              >
                {t('pets.form.airsLookup')}
              </Button>
            </div>
          </Field>
          <Field label={t('pets.form.species')} htmlFor="pet-species">
            <Select
              id="pet-species"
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
          <Field label={t('pets.form.breed')} htmlFor="pet-breed">
            <Input
              id="pet-breed"
              value={form.breed ?? ''}
              onChange={(event) => update('breed', event.target.value)}
            />
          </Field>
          <Field label={t('pets.form.gender')} htmlFor="pet-gender">
            <Select
              id="pet-gender"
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
          <Field label={t('pets.form.birthDate')} htmlFor="pet-birth">
            <Input
              id="pet-birth"
              type="date"
              value={form.birthDate ?? ''}
              onChange={(event) => update('birthDate', event.target.value)}
            />
          </Field>
          <Field label={t('pets.form.color')} htmlFor="pet-color">
            <Input
              id="pet-color"
              value={form.color ?? ''}
              onChange={(event) => update('color', event.target.value)}
            />
          </Field>
          <Field label={t('pets.form.size')} htmlFor="pet-size">
            <Select
              id="pet-size"
              value={form.size ?? ''}
              onChange={(event) =>
                update('size', (event.target.value || null) as PetSize | null)
              }
            >
              <option value="">{t('pets.form.sizeNotSpecified')}</option>
              {PET_SIZES.map((value) => (
                <option key={value} value={value}>
                  {sizeLabels[value]}
                </option>
              ))}
            </Select>
          </Field>
          <div className="sm:col-span-2">
            <Field
              label={t('pets.form.marks')}
              htmlFor="pet-marks"
              hint={t('pets.form.marksHint')}
            >
              <Textarea
                id="pet-marks"
                rows={3}
                value={form.distinguishingMarks ?? ''}
                onChange={(event) => update('distinguishingMarks', event.target.value)}
              />
            </Field>
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-fg-muted">
            <input
              type="checkbox"
              className="size-4 rounded border-line-strong text-brand"
              checked={form.isSterilized}
              onChange={(event) => update('isSterilized', event.target.checked)}
            />
            {t('pets.form.sterilized')}
          </label>
          {form.isSterilized && (
            <Field label={t('pets.form.sterilizedAt')} htmlFor="pet-sterilized">
              <Input
                id="pet-sterilized"
                type="date"
                value={form.sterilizedAt ?? ''}
                onChange={(event) => update('sterilizedAt', event.target.value)}
              />
            </Field>
          )}
          <label className="flex items-center gap-2 text-sm font-medium text-fg-muted sm:col-span-2">
            <input
              type="checkbox"
              className="size-4 rounded border-line-strong text-brand"
              checked={Boolean(form.isLost)}
              onChange={(event) => update('isLost', event.target.checked)}
            />
            {t('pets.form.isLost')}
          </label>

          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" loading={mutation.isPending}>
              {isEdit ? t('pets.form.saveChanges') : t('pets.form.addPet')}
            </Button>
            <Link
              to={isEdit ? `/pets/${petId}` : '/pets'}
              className="inline-flex items-center rounded-xl border border-line-strong bg-surface px-4 py-2.5 text-sm font-semibold text-fg hover:bg-surface-2"
            >
              {t('common.cancel')}
            </Link>
          </div>
        </form>
      </Card>
    </div>
  )
}

/** Merges AIRS registry data into the form, keeping user input where AIRS has nothing. */
function applyAirsAnimal(current: CreatePetRequest, animal: AirsAnimal): CreatePetRequest {
  const species = PET_SPECIES.find((value) => value.toLowerCase() === animal.species?.toLowerCase())
  const gender = PET_GENDERS.find((value) => value.toLowerCase() === animal.gender?.toLowerCase())
  return {
    ...current,
    name: animal.name || current.name,
    microchipNumber: animal.microchipNumber || current.microchipNumber,
    species: species ?? (animal.species ? 'Other' : current.species),
    gender: gender ?? current.gender,
    breed: animal.breed || current.breed,
    color: animal.color || current.color,
    distinguishingMarks: animal.distinguishingMarks || current.distinguishingMarks,
    birthDate: animal.birthDate ? animal.birthDate.slice(0, 10) : current.birthDate,
    isSterilized:
      gender === 'Neutered' || gender === 'Spayed' ? true : current.isSterilized,
  }
}
