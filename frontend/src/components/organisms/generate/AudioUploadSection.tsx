"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { useUploadSpeaker } from '@/plugins/hooks/speaker/useUploadSpeaker';

interface AudioUploadSectionProps {
  onFileUpload?: (file: File, speakerId?: string) => void;
  onUploadComplete?: (speakerId: string) => void;
}

const AudioUploadSection: React.FC<AudioUploadSectionProps> = ({ onFileUpload, onUploadComplete }) => {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [audioUrl, setAudioUrl] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState<string>('0:00');
  const [currentTime, setCurrentTime] = useState<string>('0:00');
  const [progress, setProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [speakerId, setSpeakerId] = useState<string | undefined>(undefined);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const uploadSpeakerMutation = useUploadSpeaker();

  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB dalam bytes

  const validateAndSetFile = (file: File | undefined) => {
    if (!file) return;

    // Validasi ukuran file
    if (file.size > MAX_FILE_SIZE) {
      setErrorMessage('Ukuran file melebihi 10 MB. Silakan pilih file yang lebih kecil.');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    // File valid, set ke state
    setUploadedFile(file);
    setErrorMessage('');

    // Create preview URL
    const url = URL.createObjectURL(file);
    setAudioUrl(url);

    onFileUpload?.(file);
  };

  const setupAudioListeners = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleLoadedMetadata = () => {
      const mins = Math.floor(audio.duration / 60);
      const secs = Math.floor(audio.duration % 60);
      setDuration(`${mins}:${secs.toString().padStart(2, '0')}`);
    };

    const handleTimeUpdate = () => {
      const mins = Math.floor(audio.currentTime / 60);
      const secs = Math.floor(audio.currentTime % 60);
      setCurrentTime(`${mins}:${secs.toString().padStart(2, '0')}`);
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => {
      setIsPlaying(false);
      setProgress(0);
      setCurrentTime('0:00');
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);

    // Jika metadata sudah loaded
    if (audio.readyState >= 1) {
      handleLoadedMetadata();
    }

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  // Setup listeners saat audioUrl berubah
  useEffect(() => {
    if (!audioUrl) return;

    // Small delay untuk memastikan audio element sudah ter-render
    const timeoutId = setTimeout(() => {
      const cleanup = setupAudioListeners();
      return cleanup;
    }, 100);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [audioUrl, setupAudioListeners]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    validateAndSetFile(file);
  };

  const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    validateAndSetFile(file);
  };

  const handleDragOver = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
  };

  const handlePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      audio.play().catch(err => console.error('Error playing audio:', err));
    } else {
      audio.pause();
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio) return;

    const progressBar = e.currentTarget;
    const rect = progressBar.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    audio.currentTime = percentage * audio.duration;
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
    setSpeakerId(undefined);
    setErrorMessage('');
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl('');
    }
    setIsPlaying(false);
    setDuration('0:00');
    setCurrentTime('0:00');
    setProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const closeErrorMessage = () => {
    setErrorMessage('');
  };

  const formatFileName = (name: string) => {
    return name.length > 30 ? name.substring(0, 27) + '...' : name;
  };

  const handleUploadToBackend = async () => {
    if (!uploadedFile) return;

    setIsUploading(true);
    setErrorMessage('');

    try {
      const result = await uploadSpeakerMutation.mutateAsync({ 
        file: uploadedFile, 
        cleanAudio: true 
      });
      
      setSpeakerId(result.speaker_id);
      onUploadComplete?.(result.speaker_id);
      onFileUpload?.(uploadedFile, result.speaker_id);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Upload gagal');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-md rounded-2xl shadow-md p-6 mb-6 transition-colors duration-300">
      <h2 className="text-lg font-semibold text-primary-dark dark:text-gray-100 mb-4">
        Unggah Sampel Suara
      </h2>

      {!uploadedFile ? (
        // Tampilan sebelum upload (default)
        <label
          htmlFor="audio-upload"
          className="block cursor-pointer"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
        >
          <div className="bg-primary-lighter/50 rounded-xl p-12 h-[250px] flex flex-col items-center justify-center transition-all duration-300 hover:bg-primary-lighter/70">
            {/* Icon Upload - Lingkaran */}
            <div className="w-14 h-14 bg-primary-dark rounded-full flex items-center justify-center mb-4 transform transition-transform duration-300 hover:scale-110">
              <Image
                src="/icons/upload-white.svg"
                alt="Upload"
                width={28}
                height={28}
                className="w-7 h-7"
              />
            </div>

            <p className="text-sm font-medium text-primary-dark mb-1 transition-colors duration-300">
              Klik atau seret file audio
            </p>
            <p className="text-xs font-normal text-primary-dark/60">
              (Max 10 mb)
            </p>
          </div>
        </label>
      ) : (
        // Tampilan setelah file berhasil diupload dengan audio player
        <div className="bg-primary-lighter/50 rounded-xl p-6 relative">
          {/* Audio Player Card */}
          <div className="flex items-center gap-4 mb-6 pr-10">
            {/* Play/Pause Button */}
            <button
              onClick={handlePlayPause}
              className="w-14 h-14 bg-primary-dark rounded-full flex items-center justify-center hover:bg-primary transition-all duration-300 transform hover:scale-110 flex-shrink-0"
              title={isPlaying ? 'Pause' : 'Play'}
              disabled={isUploading}
            >
              {isPlaying ? (
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                </svg>
              ) : (
                <svg className="w-6 h-6 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>

            {/* Audio Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm font-medium text-primary-dark flex-shrink-0">
                  {currentTime}
                </span>
                <div
                  onClick={handleProgressClick}
                  className="flex-1 h-1.5 bg-primary-dark/20 rounded-full overflow-hidden cursor-pointer hover:h-2 transition-all duration-200"
                >
                  <div
                    className="h-full bg-primary-dark transition-all duration-100"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span className="text-sm font-medium text-primary-dark flex-shrink-0">
                  {duration}
                </span>
              </div>
              <p className="text-sm font-semibold text-primary-dark truncate">
                {uploadedFile ? formatFileName(uploadedFile.name) : 'Audio File'}
              </p>
            </div>
          </div>

          {/* Icon Check dan Nama File */}
          <div className="animate-fade-in-scale flex flex-col items-center">
            <div className="w-16 h-16 mb-3 flex items-center justify-center animate-check-bounce">
              <Image
                src="/icons/ic-check.svg"
                alt="Success"
                width={64}
                height={64}
                className="w-full h-full object-contain"
              />
            </div>

            <p className="text-base font-semibold text-primary-dark text-center">
              {uploadedFile.name}
            </p>

            {/* Upload Status */}
            {speakerId ? (
              <p className="text-xs font-medium text-green-600 dark:text-green-400 mt-2">
                ✓ Speaker uploaded: {speakerId}
              </p>
            ) : (
              <button
                onClick={handleUploadToBackend}
                disabled={isUploading}
                className={`mt-3 text-xs font-semibold px-4 py-2 rounded-full transition-all duration-300 ${
                  isUploading
                    ? 'bg-primary-dark/50 text-white/70 cursor-not-allowed'
                    : 'bg-primary-dark hover:bg-primary text-white hover:shadow-lg transform hover:scale-105'
                }`}
              >
                {isUploading ? '⏳ Uploading...' : '🚀 Upload ke Backend'}
              </button>
            )}
          </div>

          {/* Tombol X untuk remove file */}
          <button
            onClick={handleRemoveFile}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-primary-dark/80 hover:bg-primary-dark text-white flex items-center justify-center transition-all duration-200 hover:scale-110 text-xl leading-none"
            title="Hapus file"
            disabled={isUploading}
          >
            ×
          </button>

          {/* Audio Element - preload metadata */}
          <audio
            ref={audioRef}
            src={audioUrl}
            preload="metadata"
          />
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileUpload}
        className="hidden"
        id="audio-upload"
        disabled={isUploading}
      />

      {/* Error Message Popup */}
      {errorMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md animate-fade-in rounded-2xl">
          <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md mx-4 animate-fade-in-scale">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center flex-shrink-0">
                <svg className="w-7 h-7 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-primary-dark mb-2">
                  Error
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {errorMessage}
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                onClick={closeErrorMessage}
                className="bg-primary-dark hover:bg-primary text-white font-semibold px-8 py-3 rounded-full transition-all duration-300 hover:shadow-xl transform hover:scale-105 active:scale-95"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AudioUploadSection;

