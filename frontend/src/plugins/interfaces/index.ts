/**
 * Barrel Export for TTS Interfaces
 * Convenient single import point for all types
 */

// Speaker interfaces
export type {
   UploadSpeakerResponse,
   ListSpeakersResponse,
   DeleteSpeakerResponse,
} from './speakerInterface'

// TTS interfaces
export type {
   GenerateChunksParams,
   GenerateChunksResponse,
   CleanupResponse,
} from './ttsInterface'

// Domain types
export type {
   ChunkInfo,
   SpeakerInfo,
} from '@/plugins/types/domainTypes'
