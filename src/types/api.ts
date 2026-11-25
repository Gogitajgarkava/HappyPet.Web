export type UserRole = 'User' | 'PetOwner' | 'Veterinarian' | 'Shelter' | 'Admin'

export type PetSpecies = 'Dog' | 'Cat' | 'Other'
export type PetGender = 'Male' | 'Female' | 'Neutered' | 'Spayed'
export type PetSize = 'Small' | 'Medium' | 'Large'

export interface LoginResponse {
  accessToken: string
  expiresIn: number
  email: string
  firstName: string
  lastName: string
  role: UserRole
  isEmailVerified: boolean
}

export interface UserResponse {
  id: number
  personalId: string
  firstName: string
  lastName: string
  birthDate: string
  email: string
  phoneNumber: string
  role: UserRole
  isEmailVerified: boolean
  emailVerifiedAt: string | null
  address: string | null
  profileImageUrl: string | null
  createdAt: string
}

export interface PetPhotoResponse {
  id: number
  petId: number
  url: string
  isPrimary: boolean
  createdAt: string
}

export interface PetResponse {
  id: number
  ownerId: number
  name: string
  species: PetSpecies
  breed: string | null
  microchipNumber: string
  birthDate: string | null
  gender: PetGender
  color: string | null
  distinguishingMarks: string | null
  size: PetSize | null
  isSterilized: boolean
  sterilizedAt: string | null
  isLost: boolean
  lostAt: string | null
  foundAt: string | null
  isDeceased: boolean
  deceasedAt: string | null
  deathCause: string | null
  lastSeenAt: string | null
  lastSeenLatitude: number | null
  lastSeenLongitude: number | null
  lastSeenAddress: string | null
  contactPhone: string | null
  publicProfileToken: string | null
  isPublicProfileEnabled: boolean
  createdAt: string
  photos: PetPhotoResponse[]
}

export interface PagedResult<T> {
  items: T[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export interface ApiErrorResponse {
  code: string
  message: string
  traceId: string
  errors?: Record<string, string[]>
}

export interface CreateUserRequest {
  personalId: string
  firstName: string
  lastName: string
  birthDate: string
  email: string
  password: string
  phoneNumber: string
  address?: string | null
}

export interface UpdateUserRequest {
  firstName: string
  lastName: string
  phoneNumber: string
  address?: string | null
}
