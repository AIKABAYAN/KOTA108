/**
 * TTS Interface
 * Request/Response types for TTS generation API
 */

import type { ChunkInfo } from '@/plugins/types/domainTypes'

export interface GenerateChunksParams {
   text?: string
   pdf_file?: File
   language?: string
   speaker_file: File
   clean_audio?: boolean
}

export interface GenerateChunksResponse {
   session_id: string
   total_chunks: number
   chunks: ChunkInfo[]
}

export interface CleanupResponse {
   message: string
   session_id: string
}
