/**
 * useGenerateChunks Hook
 * Handles TTS chunk generation mutation with voice reference
 */

import { useMutation, UseMutationResult } from '@tanstack/react-query'
import { generateChunks } from '@/services/tts/generateChunks'
import type { GenerateChunksParams, GenerateChunksResponse } from '@/plugins/interfaces/ttsInterface'

export function useGenerateChunks(): UseMutationResult<GenerateChunksResponse, Error, GenerateChunksParams> {
   return useMutation({
      mutationFn: (params: GenerateChunksParams) => generateChunks(params),
      onError: (error) => {
         console.error('Failed to generate chunks:', error)
      }
   })
}
