/**
 * Custom Hook for TTS Generation (Polling)
 * Uses HTTP polling instead of SSE for cross-device compatibility via Ngrok.
 * POST /task    → start background generation, return session_id immediately
 * GET  /task/{id} → poll progress every 2s
 */

import { useState, useRef } from 'react';
import type { ChunkInfo } from '@/types/domain.types';
import { logger } from '@/utils/logger';
import { API_BASE_PATH } from '@/utils/constants';

interface UseTTSStreamingReturn {
  isProcessing: boolean;
  sessionId: string | null;
  chunks: ChunkInfo[];
  errorMessage: string | null;
  streamingProgress: { current: number; total: number } | null;
  serverLogs: { msg: string; type: 'info' | 'success' | 'error'; timestamp: string }[];
  handleGenerateStreaming: (params: {
    speakerFile: File;
    text?: string;
    pdfFile?: File;
    language?: string;
  }) => Promise<void>;
  setErrorMessage: (msg: string | null) => void;
  clearError: () => void;
  resetSession: () => void;
}

const POLL_INTERVAL_MS = 2000;

export const useTTSStreaming = (): UseTTSStreamingReturn => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [chunks, setChunks] = useState<ChunkInfo[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [streamingProgress, setStreamingProgress] = useState<{current: number; total: number} | null>(null);
  const [serverLogs, setServerLogs] = useState<{ msg: string; type: 'info' | 'success' | 'error'; timestamp: string }[]>([]);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const addLog = (msg: string, type: 'info' | 'success' | 'error' = 'info') => {
    setServerLogs(prev => [...prev, { msg, type, timestamp: new Date().toLocaleTimeString() }]);
  };

  const stopPolling = () => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  };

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

    stopPolling();
    setIsProcessing(true);
    setErrorMessage(null);
    setChunks([]);
    setStreamingProgress(null);
    setServerLogs([{ msg: 'Mengirim permintaan ke server...', type: 'info', timestamp: new Date().toLocaleTimeString() }]);

    try {
      const formData = new FormData();
      formData.append('ref_audio', speakerFile); // Berubah dari speaker_file menjadi ref_audio sesuai backend baru
      formData.append('language', language);
      if (text?.trim()) formData.append('text', text.trim());
      if (pdfFile) formData.append('pdf_file', pdfFile);

      // ── Fase 1: POST /task → langsung return session_id ──
      const startResponse = await fetch(`${API_BASE_PATH}/task`, {
        method: 'POST',
        body: formData,
      });

      if (!startResponse.ok) {
        const errorData = await startResponse.json().catch(() => ({ detail: 'Gagal memulai generate' }));
        throw new Error(errorData.detail || 'Failed to start generation task');
      }

      const { session_id, total_chunks, chunk_texts } = await startResponse.json();
      setSessionId(session_id);
      setStreamingProgress({ current: 0, total: total_chunks });
      addLog(`Sesi dimulai: ${session_id.substring(0, 8)}... (${total_chunks} kalimat)`, 'info');

      // ── Fase 2: Poll /task/{id} tiap 2 detik ──
      let knownCompleted = 0;

      pollRef.current = setInterval(async () => {
        try {
          const statusResponse = await fetch(`${API_BASE_PATH}/task/${session_id}`);
          if (!statusResponse.ok) {
            logger.warn('Poll: status endpoint error', statusResponse.status);
            return;
          }

          const status = await statusResponse.json();
          const newCompleted: number = status.current ?? 0;

          // Tampilkan chunk baru yang sudah selesai secara progresif
          if (newCompleted > knownCompleted) {
            for (let i = knownCompleted; i < newCompleted; i++) {
              const chunkInfo: ChunkInfo = {
                success: true,
                chunk_index: i,
                filename: `chunk_${i}.wav`,
                text: chunk_texts?.[i] ?? '',
                error: null,
              };
              setChunks(prev => {
                const updated = [...prev];
                updated[i] = chunkInfo;
                return updated;
              });
              addLog(`Berhasil memproses kalimat ke-${i + 1}`, 'success');
            }
            knownCompleted = newCompleted;
            setStreamingProgress({ current: newCompleted, total: total_chunks });
          }

          // Selesai: update dengan hasil aktual (termasuk chunk yang gagal)
          if (status.status === 'completed') {
            stopPolling();
            setIsProcessing(false);

            if (status.chunks && status.chunks.length > 0) {
              setChunks(status.chunks.map((r: {
                chunk_index: number;
                success: boolean;
                filename: string;
                text: string;
                error: string | null;
              }) => ({
                success: r.success,
                chunk_index: r.chunk_index,
                filename: r.filename || `chunk_${r.chunk_index}.wav`,
                text: r.text ?? chunk_texts?.[r.chunk_index] ?? '',
                error: r.error ?? null,
              })));
            }

            addLog('Semua kalimat berhasil diproses!', 'success');
          } else if (status.status === 'failed') {
            stopPolling();
            setIsProcessing(false);
            setErrorMessage(status.error || 'Generation failed');
            addLog(`Error: ${status.error || 'Generation failed'}`, 'error');
          }
        } catch (pollError) {
          logger.warn('Polling error:', pollError);
        }
      }, POLL_INTERVAL_MS);

    } catch (error) {
      stopPolling();
      const errorMsg = error instanceof Error ? error.message : 'Generate failed';
      setErrorMessage(errorMsg);
      setIsProcessing(false);
      addLog(`Error: ${errorMsg}`, 'error');
    }
  };

  const clearError = () => {
    setErrorMessage(null);
  };

  const resetSession = () => {
    stopPolling();
    setSessionId(null);
    setChunks([]);
    setErrorMessage(null);
    setStreamingProgress(null);
    setServerLogs([]);
  };

  return {
    isProcessing,
    sessionId,
    chunks,
    errorMessage,
    streamingProgress,
    serverLogs,
    handleGenerateStreaming,
    setErrorMessage,
    clearError,
    resetSession,
  };
};
