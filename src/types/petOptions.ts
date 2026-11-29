import type { PetGender, PetSize, PetSpecies } from './api'

/**
 * Explicit option lists for the pet dropdowns. The `*Labels` records in
 * components/public are lazy i18n proxies and cannot be enumerated.
 */
export const PET_SPECIES: readonly PetSpecies[] = ['Dog', 'Cat', 'Other']
export const PET_GENDERS: readonly PetGender[] = ['Male', 'Female', 'Neutered', 'Spayed']
export const PET_SIZES: readonly PetSize[] = ['Small', 'Medium', 'Large']
