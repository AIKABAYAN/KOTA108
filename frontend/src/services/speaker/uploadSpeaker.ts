/**
 * Upload Speaker Service
 * Handles speaker reference audio upload
 */

import type { UploadSpeakerResponse } from '@/plugins/interfaces/speakerInterface'
import { API_BASE_PATH } from '@/plugins/utils/constants'
import baseService from '@/services/baseService'

const ENDPOINT = `${API_BASE_PATH}/speakers`

export async function uploadSpeaker(
   file: File,
   cleanAudio = true
): Promise<UploadSpeakerResponse> {
   const formData = new FormData()
   formData.append('file', file)
   formData.append('clean_audio', cleanAudio.toString())

   const response = await baseService.post<UploadSpeakerResponse>(ENDPOINT, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
   })
   return response.data
}
