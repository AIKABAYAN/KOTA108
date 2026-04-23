/**
 * useListSpeakers Hook
 * Handles listing speakers mutation
 */

import { useMutation } from '@tanstack/react-query'
import { listSpeakers } from '@/services/speaker/listSpeakers'

export function useListSpeakers() {
   return useMutation({
      mutationFn: () => listSpeakers(),
      onError: (error) => {
         console.error('Failed to list speakers:', error)
      }
   })
}
