/**
 * Interfaces Barrel Export
 */

export type {
   UploadSpeakerResponse,
   ListSpeakersResponse,
   DeleteSpeakerResponse,
} from './speaker.interface'

export type {
   GenerateChunksParams,
   GenerateChunksResponse,
   CleanupResponse,
} from './tts.interface'

// Re-export domain types for convenience
export type { ChunkInfo, SpeakerInfo } from '@/types/domain.types'
