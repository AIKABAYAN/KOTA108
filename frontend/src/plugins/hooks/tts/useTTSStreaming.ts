/**
 * Custom Hook for TTS Streaming
 * Handles SSE streaming logic for TTS generation
 */

import { useState } from 'react';
import type { ChunkInfo } from '@/plugins/types/domainTypes';
import { logger } from '@/plugins/utils/logger';

interface UseTTSStreamingReturn {
  isProcessing: boolean;
  sessionId: string | null;
  chunks: ChunkInfo[];
  errorMessage: string | null;
  streamingProgress: { current: number; total: number } | null;
  handleGenerateStreaming: (params: {
    speakerFile: File;
    text?: string;
    pdfFile?: File;
    language?: string;
  }) => Promise<void>;
  clearError: () => void;
  resetSession: () => void;
}

export const useTTSStreaming = (): UseTTSStreamingReturn => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [chunks, setChunks] = useState<ChunkInfo[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [streamingProgress, setStreamingProgress] = useState<{current: number; total: number} | null>(null);

  const handleGenerateStreaming = async (params: {
    speakerFile: File;
    text?: string;
    pdfFile?: File;
    language?: string;
  }): Promise<void> => {
    const { speakerFile, text, pdfFile, language = 'en' } = params;

    if (!speakerFile) {
      setErrorMessage('Silakan upload sampel suara terlebih dahulu.');
      return;
    }

    if (!text?.trim() && !pdfFile) {
      setErrorMessage('Masukkan teks atau upload PDF terlebih dahulu.');
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);
    setChunks([]);
    setStreamingProgress(null);

    try {
      const formData = new FormData();
      formData.append('speaker_file', speakerFile);
      formData.append('language', language);

      if (text?.trim()) {
        formData.append('text', text.trim());
      }

      if (pdfFile) {
        formData.append('pdf_file', pdfFile);
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL || ''}/api/v1/tts/stream/generate-stream`,
        {
          method: 'POST',
          body: formData,
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Generate failed' }));
        throw new Error(errorData.detail || 'Failed to generate TTS');
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('ReadableStream not supported');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));

              if (data.type === 'session') {
                setSessionId(data.session_id);
                setStreamingProgress({ current: 0, total: data.total_chunks });
              } else if (data.type === 'chunk') {
                const chunkInfo: ChunkInfo = {
                  success: data.success,
                  chunk_index: data.chunk_index,
                  filename: data.filename,
                  text: data.text,
                  error: data.error || null,
                };

                setChunks(prev => {
                  const updated = [...prev];
                  updated[data.chunk_index] = chunkInfo;
                  return updated;
                });

                setStreamingProgress(prev => prev ? {
                  current: prev.current + 1,
                  total: prev.total
                } : null);
              } else if (data.type === 'complete') {
                setIsProcessing(false);
              }
            } catch (parseError) {
              logger.warn('Failed to parse streaming data:', parseError);
            }
          }
        }
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Generate failed');
      setIsProcessing(false);
    }
  };

  const clearError = () => {
    setErrorMessage(null);
  };

  const resetSession = () => {
    setSessionId(null);
    setChunks([]);
    setErrorMessage(null);
    setStreamingProgress(null);
  };

  return {
    isProcessing,
    sessionId,
    chunks,
    errorMessage,
    streamingProgress,
    handleGenerateStreaming,
    clearError,
    resetSession,
  };
};
