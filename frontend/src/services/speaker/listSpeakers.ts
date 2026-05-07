/**
 * List Speakers Service
 * Handles listing all available speakers
 */

import type { ListSpeakersResponse } from '@/interfaces/speaker.interface'
import { API_BASE_PATH } from '@/utils/constants'
import baseService from '@/services/baseService'

const ENDPOINT = `${API_BASE_PATH}/speakers`

export async function listSpeakers(): Promise<ListSpeakersResponse> {
   const response = await baseService.get<ListSpeakersResponse>(ENDPOINT)
   return response.data
}
