'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as RadixSlider from '@radix-ui/react-slider';
import { Howl } from 'howler';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlay, faPause, faRotateRight } from '@fortawesome/free-solid-svg-icons';
import { API_BASE_PATH } from '@/utils/constants';

interface AudioChunkPlayerProps {
  sessionId: string;
  chunkIndex: number;
  totalChunks: number;
  text: string;
}

function formatTime(seconds: number): string {
  if (!isFinite(seconds) || isNaN(seconds)) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

const AudioChunkPlayer: React.FC<AudioChunkPlayerProps> = ({
  sessionId,
  chunkIndex,
  text,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);
  const [loadAttempts, setLoadAttempts] = useState(0);

  const howlRef = useRef<Howl | null>(null);
  const rafRef = useRef<number | null>(null);
  const soundIdRef = useRef<number | null>(null);

  // Relative URL — goes through Next.js proxy, no hardcoded base URL needed
  const audioUrl = `${API_BASE_PATH}/audio/stream/${sessionId}/${chunkIndex}`;

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const tick = useCallback(() => {
    const howl = howlRef.current;
    if (!howl || isSeeking) return;
    const seek = howl.seek() as number;
    if (isFinite(seek)) setCurrentTime(seek);
    rafRef.current = requestAnimationFrame(tick);
  }, [isSeeking]);

  // Initialise Howl
  useEffect(() => {
    let isMounted = true;
    
    // Only reset ready state on the very first attempt to avoid UI flickering during retries
    if (loadAttempts === 0) {
      setIsReady(false);
      setCurrentTime(0);
      setDuration(0);
    }
    
    setHasError(false);
    setIsPlaying(false);
    stopRaf();

    // Add cache buster and ensure valid URL
    const timestamp = Date.now();
    const finalUrl = `${API_BASE_PATH}/audio/stream/${sessionId}/${chunkIndex}?t=${timestamp}`;

    // Add a small initial delay (200ms) to allow the filesystem to settle 
    // especially important on slow CPU environments
    const initialDelay = setTimeout(() => {
      if (!isMounted) return;

      const howl = new Howl({
        src: [finalUrl],
        format: ['wav'],
        html5: false, // Web Audio API lebih presisi untuk potongan kecil
        preload: true,
        onload: () => {
          if (!isMounted) return;
          setDuration(howl.duration());
          setIsReady(true);
          setHasError(false);
        },
        onloaderror: (_id, err) => {
          if (!isMounted) return;
          console.warn(`[Chunk ${chunkIndex}] Load attempt ${loadAttempts + 1} failed: ${err}`);
          
          if (loadAttempts < 3) {
            // Retry after a short delay
            setTimeout(() => {
              if (isMounted) setLoadAttempts(prev => prev + 1);
            }, 2000);
          } else {
            setHasError(true);
          }
        },
        onplay: (_id) => {
          setIsPlaying(true);
          stopRaf(); // Bersihkan raf lama jika ada
          rafRef.current = requestAnimationFrame(tick);
        },
        onpause: () => {
          setIsPlaying(false);
          stopRaf();
        },
        onstop: () => {
          setIsPlaying(false);
          setCurrentTime(0);
          stopRaf();
        },
        onend: () => {
          setIsPlaying(false);
          setCurrentTime(0);
          stopRaf();
        },
      });

      howlRef.current = howl;
    }, 100);

    return () => {
      isMounted = false;
      clearTimeout(initialDelay);
      stopRaf();
      if (howlRef.current) {
        howlRef.current.unload();
        howlRef.current = null;
      }
    };
  }, [sessionId, chunkIndex, loadAttempts, stopRaf, tick]);

  // Update tick when isSeeking changes
  useEffect(() => {
    if (isPlaying && !isSeeking && rafRef.current === null) {
      rafRef.current = requestAnimationFrame(tick);
    }
  }, [isSeeking, isPlaying, tick]);

  const handlePlayPause = () => {
    const howl = howlRef.current;
    if (!howl || !isReady) return;

    if (isPlaying) {
      howl.pause(soundIdRef.current ?? undefined);
    } else {
      soundIdRef.current = howl.play(soundIdRef.current ?? undefined);
    }
  };

  const handleSliderChange = (value: number[]) => {
    setIsSeeking(true);
    setCurrentTime(value[0]);
  };

  const handleSliderCommit = (value: number[]) => {
    const howl = howlRef.current;
    if (!howl) return;
    howl.seek(value[0]);
    setCurrentTime(value[0]);
    setIsSeeking(false);
    // Resume tick if still playing
    if (isPlaying) {
      stopRaf();
      rafRef.current = requestAnimationFrame(tick);
    }
  };

  const progress = duration > 0 ? currentTime : 0;

  if (!isReady && !hasError) {
    return null;
  }

  return (
    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md rounded-2xl px-5 py-4 border border-primary-dark/10 dark:border-gray-600/30 hover:border-primary-dark/25 dark:hover:border-gray-500 shadow-sm hover:shadow-md transition-all duration-200">
      {/* Top row: play button + slider + time */}
      <div className="flex items-center gap-4">
        {/* Play/Pause button */}
        <button
          onClick={handlePlayPause}
          disabled={!isReady || hasError}
          aria-label={isPlaying ? 'Pause' : 'Play'}
          className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-white transition-all duration-200 shadow-sm ${
            !isReady || hasError
              ? 'bg-gray-400 dark:bg-gray-600 cursor-not-allowed opacity-60'
              : 'bg-primary-dark dark:bg-primary hover:scale-105 hover:shadow-md active:scale-95'
          }`}
        >
          {hasError ? (
            <FontAwesomeIcon icon={faRotateRight} className="w-3.5 h-3.5" />
          ) : (
            <FontAwesomeIcon icon={isPlaying ? faPause : faPlay} className="w-3.5 h-3.5 ml-0.5" />
          )}
        </button>

        {/* Slider + labels */}
        <div className="flex-1 min-w-0 space-y-1.5">
          {/* Label row */}
          <div className="flex justify-between items-center text-xs font-medium text-primary-dark/70 dark:text-gray-400">
            <span>Bagian {chunkIndex + 1}</span>
            <span className="tabular-nums">
              {isReady ? `${formatTime(currentTime)} / ${formatTime(duration)}` : hasError ? 'Error memuat' : 'Memuat...'}
            </span>
          </div>

          {/* Radix UI Slider */}
          <RadixSlider.Root
            className="relative flex items-center select-none touch-none w-full h-5"
            min={0}
            max={duration > 0 ? duration : 1}
            step={0.05}
            value={[progress]}
            disabled={!isReady || hasError}
            onValueChange={handleSliderChange}
            onValueCommit={handleSliderCommit}
            aria-label="Audio progress"
          >
            <RadixSlider.Track className="bg-gray-200 dark:bg-gray-700 relative grow rounded-full h-1.5">
              <RadixSlider.Range className="absolute bg-primary-dark dark:bg-primary rounded-full h-full" />
            </RadixSlider.Track>
            <RadixSlider.Thumb
              className={`block w-4 h-4 bg-white dark:bg-gray-100 shadow-md rounded-full border-2 border-primary-dark dark:border-primary outline-none transition-transform duration-100 ${
                isReady && !hasError ? 'hover:scale-125 cursor-pointer' : 'cursor-not-allowed opacity-0'
              }`}
            />
          </RadixSlider.Root>
        </div>
      </div>

      {/* Transcript snippet */}
      <p className="mt-2.5 text-xs text-gray-500 dark:text-gray-400 italic line-clamp-2 pl-14 leading-relaxed">
        &ldquo;{text}&rdquo;
      </p>
    </div>
  );
};

export default AudioChunkPlayer;