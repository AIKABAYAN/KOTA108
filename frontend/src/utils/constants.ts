/**
 * Constants for the TTS application
 * Configuration values and default settings
 */

// File upload limits
export const MAX_FILE_SIZE_AUDIO = 10 * 1024 * 1024; // 10 MB
export const MAX_FILE_SIZE_PDF = 10 * 1024 * 1024; // 10 MB

// Audio processing defaults
export const DEFAULT_CROSSFADE_MS = 20;
export const DEFAULT_PAUSE_BETWEEN_CHUNKS_MS = 0;

// API defaults
export const DEFAULT_LANGUAGE = 'en';
export const DEFAULT_SPEAKER_ID = 'default.wav';

// Text limits
export const MAX_TEXT_LENGTH = 1000;

export const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || '';
export const API_BASE_PATH = `${BACKEND_URL}/api/inference`;
