/**
 * Delete Speaker Service
 * Handles deleting a speaker
 */

import type { DeleteSpeakerResponse } from '@/interfaces/speaker.interface'
import { API_BASE_PATH } from '@/utils/constants'
import baseService from '@/services/baseService'

export async function deleteSpeaker(speakerId: string): Promise<DeleteSpeakerResponse> {
   const endpoint = `${API_BASE_PATH}/speakers/${speakerId}`
   const response = await baseService.delete<DeleteSpeakerResponse>(endpoint)
   return response.data
}
