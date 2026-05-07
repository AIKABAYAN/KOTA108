/**
 * Hooks Barrel Export
 */

// Audio hooks
export { useAudioPlayer } from './audio/useAudioPlayer';
export type { UseAudioPlayerOptions, UseAudioPlayerReturn } from './audio/useAudioPlayer';

// TTS hooks
export { useTTSStreaming } from './tts/useTTSStreaming';
export { useGenerateChunks } from './tts/useGenerateChunks';
export { useGenerateAndMerge } from './tts/useGenerateAndMerge';

// Speaker hooks
export { useListSpeakers } from './speaker/useListSpeakers';
export { useUploadSpeaker } from './speaker/useUploadSpeaker';
export { useDeleteSpeaker } from './speaker/useDeleteSpeaker';
