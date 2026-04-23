'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';

interface AudioResultSectionProps {
  audioFile: File | null;
  onRegenerate: () => void;
}

const AudioResultSection: React.FC<AudioResultSectionProps> = ({ audioFile, onRegenerate }) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState<string>('0:00');
  const [currentTime, setCurrentTime] = useState<string>('0:00');
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [audioUrl, setAudioUrl] = useState<string>(() => 
    audioFile ? URL.createObjectURL(audioFile) : ''
  );

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleLoadedMetadata = () => {
      const minutes = Math.floor(audio.duration / 60);
      const seconds = Math.floor(audio.duration % 60);
      setDuration(`${minutes}:${seconds.toString().padStart(2, '0')}`);
    };

    const handleTimeUpdate = () => {
      const minutes = Math.floor(audio.currentTime / 60);
      const seconds = Math.floor(audio.currentTime % 60);
      setCurrentTime(`${minutes}:${seconds.toString().padStart(2, '0')}`);
      setProgress((audio.currentTime / audio.duration) * 100);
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

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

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

  const handleDownload = () => {
    if (!audioFile) return;

    setIsDownloading(true);
    
    const url = URL.createObjectURL(audioFile);
    const link = document.createElement('a');
    link.href = url;
    link.download = audioFile.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setIsDownloading(false);
  };

  const formatFileName = (name: string) => {
    return name.length > 30 ? name.substring(0, 27) + '...' : name;
  };

  return (
    <div className="space-y-6">
      {/* Card Hasil Generate */}
      <div className="bg-white/60 backdrop-blur-md rounded-2xl shadow-md p-6">
        <h2 className="text-lg font-semibold text-primary-dark mb-6 text-center">
          Suara Berhasil Dibuat
        </h2>

        {/* Audio Player Card */}
        <div className="bg-primary-lighter/50 rounded-xl p-6 mb-6">
          <div className="flex items-center gap-4 mb-4">
            {/* Play/Pause Button */}
            <button 
              onClick={handlePlayPause}
              className="w-14 h-14 bg-primary-dark rounded-full flex items-center justify-center hover:bg-primary transition-all duration-300 transform hover:scale-110 flex-shrink-0"
              title={isPlaying ? 'Pause' : 'Play'}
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
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-sm font-medium text-primary-dark min-w-[30px]">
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
                <span className="text-sm font-medium text-primary-dark min-w-[30px] text-right">
                  {duration}
                </span>
              </div>
              <p className="text-sm font-semibold text-primary-dark truncate">
                {audioFile ? formatFileName(audioFile.name) : 'Audio File'}
              </p>
            </div>
          </div>

          {/* Hidden Audio Element */}
          <audio
            ref={audioRef}
            src={audioUrl}
            className="hidden"
          />
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Buat Ulang Suara Button */}
          <button
            onClick={onRegenerate}
            className="bg-primary-dark hover:bg-primary-dark/90 text-white font-semibold py-3 rounded-lg transition-all duration-300 hover:shadow-lg transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <Image
              src="/icons/ic-load.svg"
              alt="Reload"
              width={20}
              height={20}
              className="w-5 h-5"
            />
            Buat Ulang Suara
          </button>

          {/* Download Button */}
          <button
            onClick={handleDownload}
            disabled={isDownloading}
            className={`font-semibold py-3 rounded-lg transition-all duration-300 transform flex items-center justify-center gap-2 ${
              isDownloading
                ? 'bg-primary-dark/50 text-white/70 cursor-not-allowed'
                : 'bg-primary-dark hover:bg-primary-dark/90 text-white hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]'
            }`}
          >
            <Image
              src="/icons/ic-download.svg"
              alt="Download"
              width={20}
              height={20}
              className="w-5 h-5"
            />
            {isDownloading ? 'Mengunduh...' : 'Download'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AudioResultSection;