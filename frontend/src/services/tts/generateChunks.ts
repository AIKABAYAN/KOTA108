/**
 * Generate Chunks Service
 * Handles TTS chunk generation from text or PDF with voice reference
 */

import type { GenerateChunksParams, GenerateChunksResponse } from '@/plugins/interfaces/ttsInterface'
import { API_BASE_PATH, DEFAULT_LANGUAGE } from '@/plugins/utils/constants'
import baseService from '@/services/baseService'

const ENDPOINT = `${API_BASE_PATH}/tts/generate`

export async function generateChunks(params: GenerateChunksParams): Promise<GenerateChunksResponse> {
   const formData = new FormData()

   // Voice reference file (required)
   formData.append('speaker_file', params.speaker_file)

   if (params.text) {
      formData.append('text', params.text)
   }

   if (params.pdf_file) {
      formData.append('pdf_file', params.pdf_file)
   }

   formData.append('language', params.language || DEFAULT_LANGUAGE)
   formData.append('clean_audio', (params.clean_audio ?? true).toString())

   const response = await baseService.post<GenerateChunksResponse>(ENDPOINT, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
   })
   return response.data
}
