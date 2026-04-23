/**
 * useUploadSpeaker Hook
 * Handles speaker reference audio upload mutation
 */

import { useMutation, UseMutationResult } from '@tanstack/react-query'
import { uploadSpeaker } from '@/services/speaker/uploadSpeaker'
import type { UploadSpeakerResponse } from '@/plugins/interfaces/speakerInterface'

export function useUploadSpeaker(): UseMutationResult<UploadSpeakerResponse, Error, { file: File; cleanAudio?: boolean }> {
   return useMutation({
      mutationFn: ({ file, cleanAudio = true }) => uploadSpeaker(file, cleanAudio),
      onError: (error) => {
         console.error('Failed to upload speaker:', error)
      }
   })
}
