'use client';

import React from 'react';
import AudioChunkPlayer from './AudioChunkPlayer';
import type { ChunkInfo } from '@/plugins/types/domainTypes';
import { API_BASE_PATH } from '@/plugins/utils/constants';
import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faDownload, faRedo } from '@fortawesome/free-solid-svg-icons';

interface AudioChunkListProps {
  sessionId: string;
  chunks: ChunkInfo[];
  onCleanup: () => void;
}

const AudioChunkList: React.FC<AudioChunkListProps> = ({ sessionId, chunks, onCleanup }) => {
  const [isMerging, setIsMerging] = useState(false);
  const successfulChunks = chunks.filter(c => c && c.success);
  const failedChunks = chunks.filter(c => c && !c.success);

  const handleMergeDownload = async () => {
    try {
      setIsMerging(true);
      const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || '';
      const mergeUrl = `${BASE_URL}${API_BASE_PATH}/audio/merge/${sessionId}`;
      
      const response = await fetch(mergeUrl);
      if (!response.ok) {
        const err = await response.json().catch(() => ({ detail: 'Gagal menggabungkan audio' }));
        throw new Error(err.detail || 'Gagal menggabungkan audio');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `naraswara_full_${sessionId.substring(0, 8)}.wav`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      alert('Gagal mendownload audio gabungan: ' + (error instanceof Error ? error.message : 'Error unknown'));
    } finally {
      setIsMerging(false);
    }
  };

  return (
    <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-md rounded-2xl shadow-md p-6 transition-colors duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-primary-dark dark:text-gray-100">
            Hasil Suara Generasi
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            {successfulChunks.length} dari {chunks.length} bagian berhasil dibuat
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onCleanup}
            className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 font-medium transition-colors px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-red-200"
          >
            <FontAwesomeIcon icon={faRedo} className="w-3 h-3" />
            <span>Ulangi</span>
          </button>
          
          <button
            disabled={successfulChunks.length === 0 || isMerging}
            onClick={handleMergeDownload}
            className="bg-primary-dark hover:bg-primary text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-all shadow-sm hover:shadow-md disabled:opacity-50"
          >
            {isMerging ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <FontAwesomeIcon icon={faDownload} className="w-4 h-4" />
            )}
            <span>Download Semua</span>
          </button>
        </div>
      </div>

      {/* Failed Chunks Warning */}
      {failedChunks.length > 0 && (
        <div className="mb-4 p-4 bg-yellow-100 dark:bg-yellow-900/30 border-l-4 border-yellow-500 rounded">
          <p className="text-sm text-yellow-800 dark:text-yellow-200 font-semibold mb-2">
            ⚠️ {failedChunks.length} chunk gagal:
          </p>
          <ul className="text-xs text-yellow-700 dark:text-yellow-300 space-y-1">
            {failedChunks.map(chunk => (
              <li key={chunk.chunk_index}>
                Chunk {chunk.chunk_index + 1}: {chunk.error || 'Unknown error'}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Success Chunks List */}
      <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
        {successfulChunks.map((chunk) => (
          <AudioChunkPlayer
            key={chunk.chunk_index}
            sessionId={sessionId}
            chunkIndex={chunk.chunk_index}
            totalChunks={chunks.length}
            text={chunk.text}
          />
        ))}
      </div>

      {/* Summary */}
      <div className="mt-4 p-3 bg-primary-lighter/30 dark:bg-gray-700/30 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4 text-sm">
          <span className="text-gray-600 dark:text-gray-300">
            Total chunks: <span className="font-semibold">{chunks.length}</span>
          </span>
          <span className="text-green-600 dark:text-green-400 font-medium">
            ✓ {successfulChunks.length} success
          </span>
        </div>
        
        <button
          disabled={successfulChunks.length === 0 || isMerging}
          onClick={handleMergeDownload}
          className="w-full md:w-auto bg-primary-dark hover:bg-primary text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-3 transition-all shadow-lg hover:shadow-primary-dark/20 disabled:opacity-50 min-w-[220px]"
        >
          {isMerging ? (
             <>
               <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
               Sedang Menggabungkan...
             </>
          ) : (
            <>
              <FontAwesomeIcon icon={faDownload} className="w-5 h-5" />
              Download Hasil Gabungan
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default AudioChunkList;