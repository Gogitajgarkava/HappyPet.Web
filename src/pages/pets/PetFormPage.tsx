import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createPet, getPet, updatePet } from '../../api/pets'
import { getErrorMessage } from '../../api/client'
import { Alert, Button, Card, Field, PageHeader, Spinner, inputClass } from '../../components/ui'
import {
  genderLabels,
  sizeLabels,
  speciesLabels,
} from '../../components/public'
import type {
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
  const { id } = useParams()
  const petId = id ? Number(id) : null
  const isEdit = petId !== null && !Number.isNaN(petId)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [form, setForm] = useState<CreatePetRequest>(emptyForm)
  const [message, setMessage] = useState<string | null>(null)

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
      setMessage('სახელი სავალდებულოა.')
      return
    }
    if (!form.microchipNumber.trim()) {
      setMessage('მიკროჩიპის ნომერი სავალდებულოა.')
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

  if (isEdit && petQuery.isLoading) return <Spinner label="ცხოველი იტვირთება…" />

  if (isEdit && petQuery.isError) {
    return (
      <Alert title="ცხოველი ვერ ჩაიტვირთა">
        <p>{getErrorMessage(petQuery.error)}</p>
        <Link to="/pets" className="mt-3 inline-flex text-sm font-semibold text-brand-700">
          ჩემი ცხოველების სია
        </Link>
      </Alert>
    )
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title={isEdit ? 'ცხოველის რედაქტირება' : 'ახალი ცხოველის დამატება'}
        description="მიუთითე ცხოველის ძირითადი მონაცემები. ფოტოები და საჯარო პროფილი შენახვის შემდეგ დაემატება."
        action={
          <Link
            to={isEdit ? `/pets/${petId}` : '/pets'}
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
          <Field label="სახელი *" htmlFor="pet-name">
            <input
              id="pet-name"
              className={inputClass}
              value={form.name}
              onChange={(event) => update('name', event.target.value)}
              required
            />
          </Field>
          <Field label="მიკროჩიპის ნომერი *" htmlFor="pet-microchip">
            <input
              id="pet-microchip"
              className={inputClass}
              value={form.microchipNumber}
              onChange={(event) => update('microchipNumber', event.target.value)}
              required
            />
          </Field>
          <Field label="სახეობა *" htmlFor="pet-species">
            <select
              id="pet-species"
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
          <Field label="ჯიში" htmlFor="pet-breed">
            <input
              id="pet-breed"
              className={inputClass}
              value={form.breed ?? ''}
              onChange={(event) => update('breed', event.target.value)}
            />
          </Field>
          <Field label="სქესი *" htmlFor="pet-gender">
            <select
              id="pet-gender"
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
          <Field label="დაბადების თარიღი" htmlFor="pet-birth">
            <input
              id="pet-birth"
              type="date"
              className={inputClass}
              value={form.birthDate ?? ''}
              onChange={(event) => update('birthDate', event.target.value)}
            />
          </Field>
          <Field label="ფერი" htmlFor="pet-color">
            <input
              id="pet-color"
              className={inputClass}
              value={form.color ?? ''}
              onChange={(event) => update('color', event.target.value)}
            />
          </Field>
          <Field label="ზომა" htmlFor="pet-size">
            <select
              id="pet-size"
              className={inputClass}
              value={form.size ?? ''}
              onChange={(event) =>
                update('size', (event.target.value || null) as PetSize | null)
              }
            >
              <option value="">არ არის მითითებული</option>
              {(Object.keys(sizeLabels) as PetSize[]).map((value) => (
                <option key={value} value={value}>
                  {sizeLabels[value]}
                </option>
              ))}
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field
              label="განმასხვავებელი ნიშნები"
              htmlFor="pet-marks"
              hint="მაგ. თეთრი ლაქა მარჯვენა ყურზე."
            >
              <textarea
                id="pet-marks"
                className={`${inputClass} min-h-20`}
                value={form.distinguishingMarks ?? ''}
                onChange={(event) => update('distinguishingMarks', event.target.value)}
              />
            </Field>
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-stone-700">
            <input
              type="checkbox"
              className="size-4 rounded border-stone-300 text-brand-600"
              checked={form.isSterilized}
              onChange={(event) => update('isSterilized', event.target.checked)}
            />
            სტერილიზებული / კასტრირებული
          </label>
          {form.isSterilized && (
            <Field label="სტერილიზაციის თარიღი" htmlFor="pet-sterilized">
              <input
                id="pet-sterilized"
                type="date"
                className={inputClass}
                value={form.sterilizedAt ?? ''}
                onChange={(event) => update('sterilizedAt', event.target.value)}
              />
            </Field>
          )}
          <label className="flex items-center gap-2 text-sm font-medium text-stone-700 sm:col-span-2">
            <input
              type="checkbox"
              className="size-4 rounded border-stone-300 text-brand-600"
              checked={Boolean(form.isLost)}
              onChange={(event) => update('isLost', event.target.checked)}
            />
            ცხოველი დაკარგულია
          </label>

          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" loading={mutation.isPending}>
              {isEdit ? 'ცვლილებების შენახვა' : 'ცხოველის დამატება'}
            </Button>
            <Link
              to={isEdit ? `/pets/${petId}` : '/pets'}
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
