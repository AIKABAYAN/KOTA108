"use client";

import React, { useState, useRef, useCallback, useEffect } from 'react';
import Image from 'next/image';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlay, faPause, faDownload } from '@fortawesome/free-solid-svg-icons';
import { useRouter } from 'next/navigation';
import Header from '@/components/organisms/landing/Header';
import TextInputSection from '@/components/organisms/generate/TextInputSection';
import AudioChunkList from '@/components/organisms/generate/AudioChunkList';
import ErrorModal from '@/components/molecules/ErrorModal';
import { cleanupSession } from '@/services/tts/cleanupSession';
import type { ChunkInfo } from '@/plugins/types/domainTypes';
import { formatFileName } from '@/plugins/utils/format';
import { logger } from '@/plugins/utils/logger';

const HomePage = () => {
  const [uploadedAudioFile, setUploadedAudioFile] = useState<File | null>(null);
  const [text, setText] = useState<string>('');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [chunks, setChunks] = useState<ChunkInfo[]>([]);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Streaming state
  const [streamingProgress, setStreamingProgress] = useState<{ current: number; total: number } | null>(null);
  const [totalChunks, setTotalChunks] = useState<number>(0);
  const [serverLogs, setServerLogs] = useState<{msg: string, type: 'info' | 'success' | 'error'}[]>([]);

  // Audio preview state
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioCurrentTime, setAudioCurrentTime] = useState('0:00');
  const [audioDuration, setAudioDuration] = useState('0:00');
  const [audioReady, setAudioReady] = useState(false);

  const router = useRouter();

  // Cleanup audio preview URL when file changes
  useEffect(() => {
    return () => {
      if (audioPreviewUrl) {
        URL.revokeObjectURL(audioPreviewUrl);
      }
    };
  }, [audioPreviewUrl]);

  const handleTextChange = useCallback((newText: string) => {
    setText(newText);
  }, []);

  const handlePdfChange = useCallback((newPdfFile: File | null) => {
    setPdfFile(newPdfFile);
  }, []);

  const handleAudioFileChange = useCallback((file: File | null) => {
    // Cleanup old preview URL
    if (audioPreviewUrl) {
      URL.revokeObjectURL(audioPreviewUrl);
    }

    setUploadedAudioFile(file);

    if (file) {
      setAudioPreviewUrl(URL.createObjectURL(file));
      setIsPlaying(false);
      setAudioProgress(0);
      setAudioCurrentTime('0:00');
      setAudioDuration('0:00');
      setAudioReady(false);
    } else {
      setAudioPreviewUrl(null);
      setIsPlaying(false);
      setAudioProgress(0);
      setAudioCurrentTime('0:00');
      setAudioDuration('0:00');
      setAudioReady(false);
    }
  }, [audioPreviewUrl]);

  const handlePlayPause = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !audioReady) return;

    try {
      if (audio.paused) {
        await audio.play();
      } else {
        audio.pause();
      }
    } catch (error) {
      console.error('Play error:', error);
    }
  }, [audioReady]);

  const handleAudioTimeUpdate = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const c = audio.currentTime;
    const d = audio.duration;

    if (isFinite(d) && d > 0) {
      const minutes = Math.floor(c / 60);
      const seconds = Math.floor(c % 60);
      setAudioCurrentTime(`${minutes}:${seconds.toString().padStart(2, '0')}`);
      setAudioProgress((c / d) * 100);
    }
  }, []);

  const handleAudioLoadedMetadata = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const d = audio.duration;
    if (isFinite(d) && d > 0) {
      const minutes = Math.floor(d / 60);
      const seconds = Math.floor(d % 60);
      setAudioDuration(`${minutes}:${seconds.toString().padStart(2, '0')}`);
      setAudioReady(true);
    }
  }, []);

  const handleAudioEnded = useCallback(() => {
    setIsPlaying(false);
    setAudioProgress(0);
    setAudioCurrentTime('0:00');
  }, []);

  const handleAudioPlay = useCallback(() => {
    setIsPlaying(true);
  }, []);

  const handleAudioPause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const handleProgressClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    audio.currentTime = percentage * audio.duration;
  }, []);

  const handleBack = useCallback(() => {
    router.push('/');
  }, [router]);

  const handleGenerateAsync = useCallback(async () => {
    if (!uploadedAudioFile) {
      setErrorMessage('Silakan upload sampel suara terlebih dahulu.');
      return;
    }

    if (!text?.trim() && !pdfFile) {
      setErrorMessage('Masukkan teks atau upload PDF terlebih dahulu.');
      return;
    }

    setErrorMessage('');
    setIsGenerating(true);
    setStreamingProgress(null);
    setTotalChunks(0);
    setChunks([]);
    setSessionId(null);
    setServerLogs([{ msg: '🔄 Mengirim task ke server...', type: 'info' }]);

    try {
      const formData = new FormData();
      formData.append('speaker_file', uploadedAudioFile);
      formData.append('language', 'en');
      formData.append('text', text.trim());
      if (pdfFile) formData.append('pdf_file', pdfFile);

      const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL || '';
      // 1. Kirim Task
      const response = await fetch(`${baseUrl}/api/v1/tts/task`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Gagal membuat task di server');
      
      const { session_id, total_chunks } = await response.json();
      setSessionId(session_id);
      setTotalChunks(total_chunks);
      setStreamingProgress({ current: 0, total: total_chunks });
      setServerLogs(prev => [...prev, { msg: `✅ Task diterima! Session: ${session_id}`, type: 'success' }]);

      // 2. Polling Status
      let isDone = false;
      let lastCurrent = 0;
      
      while (!isDone) {
        // Tunggu 2 detik antar polling
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const statusRes = await fetch(`${baseUrl}/api/v1/tts/task/${session_id}`);
        if (!statusRes.ok) break;
        
        const data = await statusRes.json();
        
        if (data.current > lastCurrent) {
          setServerLogs(prev => [...prev, { msg: `🔊 Sedang memproses: ${data.current}/${data.total} bagian selesai`, type: 'info' }]);
          lastCurrent = data.current;
        }

        setStreamingProgress({ current: data.current, total: data.total });

        if (data.status === 'completed') {
          setChunks(data.chunks);
          setServerLogs(prev => [...prev, { msg: '🏁 Semua proses selesai (Async)!', type: 'success' }]);
          isDone = true;
        } else if (data.status === 'failed') {
          throw new Error(data.error || 'Proses di server gagal');
        }
      }

      setIsGenerating(false);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Generate failed');
      setIsGenerating(false);
      setServerLogs(prev => [...prev, { msg: `❌ Error: ${error instanceof Error ? error.message : 'Unknown'}`, type: 'error' }]);
    }
  }, [uploadedAudioFile, text, pdfFile]);

  const handleCleanup = useCallback(async () => {
    if (sessionId) {
      try {
        await cleanupSession(sessionId);
      } catch (error) {
        logger.error('Cleanup error:', error);
      }
    }

    setSessionId(null);
    setChunks([]);
    setStreamingProgress(null);
    setTotalChunks(0);
    handleAudioFileChange(null);
    setText('');
    setPdfFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [sessionId, handleAudioFileChange]);

  const clearError = useCallback(() => {
    setErrorMessage('');
  }, []);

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

        <div className="mt-8 space-y-8">
          <div className="space-y-6">
            {/* 1. Upload Sampel Suara */}
            <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-md rounded-2xl shadow-md p-6 transition-colors duration-300">
              <h2 className="text-lg font-semibold text-primary-dark dark:text-gray-100 mb-4">
                1. Upload Sampel Suara
              </h2>
              <label htmlFor="audio-upload" className="block cursor-pointer">
                <div className="bg-primary-lighter/50 rounded-xl p-8 h-[180px] flex flex-col items-center justify-center transition-all duration-300 hover:bg-primary-lighter/70 border-2 border-dashed border-primary-dark/20 hover:border-primary-dark/40">
                  <div className="w-12 h-12 bg-primary-dark rounded-full flex items-center justify-center mb-3">
                    <Image src="/icons/upload-white.svg" alt="Upload" width={24} height={24} className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-medium text-primary-dark mb-1">
                    {uploadedAudioFile ? formatFileName(uploadedAudioFile.name) : 'Klik atau seret file audio'}
                  </p>
                  <p className="text-xs font-normal text-primary-dark/60">(Max 10 mb, format: wav, mp3, m4a, flac)</p>
                </div>
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleAudioFileChange(file);
                }}
                className="hidden"
                id="audio-upload"
              />

              {uploadedAudioFile && audioPreviewUrl && (
                <div className="mt-4 bg-primary-lighter/30 dark:bg-gray-700/30 rounded-xl p-4 border border-primary-dark/10 dark:border-gray-600/30">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handlePlayPause}
                      disabled={!audioReady}
                      className={`w-10 h-10 bg-primary-dark dark:bg-primary rounded-full flex items-center justify-center text-white ${
                        !audioReady ? 'opacity-50 cursor-not-allowed' : 'hover:bg-primary-dark/90'
                      }`}
                    >
                      <FontAwesomeIcon icon={isPlaying ? faPause : faPlay} className="w-3 h-3" />
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between text-xs text-primary-dark dark:text-gray-300 font-medium mb-1">
                        <span className="truncate">{formatFileName(uploadedAudioFile.name)}</span>
                        <span>{audioReady ? `${audioCurrentTime} / ${audioDuration}` : 'Loading...'}</span>
                      </div>
                      <div onClick={handleProgressClick} className="h-2 bg-gray-200 dark:bg-gray-600 rounded-full cursor-pointer">
                        <div className="h-full bg-primary-dark dark:bg-primary" style={{ width: `${audioProgress}%` }} />
                      </div>
                    </div>
                    <button onClick={() => { handleAudioFileChange(null); if (fileInputRef.current) fileInputRef.current.value = ''; }} className="text-red-500 hover:text-red-700 text-sm">Hapus</button>
                  </div>
                  <audio ref={audioRef} src={audioPreviewUrl} onTimeUpdate={handleAudioTimeUpdate} onLoadedMetadata={handleAudioLoadedMetadata} onPlay={handleAudioPlay} onPause={handleAudioPause} onEnded={handleAudioEnded} className="hidden" preload="metadata" />
                </div>
              )}
            </div>

            {/* 2. Text Input Section */}
            <TextInputSection
              onGenerateClick={handleGenerateAsync}
              uploadedAudioFile={uploadedAudioFile}
              onTextChange={handleTextChange}
              onPdfChange={handlePdfChange}
              isProcessing={isGenerating}
            />
            {/* 3. Server Log Section */}
            {(serverLogs.length > 0 || isGenerating) && (
              <div className="bg-gray-900/90 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-gray-700/50">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    Server Logs
                  </h2>
                  {sessionId && !isGenerating && (
                    <button
                      onClick={async () => {
                        try {
                          const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL || '';
                          const mergeUrl = `${baseUrl}/api/v1/tts/audio/merge/${sessionId}`;
                          const response = await fetch(mergeUrl);
                          const blob = await response.blob();
                          const url = window.URL.createObjectURL(blob);
                          const link = document.createElement('a');
                          link.href = url;
                          link.download = `full_audio_${sessionId.substring(0,8)}.wav`;
                          document.body.appendChild(link);
                          link.click();
                          document.body.removeChild(link);
                        } catch (e) { alert('Download gagal'); }
                      }}
                      className="text-xs bg-primary-dark hover:bg-primary text-white px-3 py-1.5 rounded-lg flex items-center gap-2 transition-all"
                    >
                      <FontAwesomeIcon icon={faDownload} className="w-3 h-3" />
                      Download Hasil Akhir
                    </button>
                  )}
                </div>
                <div className="bg-black/50 rounded-xl p-4 font-mono text-xs h-[200px] overflow-y-auto space-y-2 custom-scrollbar">
                  {serverLogs.map((log, idx) => (
                    <div key={idx} className={log.type === 'success' ? 'text-green-400' : log.type === 'error' ? 'text-red-400' : 'text-blue-400'}>
                      <span className="opacity-50 mr-2">[{new Date().toLocaleTimeString()}]</span>
                      {log.msg}
                    </div>
                  ))}
                  {isGenerating && (
                    <div className="text-gray-500 animate-pulse">
                      <span className="opacity-50 mr-2">[{new Date().toLocaleTimeString()}]</span>
                      Menunggu respon server...
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Hasil Audio (Pindah ke bawah server log) */}
            {sessionId && chunks.length > 0 && (
              <div className="animate-in fade-in slide-in-from-top-4 duration-500 mt-6">
                <AudioChunkList
                  sessionId={sessionId}
                  chunks={chunks}
                  onCleanup={handleCleanup}
                />
              </div>
            )}
          </div>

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

export default HomePage;
