/**
 * Generate and Merge Service
 * Handles TTS generation and merging into single audio file
 */

import { API_BASE_PATH, DEFAULT_LANGUAGE, DEFAULT_SPEAKER_ID } from '@/plugins/utils/constants'
import baseService from '@/services/baseService'

export interface GenerateAndMergeParams {
   text?: string
   pdf_file?: File
   language?: string
   speaker_id?: string
   crossfade_ms?: number
   pause_between_chunks_ms?: number
}

export async function generateAndMerge(params: GenerateAndMergeParams): Promise<Blob> {
   const endpoint = `${API_BASE_PATH}/tts/generate-and-merge`
   const formData = new FormData()

   if (params.text) {
      formData.append('text', params.text)
   }

   if (params.pdf_file) {
      formData.append('pdf_file', params.pdf_file)
   }

   formData.append('language', params.language || DEFAULT_LANGUAGE)
   formData.append('speaker_id', params.speaker_id || DEFAULT_SPEAKER_ID)
   formData.append('crossfade_ms', (params.crossfade_ms ?? 20).toString())
   formData.append('pause_between_chunks_ms', (params.pause_between_chunks_ms ?? 0).toString())

   const response = await baseService.post(endpoint, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      responseType: 'blob'
   })
   return response.data
}
