/**
 * Cleanup Session Service
 * Handles cleanup of TTS session temp files
 */

import type { CleanupResponse } from '@/plugins/interfaces/ttsInterface'
import { API_BASE_PATH } from '@/plugins/utils/constants'
import baseService from '@/services/baseService'

export async function cleanupSession(sessionId: string): Promise<CleanupResponse> {
   const endpoint = `${API_BASE_PATH}/audio/cleanup/${sessionId}`
   const response = await baseService.delete<CleanupResponse>(endpoint)
   return response.data
}
