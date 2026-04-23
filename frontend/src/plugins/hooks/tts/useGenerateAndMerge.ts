/**
 * useGenerateAndMerge Hook
 * Handles TTS generation and merging mutation
 */

import { useMutation } from '@tanstack/react-query'
import { generateAndMerge } from '@/services/tts/generateAndMerge'

export function useGenerateAndMerge() {
   return useMutation({
      mutationFn: (params: {
         text?: string
         pdf_file?: File
         language?: string
         speaker_id?: string
         crossfade_ms?: number
         pause_between_chunks_ms?: number
      }) => generateAndMerge(params),
      onError: (error) => {
         console.error('Failed to generate and merge:', error)
      }
   })
}
