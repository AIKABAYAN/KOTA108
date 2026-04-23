/**
 * useAudioPlayer Hook
 * Centralizes all audio playback logic to eliminate duplication
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { logger } from '@/plugins/utils/logger';

export interface UseAudioPlayerOptions {
   onEnded?: () => void;
   onError?: (error: Event) => void;
}

export interface UseAudioPlayerReturn {
   isPlaying: boolean;
   duration: string;
   currentTime: string;
   progress: number;
   audioRef: React.RefObject<HTMLAudioElement | null>;
   handlePlayPause: () => Promise<void>;
   handleProgressClick: (e: React.MouseEvent<HTMLDivElement>) => void;
   reset: () => void;
}

/**
 * Format duration from seconds to mm:ss format
 */
const formatDuration = (seconds: number): string => {
   const minutes = Math.floor(seconds / 60);
   const remainingSeconds = Math.floor(seconds % 60);
   return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

/**
 * Custom hook for audio player functionality
 * Handles play/pause, progress tracking, and duration formatting
 */
export const useAudioPlayer = (
   src?: string,
   options?: UseAudioPlayerOptions
): UseAudioPlayerReturn => {
   const [isPlaying, setIsPlaying] = useState(false);
   const [duration, setDuration] = useState<string>('0:00');
   const [currentTime, setCurrentTime] = useState<string>('0:00');
   const [progress, setProgress] = useState(0);
   const audioRef = useRef<HTMLAudioElement | null>(null);

   const setupAudioListeners = useCallback(() => {
      const audio = audioRef.current;
      if (!audio) return () => {};

      const handleLoadedMetadata = () => {
         const d = audio.duration;
         if (!isFinite(d) || isNaN(d)) {
            logger.warn('Invalid audio duration:', d);
            return;
         }
         setDuration(formatDuration(d));
      };

      const handleTimeUpdate = () => {
         const c = audio.currentTime;
         const d = audio.duration;

         if (isFinite(d) && d > 0) {
            setCurrentTime(formatDuration(c));
            setProgress((c / d) * 100);
         }
      };

      const handlePlay = () => setIsPlaying(true);
      const handlePause = () => setIsPlaying(false);
      const handleEnded = () => {
         setIsPlaying(false);
         setProgress(0);
         setCurrentTime('0:00');
         options?.onEnded?.();
      };

      const handleError = (e: Event) => {
         options?.onError?.(e);
      };

      audio.addEventListener('loadedmetadata', handleLoadedMetadata);
      audio.addEventListener('timeupdate', handleTimeUpdate);
      audio.addEventListener('play', handlePlay);
      audio.addEventListener('pause', handlePause);
      audio.addEventListener('ended', handleEnded);
      audio.addEventListener('error', handleError);

      // If metadata already loaded
      if (audio.readyState >= 1) {
         handleLoadedMetadata();
      }

      return () => {
         audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
         audio.removeEventListener('timeupdate', handleTimeUpdate);
         audio.removeEventListener('play', handlePlay);
         audio.removeEventListener('pause', handlePause);
         audio.removeEventListener('ended', handleEnded);
         audio.removeEventListener('error', handleError);
      };
   }, [options]);

   // Setup listeners when src changes
   useEffect(() => {
      if (!src) return;

      const timeoutId = setTimeout(() => {
         const cleanup = setupAudioListeners();
         return cleanup;
      }, 100);

      return () => {
         clearTimeout(timeoutId);
      };
   }, [src, setupAudioListeners]);

   const handlePlayPause = async (): Promise<void> => {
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
            // Play interrupted, will retry
            setTimeout(() => {
               audio.play().catch(() => {});
            }, 100);
         } else {
            logger.error('Audio play error:', error);
         }
      }
   };

   const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>): void => {
      const audio = audioRef.current;
      if (!audio) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const percentage = x / rect.width;
      audio.currentTime = percentage * audio.duration;
   };

   const reset = useCallback((): void => {
      const audio = audioRef.current;
      if (audio) {
         audio.pause();
         audio.currentTime = 0;
      }
      setIsPlaying(false);
      setDuration('0:00');
      setCurrentTime('0:00');
      setProgress(0);
   }, []);

   return {
      isPlaying,
      duration,
      currentTime,
      progress,
      audioRef,
      handlePlayPause,
      handleProgressClick,
      reset,
   };
};
