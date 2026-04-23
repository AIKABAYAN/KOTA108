'use client';

import React, { useState, useRef, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlay, faPause, faDownload } from '@fortawesome/free-solid-svg-icons';
import { API_BASE_PATH } from '@/plugins/utils/constants';

interface AudioChunkPlayerProps {
  sessionId: string;
  chunkIndex: number;
  totalChunks: number;
  text: string;
}

const AudioChunkPlayer: React.FC<AudioChunkPlayerProps> = ({
  sessionId,
  chunkIndex,
  totalChunks,
  text
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState<string>('0:00');
  const [currentTime, setCurrentTime] = useState<string>('0:00');
  const [progress, setProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Build audio stream URL from environment + constants
  const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || '';
  const audioUrl = `${BASE_URL}${API_BASE_PATH}/audio/stream/${sessionId}/${chunkIndex}`;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    // Reset state
    setIsReady(false);
    setDuration('0:00');
    setCurrentTime('0:00');
    setProgress(0);
    setIsPlaying(false);

    let loadTimeout: NodeJS.Timeout;
    let timeUpdateThrottle = 0;

    const handleLoadedMetadata = () => {
      const d = audio.duration;
      if (!isFinite(d) || isNaN(d)) {
        console.warn(`⚠️ Invalid duration for chunk ${chunkIndex}: ${d}`);
        // Mark as ready even with invalid duration to avoid infinite loading
        setIsReady(true);
        return;
      }

      const minutes = Math.floor(d / 60);
      const seconds = Math.floor(d % 60);
      setDuration(`${minutes}:${seconds.toString().padStart(2, '0')}`);
      setIsReady(true);
      console.log(`✅ Audio loaded for chunk ${chunkIndex}: ${minutes}:${seconds.toString().padStart(2, '0')}`);
    };

    const handleTimeUpdate = () => {
      // Throttle updates to avoid infinite loop
      timeUpdateThrottle++;
      if (timeUpdateThrottle % 10 !== 0) return; // Only update every 10th event
      
      const c = audio.currentTime;
      const d = audio.duration;

      if (isFinite(d) && d > 0) {
        const minutes = Math.floor(c / 60);
        const seconds = Math.floor(c % 60);
        setCurrentTime(`${minutes}:${seconds.toString().padStart(2, '0')}`);
        setProgress((c / d) * 100);
      }
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => {
      setIsPlaying(false);
      setProgress(0);
      setCurrentTime('0:00');
    };

    const handleError = (e: Event) => {
      console.log(`⏳ Audio loading error for chunk ${chunkIndex}, retrying...`, e);
      // Clear any pending timeout
      if (loadTimeout) clearTimeout(loadTimeout);
      
      // Retry after delay
      loadTimeout = setTimeout(() => {
        console.log(`🔄 Retrying audio load for chunk ${chunkIndex}`);
        audio.load();
      }, 1000);
    };

    const handleCanPlayThrough = () => {
      setIsReady(true);
      console.log(`✅ Audio can play through for chunk ${chunkIndex}`);
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);
    audio.addEventListener('canplaythrough', handleCanPlayThrough);

    // Start loading
    audio.load();

    // Fallback timeout - mark as ready after 3 seconds even if events didn't fire
    loadTimeout = setTimeout(() => {
      if (!isReady) {
        console.log(`⚠️ Timeout waiting for audio chunk ${chunkIndex}, marking as ready`);
        setIsReady(true);
      }
    }, 3000);

    return () => {
      if (loadTimeout) clearTimeout(loadTimeout);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('canplaythrough', handleCanPlayThrough);
    };
  }, [audioUrl, chunkIndex]); // Remove isReady from dependency array

  const handlePlayPause = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    
    try {
      if (audio.paused) {
        await audio.play();
      } else {
        audio.pause();
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.log('Play interrupted, will retry...');
        setTimeout(() => {
          audio.play().catch(e => console.error('Retry play failed:', e));
        }, 100);
      } else {
        console.error('Play error:', error);
      }
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    audio.currentTime = percentage * audio.duration;
  };

  return (
    <div className="bg-primary-lighter/30 dark:bg-gray-700/30 rounded-xl p-4 border border-primary-dark/10 dark:border-gray-600/30 hover:border-primary-dark/30 dark:hover:border-gray-500 transition-all">
      <div className="flex items-center gap-3">
        <button
          onClick={handlePlayPause}
          disabled={!isReady}
          className={`w-10 h-10 bg-primary-dark dark:bg-primary rounded-full flex items-center justify-center hover:bg-primary dark:hover:bg-primary/90 text-white transition-all flex-shrink-0 ${
            !isReady ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          <FontAwesomeIcon icon={isPlaying ? faPause : faPlay} className="w-3 h-3" />
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex justify-between text-xs text-primary-dark dark:text-gray-300 font-medium mb-1">
             <span>Bagian {chunkIndex + 1}</span>
             <span>{isReady ? `${currentTime} / ${duration}` : 'Loading...'}</span>
          </div>
          <div
            onClick={handleProgressClick}
            className={`h-2 bg-gray-200 dark:bg-gray-600 rounded-full cursor-pointer overflow-hidden ${
              !isReady ? 'cursor-not-allowed opacity-50' : ''
            }`}
          >
            <div
              className="h-full bg-primary-dark dark:bg-primary transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <button
          onClick={async (e) => {
            e.stopPropagation();
            try {
              const response = await fetch(audioUrl);
              const blob = await response.blob();
              const url = window.URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = `chunk_${chunkIndex + 1}.wav`;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              window.URL.revokeObjectURL(url);
            } catch (error) {
              console.error('Download error:', error);
            }
          }}
          className="w-10 h-10 bg-primary-dark/10 dark:bg-primary/20 rounded-lg flex items-center justify-center hover:bg-primary-dark hover:text-white dark:hover:bg-primary text-primary-dark dark:text-primary transition-all flex-shrink-0 border border-primary-dark/20 dark:border-primary/30 group"
          title="Download Potongan Ini"
        >
          <FontAwesomeIcon icon={faDownload} className="w-4 h-4" />
        </button>
      </div>
      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400 italic line-clamp-2 pl-14 pr-12">
        &quot;{text}&quot;
      </p>
      <audio 
        ref={audioRef} 
        src={audioUrl} 
        className="hidden"
        preload="metadata"
      />
    </div>
  );
};

export default AudioChunkPlayer;