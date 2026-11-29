import type { AirsAnimalDetails } from '../types/api'
import { apiRequest } from './client'

export function getAirsAnimalByMicrochip(microchip: string) {
  return apiRequest<AirsAnimalDetails>(
    `/api/v1/airs/animals/by-microchip/${encodeURIComponent(microchip)}`,
  )
}
