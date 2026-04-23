/**
 * Speaker Interface
 * Request/Response types for speaker management API
 */

import type { SpeakerInfo } from '@/plugins/types/domainTypes'

export interface UploadSpeakerResponse {
   speaker_id: string
   message: string
   original_name: string
   cleaned: boolean
}

export interface ListSpeakersResponse {
   speakers: SpeakerInfo[]
   total: number
}

export interface DeleteSpeakerResponse {
   message: string
   speaker_id: string
}
