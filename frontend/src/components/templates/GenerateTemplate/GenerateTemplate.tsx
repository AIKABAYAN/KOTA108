"use client";

import React, { useState, useRef, useCallback, useEffect } from 'react';
import Image from 'next/image';
import * as RadixSlider from '@radix-ui/react-slider';
import { Howl } from 'howler';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlay, faPause } from '@fortawesome/free-solid-svg-icons';
import { useRouter } from 'next/navigation';
import Header from '@/components/organisms/landing/Header';
import TextInputSection from '@/components/organisms/generate/TextInputSection';
import AudioChunkList from '@/components/organisms/generate/AudioChunkList';
import ErrorModal from '@/components/molecules/ErrorModal';
import { cleanupSession } from '@/services/tts/cleanupSession';
import { useTTSStreaming } from '@/hooks/tts/useTTSStreaming';
import type { ChunkInfo } from '@/types/domain.types';
import { formatFileName } from '@/utils/format';
import { logger } from '@/utils/logger';


function fmtTime(sec: number): string {
  if (!isFinite(sec) || isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

const GenerateTemplate = () => {
  // Set to true to show terminal logs in the UI (development/debug only)
  const SHOW_TERMINAL_LOG = false;

  const [uploadedAudioFile, setUploadedAudioFile] = useState<File | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    isProcessing: isGenerating,
    sessionId,
    chunks,
    errorMessage,
    setErrorMessage,
    streamingProgress,
    serverLogs,
    handleGenerateStreaming: startGeneration,
    clearError,
    resetSession
  } = useTTSStreaming();

  const [text, setText] = useState<string>('');

  const rafRef = useRef<number | null>(null);
  const howlRef = useRef<Howl | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioDuration, setAudioDuration] = useState(0);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioReady, setAudioReady] = useState(false);
  const [isSeekingPreview, setIsSeekingPreview] = useState(false);
  const objectUrlRef = useRef<string | null>(null);

  const router = useRouter();

  // Tick: update currentTime during playback
  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const tick = useCallback(() => {
    const howl = howlRef.current;
    if (!howl || isSeekingPreview) return;
    const seek = howl.seek() as number;
    if (isFinite(seek)) setAudioCurrentTime(seek);
    rafRef.current = requestAnimationFrame(tick);
  }, [isSeekingPreview]);

  // (Re-)create Howl whenever the uploaded file changes
  const handleAudioFileChange = useCallback((file: File | null) => {
    // Destroy old Howl
    stopRaf();
    if (howlRef.current) {
      howlRef.current.unload();
      howlRef.current = null;
    }
    setUploadedAudioFile(file);
    setIsPlaying(false);
    setAudioDuration(0);
    setAudioCurrentTime(0);
    setAudioReady(false);

    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    objectUrlRef.current = objectUrl;

    // Get extension for Howler format hint
    const extension = file.name.split('.').pop()?.toLowerCase() || '';

    // Strict validation for MP3 and WAV
    if (!['mp3', 'wav'].includes(extension)) {
      setErrorMessage('Hanya mendukung format MP3 dan WAV');
      setUploadedAudioFile(null);
      return;
    }

    const howl = new Howl({
      src: [objectUrl],
      format: [extension], // Hint the format since blob URL has no extension
      html5: false, // Use Web Audio API for local preview (more reliable)
      preload: true,
      onload: () => {
        setAudioDuration(howl.duration());
        setAudioReady(true);
      },
      onloaderror: (_id, err) => {
        console.error("Preview load error:", err);
        setAudioReady(false);
      },
      onplay: () => {
        setIsPlaying(true);
        rafRef.current = requestAnimationFrame(tick);
      },
      onpause: () => { setIsPlaying(false); stopRaf(); },
      onstop: () => { setIsPlaying(false); setAudioCurrentTime(0); stopRaf(); },
      onend: () => { setIsPlaying(false); setAudioCurrentTime(0); stopRaf(); },
    });
    howlRef.current = howl;
  }, [stopRaf, tick]);

  // Cleanup Howl and object URLs
  useEffect(() => {
    return () => {
      stopRaf();
      if (howlRef.current) {
        howlRef.current.unload();
      }
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, [stopRaf]);

  const handleTextChange = useCallback((newText: string) => { setText(newText); }, []);
  const handlePdfChange = useCallback((newPdfFile: File | null) => { setPdfFile(newPdfFile); }, []);

  const handlePlayPause = useCallback(() => {
    const howl = howlRef.current;
    if (!howl || !audioReady) return;
    if (isPlaying) { howl.pause(); } else { howl.play(); }
  }, [audioReady, isPlaying]);

  const handlePreviewSliderChange = useCallback((value: number[]) => {
    setIsSeekingPreview(true);
    setAudioCurrentTime(value[0]);
  }, []);

  const handlePreviewSliderCommit = useCallback((value: number[]) => {
    const howl = howlRef.current;
    if (!howl) return;
    howl.seek(value[0]);
    setAudioCurrentTime(value[0]);
    setIsSeekingPreview(false);
    if (isPlaying) {
      stopRaf();
      rafRef.current = requestAnimationFrame(tick);
    }
  }, [isPlaying, stopRaf, tick]);

  const handleBack = useCallback(() => {
    router.push('/');
  }, [router]);

  const handleGenerateStreaming = useCallback(async () => {
    await startGeneration({
      speakerFile: uploadedAudioFile as File,
      text,
      pdfFile: pdfFile || undefined
    });
  }, [uploadedAudioFile, text, pdfFile, startGeneration]);

  const handleCleanup = useCallback(async () => {
    if (sessionId) {
      try {
        await cleanupSession(sessionId);
      } catch (error) {
        logger.error('Cleanup error:', error);
      }
    }

    resetSession();
    handleAudioFileChange(null);
    setText('');
    setPdfFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [sessionId, handleAudioFileChange, resetSession]);

  return (
    <div className="min-h-screen bg-primary-lighter dark:bg-gray-900 relative overflow-hidden transition-colors duration-300">

      {/* Background Elements PNG - Preserved aspect ratio, no cropping */}

      {/* Top Left - Horizontal Large */}
      <div className="absolute -top-32 -left-40 w-[850px] h-[850px] opacity-35 saturate-150 brightness-90 blur-[2px] pointer-events-none">
        <Image
          src="/icons/bg-element.png"
          alt=""
          width={850}
          height={850}
          className="w-full h-full object-contain"
          style={{ filter: "blur(1px)" }}
        />
      </div>

      {/* Bottom Right - Vertical Extra Large */}
      <div className="absolute -bottom-56 -right-32 w-[900px] h-[900px] opacity-40 saturate-150 brightness-90 blur-[2px] pointer-events-none">
        <Image
          src="/icons/bg-element.png"
          alt=""
          width={900}
          height={900}
          className="w-full h-full object-contain rotate-180"
          style={{ filter: "blur(1px)" }}
        />
      </div>

      {/* Top Right - Diagonal Medium */}
      <div className="absolute -top-24 -right-24 w-[600px] h-[600px] opacity-30 saturate-150 brightness-90 blur-[1.5px] pointer-events-none">
        <Image
          src="/icons/bg-element.png"
          alt=""
          width={600}
          height={600}
          className="w-full h-full object-contain rotate-45"
          style={{ filter: "blur(0.5px)" }}
        />
      </div>

      {/* Middle Left - Vertical Medium */}
      <div className="absolute top-1/3 -left-24 w-[650px] h-[650px] opacity-28 saturate-150 brightness-90 blur-[2px] pointer-events-none">
        <Image
          src="/icons/bg-element.png"
          alt=""
          width={650}
          height={650}
          className="w-full h-full object-contain -rotate-12"
          style={{ filter: "blur(1px)" }}
        />
      </div>

      {/* Center Top - Horizontal Small */}
      <div className="absolute top-20 left-1/3 w-[500px] h-[500px] opacity-22 saturate-150 brightness-90 blur-[1.5px] pointer-events-none">
        <Image
          src="/icons/bg-element.png"
          alt=""
          width={500}
          height={500}
          className="w-full h-full object-contain rotate-12"
          style={{ filter: "blur(1px)" }}
        />
      </div>

      {/* Bottom Left - Diagonal Small */}
      <div className="absolute bottom-32 left-16 w-[400px] h-[400px] opacity-25 saturate-150 brightness-90 blur-[1.5px] pointer-events-none">
        <Image
          src="/icons/bg-element.png"
          alt=""
          width={400}
          height={400}
          className="w-full h-full object-contain -rotate-45"
          style={{ filter: "blur(0.5px)" }}
        />
      </div>

      {/* Middle Right - Horizontal Medium */}
      <div className="absolute top-1/2 -right-32 w-[700px] h-[700px] opacity-30 saturate-150 brightness-90 blur-[2px] pointer-events-none">
        <Image
          src="/icons/bg-element.png"
          alt=""
          width={700}
          height={700}
          className="w-full h-full object-contain rotate-90"
          style={{ filter: "blur(1px)" }}
        />
      </div>

      {/* Center Bottom - Small Square */}
      <div className="absolute bottom-48 right-1/4 w-[300px] h-[300px] opacity-20 saturate-150 brightness-90 blur-[1.5px] pointer-events-none">
        <Image
          src="/icons/bg-element.png"
          alt=""
          width={300}
          height={300}
          className="w-full h-full object-contain rotate-180"
          style={{ filter: "blur(1px)" }}
        />
      </div>

      {/* Overlay untuk smoothing tambahan */}
      <div className="absolute inset-0 bg-primary-lighter/10 dark:bg-gray-900/10 backdrop-blur-[0.5px]" />

      <div className="relative z-10 container mx-auto px-4 py-8 max-w-4xl">
        <Header />

        <button
          onClick={handleBack}
          className="mt-4 flex items-center gap-2 text-primary-dark dark:text-gray-100 hover:text-primary dark:hover:text-gray-300 transition-colors duration-200"
          aria-label="Kembali ke halaman utama"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span className="font-medium">Kembali</span>
        </button>

        <div className="mt-8">
          {sessionId && chunks.length > 0 ? (
            <AudioChunkList
              sessionId={sessionId}
              chunks={chunks}
              onCleanup={handleCleanup}
            />
          ) : (
            <div className="space-y-6">
              {/* Upload Voice Reference Section */}
              <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-md rounded-2xl shadow-md p-6 transition-colors duration-300">
                <h2 className="text-lg font-semibold text-primary-dark dark:text-gray-100 mb-4">
                  1. Upload Sampel Suara
                </h2>
                <label
                  htmlFor="audio-upload"
                  className="block cursor-pointer"
                >
                  <div className="bg-primary-lighter/50 rounded-xl p-8 h-[180px] flex flex-col items-center justify-center transition-all duration-300 hover:bg-primary-lighter/70 border-2 border-dashed border-primary-dark/20 hover:border-primary-dark/40">
                    <div className="w-12 h-12 bg-primary-dark rounded-full flex items-center justify-center mb-3">
                      <Image
                        src="/icons/upload-white.svg"
                        alt="Upload"
                        width={24}
                        height={24}
                        className="w-6 h-6"
                      />
                    </div>
                    <p className="text-sm font-medium text-primary-dark mb-1">
                      {uploadedAudioFile ? formatFileName(uploadedAudioFile.name) : 'Klik atau seret file audio'}
                    </p>
                    <p className="text-xs font-normal text-primary-dark/60">
                      (Max 10 mb, format: wav, mp3)
                    </p>
                  </div>
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".mp3,.wav"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const allowedExts = ['mp3', 'wav'];
                      const ext = file.name.split('.').pop()?.toLowerCase();
                      if (allowedExts.includes(ext || '')) {
                        handleAudioFileChange(file);
                      } else {
                        setErrorMessage('Format file tidak didukung. Gunakan MP3 atau WAV');
                      }
                    }
                  }}
                  className="hidden"
                  id="audio-upload"
                />

                {/* Audio Preview with Howler + Radix Slider */}
                {uploadedAudioFile && (
                  <div className="mt-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md rounded-2xl px-5 py-4 border border-primary-dark/10 dark:border-gray-600/30 hover:border-primary-dark/25 shadow-sm transition-all">
                    <div className="flex items-center gap-4">
                      {/* Play/Pause */}
                      <button
                        onClick={handlePlayPause}
                        disabled={!audioReady}
                        aria-label={isPlaying ? 'Pause' : 'Play'}
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-white transition-all duration-200 flex-shrink-0 shadow-sm ${
                          !audioReady ? 'bg-gray-400 dark:bg-gray-600 opacity-60 cursor-not-allowed' : 'bg-primary-dark dark:bg-primary hover:scale-105 hover:shadow-md active:scale-95'
                        }`}
                      >
                        <FontAwesomeIcon icon={isPlaying ? faPause : faPlay} className="w-3.5 h-3.5 ml-0.5" />
                      </button>

                      {/* Slider + labels */}
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex justify-between text-xs font-medium text-primary-dark/70 dark:text-gray-400">
                          <span>{formatFileName(uploadedAudioFile.name)}</span>
                          <span className="tabular-nums">
                            {audioReady ? `${fmtTime(audioCurrentTime)} / ${fmtTime(audioDuration)}` : 'Memuat...'}
                          </span>
                        </div>
                        <RadixSlider.Root
                          className="relative flex items-center select-none touch-none w-full h-5"
                          min={0}
                          max={audioDuration > 0 ? audioDuration : 1}
                          step={0.05}
                          value={[audioCurrentTime]}
                          disabled={!audioReady}
                          onValueChange={handlePreviewSliderChange}
                          onValueCommit={handlePreviewSliderCommit}
                          aria-label="Preview audio progress"
                        >
                          <RadixSlider.Track className="bg-gray-200 dark:bg-gray-700 relative grow rounded-full h-1.5">
                            <RadixSlider.Range className="absolute bg-primary-dark dark:bg-primary rounded-full h-full" />
                          </RadixSlider.Track>
                          <RadixSlider.Thumb
                            className={`block w-4 h-4 bg-white dark:bg-gray-100 shadow-md rounded-full border-2 border-primary-dark dark:border-primary outline-none transition-transform duration-100 ${
                              audioReady ? 'hover:scale-125 cursor-pointer' : 'opacity-0 cursor-not-allowed'
                            }`}
                          />
                        </RadixSlider.Root>
                      </div>

                      {/* Remove button */}
                      <button
                        onClick={() => {
                          handleAudioFileChange(null);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="text-red-500 hover:text-red-700 font-medium text-sm flex-shrink-0 transition-colors"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <TextInputSection
                onGenerateClick={handleGenerateStreaming}
                uploadedAudioFile={uploadedAudioFile}
                onTextChange={handleTextChange}
                onPdfChange={handlePdfChange}
                isProcessing={isGenerating}
              />

            </div>
          )}

          {/* Server Log Section - Persistent visibility toggle */}
          {SHOW_TERMINAL_LOG && (serverLogs.length > 0 || isGenerating) && (
            <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-md rounded-2xl shadow-md p-6 border border-primary-dark/10 dark:border-gray-700/30 mt-8 transition-colors duration-300">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-primary-dark dark:text-gray-300 uppercase tracking-wider flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  Terminal Output
                </h2>
                <span className="text-[10px] text-primary-dark/50 dark:text-gray-500 font-mono">system.log</span>
              </div>
              <div className="bg-primary-dark/5 dark:bg-black/40 rounded-xl p-4 font-mono text-xs h-[180px] overflow-y-auto space-y-2 custom-scrollbar border border-primary-dark/5 dark:border-white/5">
                {serverLogs.map((log, idx) => (
                  <div key={idx} className={log.type === 'success' ? 'text-green-600 dark:text-green-400' : log.type === 'error' ? 'text-red-600 dark:text-red-400' : 'text-primary-dark dark:text-blue-400'}>
                    <span className="opacity-50 mr-2">[{log.timestamp}]</span>
                    {log.msg}
                  </div>
                ))}
                {isGenerating && (
                  <div className="text-primary-dark/40 dark:text-gray-500 animate-pulse mt-2">
                    Processing next chunk...
                  </div>
                )}
              </div>
            </div>
          )}

          {errorMessage && (
            <ErrorModal
              title="Error"
              message={errorMessage}
              onClose={clearError}
            />
          )}

          {/* Streaming Progress */}
          {isGenerating && streamingProgress && (
            <div className="mt-6 bg-white/60 dark:bg-gray-800/60 backdrop-blur-md rounded-2xl shadow-md p-6 transition-colors duration-300">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 animate-spin flex-shrink-0">
                  <Image
                    src="/icons/ic-load.svg"
                    alt="Loading"
                    width={48}
                    height={48}
                    className="w-full h-full"
                  />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-primary-dark dark:text-gray-100 mb-1">
                    Memproses...
                  </h3>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mb-1">
                    <div
                      className="bg-primary-dark h-2.5 rounded-full transition-all duration-300"
                      style={{ width: `${(streamingProgress.current / streamingProgress.total) * 100}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {streamingProgress.current} / {streamingProgress.total} chunks selesai
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GenerateTemplate;
