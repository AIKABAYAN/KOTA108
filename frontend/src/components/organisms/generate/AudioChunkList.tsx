'use client';

import React from 'react';
import AudioChunkPlayer from './AudioChunkPlayer';
import type { ChunkInfo } from '@/types/domain.types';

interface AudioChunkListProps {
  sessionId: string;
  chunks: ChunkInfo[];
  onCleanup: () => void;
}

const AudioChunkList: React.FC<AudioChunkListProps> = ({ sessionId, chunks, onCleanup }) => {
  const successfulChunks = chunks.filter(c => c.success);
  const failedChunks = chunks.filter(c => !c.success);

  return (
    <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-md rounded-2xl shadow-md p-6 transition-colors duration-300">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-primary-dark dark:text-gray-100">
            Hasil Potongan Audio (Chunks)
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            {successfulChunks.length} dari {chunks.length} bagian berhasil dibuat
          </p>
        </div>
        <button
          onClick={onCleanup}
          className="text-sm text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 font-semibold transition-colors border border-red-200 dark:border-red-800 px-3 py-1 rounded hover:bg-red-50 dark:hover:bg-red-900/30"
        >
          Buat Ulang
        </button>
      </div>

      {/* Failed Chunks Warning */}
      {failedChunks.length > 0 && (
        <div className="mb-4 p-4 bg-yellow-100 dark:bg-yellow-900/30 border-l-4 border-yellow-500 rounded">
          <p className="text-sm text-yellow-800 dark:text-yellow-200 font-semibold mb-2">
           {failedChunks.length} chunk gagal:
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
      <div className="mt-4 p-3 bg-primary-lighter/30 dark:bg-gray-700/30 rounded-xl">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600 dark:text-gray-300">
            Total chunks: <span className="font-semibold">{chunks.length}</span>
          </span>
          <span className="text-green-600 dark:text-green-400 font-medium">
            ✓ {successfulChunks.length} success
          </span>
        </div>
      </div>
    </div>
  );
};

export default AudioChunkList;