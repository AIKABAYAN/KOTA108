/**
 * useDeleteSpeaker Hook
 * Handles deleting a speaker mutation
 */

import { useMutation, UseMutationResult } from '@tanstack/react-query'
import { deleteSpeaker } from '@/services/speaker/deleteSpeaker'
import type { DeleteSpeakerResponse } from '@/plugins/interfaces/speakerInterface'

export function useDeleteSpeaker(): UseMutationResult<DeleteSpeakerResponse, Error, string> {
   return useMutation({
      mutationFn: (speakerId: string) => deleteSpeaker(speakerId),
      onError: (error) => {
         console.error('Failed to delete speaker:', error)
      }
   })
}
