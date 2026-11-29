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
  isActive: boolean
  deactivatedAt: string | null
  deactivationReason: string | null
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

export interface CreatePetRequest {
  name: string
  species: PetSpecies
  breed?: string | null
  microchipNumber: string
  birthDate?: string | null
  gender: PetGender
  color?: string | null
  distinguishingMarks?: string | null
  size?: PetSize | null
  isSterilized: boolean
  sterilizedAt?: string | null
  isLost?: boolean
}

export type UpdatePetRequest = CreatePetRequest

export interface ReportLostPetRequest {
  lastSeenAt: string
  latitude: number
  longitude: number
  lastSeenAddress?: string | null
  contactPhone?: string | null
}

export interface PublicProfileResponse {
  petId: number
  isEnabled: boolean
  token: string | null
  publicProfilePath: string | null
  publicProfileUrl: string | null
}

export interface PublicPetPhotoResponse {
  url: string
  isPrimary: boolean
}

export interface PublicVaccinationSummary {
  isVaccinated: boolean
  count: number
  lastVaccinatedAt: string | null
  nextDueAt: string | null
  isOverdue: boolean
}

export interface PublicPetProfileResponse {
  name: string
  species: PetSpecies
  breed: string | null
  gender: PetGender
  birthDate: string | null
  color: string | null
  distinguishingMarks: string | null
  size: PetSize | null
  isSterilized: boolean
  isLost: boolean
  lostAt: string | null
  lastSeenAt: string | null
  lastSeenAddress: string | null
  contactPhone: string | null
  isDeceased: boolean
  deceasedAt: string | null
  photos: PublicPetPhotoResponse[]
  vaccinations: PublicVaccinationSummary
}

export interface LostPetResponse {
  id: number
  name: string
  species: PetSpecies
  breed: string | null
  gender: PetGender
  color: string | null
  distinguishingMarks: string | null
  lostAt: string | null
  lastSeenAt: string | null
  lastSeenLatitude: number | null
  lastSeenLongitude: number | null
  lastSeenAddress: string | null
  contactPhone: string | null
  distanceKm: number | null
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

/* ------------------------------------------------------------------ */
/* Marketplace                                                         */
/* ------------------------------------------------------------------ */

export type ListingType = 'Sale' | 'Giveaway'
export type ListingStatus = 'Active' | 'Completed' | 'Expired' | 'Blocked' | 'Withdrawn'

export interface MarketplaceListingPhotoResponse {
  id: number
  listingId: number
  url: string
  isPrimary: boolean
  createdAt: string
}

export interface MarketplaceListingResponse {
  id: number
  sellerId: number
  petId: number | null
  petName: string
  species: PetSpecies
  breed: string | null
  gender: PetGender
  birthDate: string
  ageWeeks: number
  color: string | null
  size: PetSize | null
  isSterilized: boolean
  isVaccinated: boolean
  microchipNumber: string | null
  listingType: ListingType
  price: number | null
  currency: string
  city: string
  contactPhone: string
  description: string | null
  status: ListingStatus
  expiresAt: string
  completedAt: string | null
  blockedAt: string | null
  blockReason: string | null
  withdrawnAt: string | null
  createdAt: string
  photos: MarketplaceListingPhotoResponse[]
}

/* ------------------------------------------------------------------ */
/* Ownership transfers                                                 */
/* ------------------------------------------------------------------ */

export type OwnershipTransferType = 'Sale' | 'Gift'
export type OwnershipTransferStatus = 'PendingAirsSync' | 'Synced' | 'Rejected'

export interface OperatorTransferResponse {
  id: number
  listingId: number
  petId: number | null
  microchipNumber: string | null
  petName: string
  species: PetSpecies
  listingType: ListingType
  price: number | null
  currency: string
  listingCompletedAt: string | null
  sellerId: number
  sellerFullName: string
  buyerUserId: number | null
  buyerFullName: string
  buyerPersonalId: string
  buyerPhone: string | null
  buyerAddress: string | null
  transferType: OwnershipTransferType
  status: OwnershipTransferStatus
  transferredAt: string
  airsSyncedAt: string | null
  airsReference: string | null
  processedByUserId: number | null
  processedAt: string | null
  rejectionReason: string | null
  operatorNotes: string | null
  notes: string | null
  createdAt: string
}

export interface OperatorDashboardResponse {
  pendingTransfers: number
  syncedTransfers: number
  rejectedTransfers: number
  totalTransfers: number
}

export interface MarkOwnershipTransferSyncedRequest {
  airsReference: string
  syncedAt?: string | null
  buyerUserId?: number | null
  buyerAddress?: string | null
  notes?: string | null
}

export interface RejectOwnershipTransferRequest {
  reason: string
  notes?: string | null
}

/* ------------------------------------------------------------------ */
/* Reminders                                                           */
/* ------------------------------------------------------------------ */

export type ReminderChannel = 'Email'
export type ReminderStatus = 'Pending' | 'Sent' | 'Failed' | 'Skipped'

export interface VaccinationReminderResponse {
  id: number
  vaccinationId: number
  petId: number
  petName: string
  vaccineName: string
  dueAt: string
  offsetDays: number
  channel: ReminderChannel
  status: ReminderStatus
  scheduledFor: string
  sentAt: string | null
  attemptCount: number
  lastError: string | null
  skipReason: string | null
  createdAt: string
}

export interface ReminderRunResponse {
  runAt: string
  candidates: number
  sent: number
  failed: number
  skipped: number
  retried: number
}

/* ------------------------------------------------------------------ */
/* Shelters                                                            */
/* ------------------------------------------------------------------ */

export interface ShelterProfileResponse {
  id: number
  userId: number
  organizationName: string
  registrationNumber: string | null
  description: string | null
  city: string
  address: string | null
  phoneNumber: string
  email: string | null
  website: string | null
  isVerified: boolean
  verifiedAt: string | null
  verifiedByUserId: number | null
  isAcceptingApplications: boolean
  createdAt: string
  updatedAt: string | null
}

export interface ShelterSummaryResponse {
  id: number
  organizationName: string
  city: string
  phoneNumber: string
  email: string | null
  website: string | null
  isVerified: boolean
  isAcceptingApplications: boolean
}

export interface ShelterDashboardStats {
  totalListings: number
  activeListings: number
  pausedListings: number
  adoptedListings: number
  withdrawnListings: number
  totalApplications: number
  pendingApplications: number
  approvedApplications: number
  completedAdoptions: number
}

export interface ShelterDashboardResponse {
  shelter: ShelterProfileResponse | null
  stats: ShelterDashboardStats
}

export interface AdminShelterDashboardResponse {
  totalShelters: number
  verifiedShelters: number
  unverifiedShelters: number
  activeListings: number
  pendingApplications: number
  completedAdoptions: number
}

export interface UpdateShelterProfileRequest {
  organizationName: string
  registrationNumber?: string | null
  description?: string | null
  city: string
  address?: string | null
  phoneNumber: string
  email?: string | null
  website?: string | null
  isAcceptingApplications?: boolean | null
}

/* ------------------------------------------------------------------ */
/* Adoption                                                            */
/* ------------------------------------------------------------------ */

export type AdoptionListingStatus = 'Active' | 'Paused' | 'Adopted' | 'Withdrawn'
export type AdoptionApplicationStatus =
  | 'Pending'
  | 'Approved'
  | 'Rejected'
  | 'Withdrawn'
  | 'Completed'

export interface AdoptionListingResponse {
  id: number
  shelterId: number
  shelter: ShelterSummaryResponse
  petId: number
  petName: string
  species: PetSpecies
  breed: string | null
  gender: PetGender
  birthDate: string | null
  ageMonths: number | null
  color: string | null
  size: PetSize | null
  isSterilized: boolean
  description: string | null
  city: string
  adoptionFee: number | null
  currency: string
  isUrgent: boolean
  status: AdoptionListingStatus
  publishedAt: string
  closedAt: string | null
  createdAt: string
  updatedAt: string | null
  photos: PetPhotoResponse[]
}

export interface AdoptionApplicationResponse {
  id: number
  listingId: number
  shelterId: number
  shelterName: string
  petId: number
  petName: string
  applicantUserId: number
  applicantFullName: string
  fullName: string
  email: string
  phone: string
  address: string | null
  message: string | null
  status: AdoptionApplicationStatus
  reviewedAt: string | null
  reviewedByUserId: number | null
  decisionNote: string | null
  withdrawnAt: string | null
  createdAt: string
  updatedAt: string | null
}

export interface CreateAdoptionListingRequest {
  petId: number
  description?: string | null
  city: string
  adoptionFee?: number | null
  isUrgent: boolean
}

export interface UpdateAdoptionListingRequest {
  description?: string | null
  city: string
  adoptionFee?: number | null
  isUrgent: boolean
}

export interface ReviewAdoptionApplicationRequest {
  note?: string | null
}

/* ------------------------------------------------------------------ */
/* Vaccinations                                                        */
/* ------------------------------------------------------------------ */

export type VaccinationType = 'Prophylactic' | 'Mandatory'

export interface VaccinationResponse {
  id: number
  petId: number
  petName: string
  vaccineName: string
  disease: string | null
  manufacturer: string | null
  manufacturerCountry: string | null
  immunityYears: number | null
  vaccinationType: VaccinationType | null
  isNextDueOverridden: boolean
  batchNumber: string | null
  certificateNumber: string | null
  vaccinatedAt: string
  nextDueAt: string | null
  daysUntilDue: number | null
  isOverdue: boolean
  veterinarianName: string | null
  clinicName: string | null
  notes: string | null
  airsVaccinationId: string | null
  createdAt: string
}

export interface CreateVaccinationRequest {
  vaccineName: string
  disease?: string | null
  manufacturer?: string | null
  manufacturerCountry?: string | null
  immunityYears?: number | null
  vaccinationType?: VaccinationType | null
  overrideNextDueDate?: boolean
  batchNumber?: string | null
  certificateNumber?: string | null
  vaccinatedAt: string
  nextDueAt?: string | null
  veterinarianName?: string | null
  clinicName?: string | null
  notes?: string | null
}

export type UpdateVaccinationRequest = CreateVaccinationRequest

export interface VaccinationImportResult {
  imported: number
  skipped: number
  items: VaccinationResponse[]
}

export interface CreateAdoptionApplicationRequest {
  fullName: string
  email: string
  phone: string
  address?: string | null
  message?: string | null
}

/* ------------------------------------------------------------------ */
/* Marketplace requests                                                */
/* ------------------------------------------------------------------ */

export interface CreateMarketplaceListingRequest {
  petId?: number | null
  petName: string
  species: PetSpecies
  breed?: string | null
  gender: PetGender
  birthDate: string
  color?: string | null
  size?: PetSize | null
  isSterilized: boolean
  isVaccinated: boolean
  microchipNumber?: string | null
  listingType: ListingType
  price?: number | null
  city: string
  contactPhone: string
  description?: string | null
}

export type UpdateMarketplaceListingRequest = CreateMarketplaceListingRequest

export interface CompleteMarketplaceListingRequest {
  buyerUserId?: number | null
  buyerFullName: string
  buyerPersonalId: string
  buyerPhone?: string | null
  buyerAddress?: string | null
  transferredAt?: string | null
  notes?: string | null
}

export interface CompleteMarketplaceListingResponse {
  listing: MarketplaceListingResponse
  ownershipTransfer: OperatorTransferResponse
}

/* ------------------------------------------------------------------ */
/* Admin                                                               */
/* ------------------------------------------------------------------ */

export type AdminAuditAction =
  | 'UserRoleChanged'
  | 'UserDeactivated'
  | 'UserReactivated'
  | 'ShelterVerified'
  | 'ShelterUnverified'
  | 'ShelterRoleGranted'
  | 'MarketplaceListingBlocked'
  | 'MarketplaceListingUnblocked'
  | 'OwnershipTransferSynced'
  | 'OwnershipTransferRejected'
  | 'RemindersRunManually'

export interface AdminPlatformStatsResponse {
  users: {
    total: number
    active: number
    deactivated: number
    emailVerified: number
    newLast7Days: number
    /** Every role is present, zero included. */
    byRole: Record<UserRole, number>
  }
  pets: {
    total: number
    lost: number
    deceased: number
    withMicrochip: number
  }
  marketplace: {
    total: number
    active: number
    blocked: number
    completed: number
  }
  adoption: {
    activeListings: number
    pendingApplications: number
    completedAdoptions: number
  }
  shelters: {
    total: number
    verified: number
    unverified: number
  }
  transfers: {
    pending: number
    synced: number
    rejected: number
    total: number
  }
}

export interface AdminAuditLogResponse {
  id: number
  actorUserId: number
  actorName: string
  actorEmail: string
  action: AdminAuditAction
  targetType: string
  targetId: number
  details: string | null
  reason: string | null
  createdAt: string
}

export interface UpdateUserRoleRequest {
  role: UserRole
  reason?: string | null
}

export interface DeactivateUserRequest {
  reason: string
}

export interface MarkPetDeceasedRequest {
  deceasedAt?: string | null
  deathCause?: string | null
}

export interface AirsAnimal {
  id: string
  microchipNumber: string
  name: string
  species: string
  breed: string
  gender: string
  birthDate: string | null
  color: string
  distinguishingMarks: string
  status: string
}

export interface AirsAnimalDetails {
  animal: AirsAnimal
  vaccinations: unknown[]
}
