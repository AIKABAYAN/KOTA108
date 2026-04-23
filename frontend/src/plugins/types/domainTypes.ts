/**
 * Domain Types
 * Core business entities and models
 */

export interface ChunkInfo {
   success: boolean
   chunk_index: number
   filename: string
   text: string
   error?: string | null
}

export interface SpeakerInfo {
   speaker_id: string
   filename: string
   size_bytes: number
   uploaded_at: number
   is_default: boolean
}
