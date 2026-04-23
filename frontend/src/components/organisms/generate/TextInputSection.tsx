"use client";

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import ErrorModal from '@/components/molecules/ErrorModal';
import { MAX_FILE_SIZE_PDF } from '@/plugins/utils/constants';

interface TextInputSectionProps {
  onGenerateClick: () => void;
  uploadedAudioFile: File | null;
  onTextChange?: (text: string) => void;
  onPdfChange?: (file: File | null) => void;
  isProcessing?: boolean;
}

const TextInputSection: React.FC<TextInputSectionProps> = ({
  onGenerateClick,
  uploadedAudioFile,
  onTextChange,
  onPdfChange,
  isProcessing = false
}) => {
  const [text, setText] = useState('');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateAndSetFile = (file: File | undefined) => {
    if (!file) return;

    if (file.size > MAX_FILE_SIZE_PDF) {
      setErrorMessage('Ukuran file melebihi 10 MB. Silakan pilih file yang lebih kecil.');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    setPdfFile(file);
    setErrorMessage('');
    setShowWarning(false);

    const url = URL.createObjectURL(file);
    setPdfUrl(url);

    onPdfChange?.(file);
  };

  const handlePdfUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    validateAndSetFile(file);
  };

  const handleRemoveFile = () => {
    setPdfFile(null);
    setErrorMessage('');
    setShowPdfPreview(false);
    if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl);
      setPdfUrl('');
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onPdfChange?.(null);
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    setText(newText);
    onTextChange?.(newText);
  };

  const canGenerate = uploadedAudioFile && (text.trim() || pdfFile);

  const handleGenerateClick = () => {
    if (!uploadedAudioFile) {
      setShowWarning(true);
      return;
    }

    if (!text.trim() && !pdfFile) {
      setShowWarning(true);
      return;
    }

    setShowWarning(false);
    onGenerateClick();
  };

  return (
    <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-md rounded-2xl shadow-md p-6 transition-colors duration-300">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
        <div className="flex flex-col">
          <h2 className="text-lg font-semibold text-primary-dark dark:text-gray-100 mb-4">
            2. Masukkan Teks
          </h2>
          <div className="bg-primary-lighter/50 dark:bg-gray-700/50 rounded-xl p-4 h-[280px] transition-colors duration-300">
            <textarea
              value={text}
              onChange={handleTextChange}
              placeholder="Masukkan Teks Disini...."
              className="w-full h-full bg-transparent border-none outline-none resize-none text-primary-dark dark:text-gray-200 placeholder-primary-dark/50 dark:placeholder-gray-400 text-sm font-normal"
              maxLength={1000}
              aria-label="Input teks untuk diubah menjadi suara"
            />
          </div>
        </div>

        <div
          className="hidden md:flex absolute left-1/2 -translate-x-1/2 z-10"
          style={{ top: "calc(50% + 16px)" }}
        >
          <span className="text-sm font-medium text-primary-dark/70 dark:text-gray-300 bg-white/90 dark:bg-gray-800/90 px-3 py-1.5 rounded-full shadow-sm transition-colors duration-300">
            Atau
          </span>
        </div>

        <div className="flex flex-col">
          <h2 className="text-lg font-semibold text-primary-dark dark:text-gray-100 mb-4">
            Upload File PDF
          </h2>

          {!pdfFile ? (
            <div className="bg-primary-lighter/50 rounded-xl p-4 h-[280px] flex flex-col justify-center items-center">
              <p className="text-sm font-medium text-primary-dark/70 text-center mb-4 md:hidden">
                Atau
              </p>

              <label htmlFor="pdf-upload" className="cursor-pointer flex flex-col items-center">
                <div className="border-2 border-primary-dark rounded-lg px-5 py-2.5 flex items-center gap-2 hover:bg-white/50 transition-all duration-300 mb-3">
                  <Image
                    src="/icons/upload-dark.svg"
                    alt="Upload PDF"
                    width={20}
                    height={20}
                    className="w-5 h-5"
                  />
                  <span className="text-sm font-medium text-primary-dark">
                    Unggah File PDF
                  </span>
                </div>
                <p className="text-xs font-normal text-primary-dark/60">
                  (Max 10 mb)
                </p>
              </label>
            </div>
          ) : (
            <div className="bg-primary-lighter/50 rounded-xl p-4 h-[280px] flex flex-col justify-center items-center relative space-y-3">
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

                <p className="text-base font-semibold text-primary-dark text-center mb-3">
                  {pdfFile.name}
                </p>

                <button
                  onClick={() => setShowPdfPreview(true)}
                  className="text-sm font-medium text-primary-dark underline hover:text-primary transition-colors duration-300"
                >
                  Lihat Preview
                </button>
              </div>

              <button
                onClick={handleRemoveFile}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-primary-dark/80 hover:bg-primary-dark text-white flex items-center justify-center transition-all duration-200 hover:scale-110 text-xl leading-none"
                aria-label="Hapus file PDF"
              >
                ×
              </button>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            onChange={handlePdfUpload}
            className="hidden"
            id="pdf-upload"
          />
        </div>
      </div>

      <div className="mt-4 p-3 bg-primary-lighter/30 dark:bg-gray-700/30 rounded-xl">
        <div className="flex items-center gap-2">
          {uploadedAudioFile ? (
            <>
              <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-sm font-medium text-green-700 dark:text-green-300">
                Sampel suara siap digunakan
              </span>
            </>
          ) : showWarning ? (
            <>
              <svg className="w-5 h-5 text-amber-600 dark:text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span className="text-sm font-medium text-amber-700 dark:text-amber-300">
                Belum ada sampel suara yang diupload
              </span>
            </>
          ) : null}
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <button
          onClick={handleGenerateClick}
          disabled={!canGenerate || isProcessing}
          className={`font-semibold px-16 py-3 rounded-full transition-all duration-300 transform ${
            canGenerate && !isProcessing
              ? 'bg-primary-dark hover:bg-primary-dark/90 text-white hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] cursor-pointer'
              : 'bg-primary-dark/50 text-white/70 cursor-not-allowed'
          }`}
        >
          {isProcessing ? 'Memproses...' : 'Buat Suara'}
        </button>
      </div>

      {showPdfPreview && pdfUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md animate-fade-in rounded-2xl"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdf-preview-title"
        >
          <div className="bg-white rounded-3xl shadow-2xl w-11/12 h-5/6 max-w-4xl flex flex-col animate-fade-in-scale">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 id="pdf-preview-title" className="text-xl font-bold text-primary-dark">
                Preview: {pdfFile?.name}
              </h3>
              <button
                onClick={() => setShowPdfPreview(false)}
                className="w-8 h-8 rounded-full bg-primary-dark/80 hover:bg-primary-dark text-white flex items-center justify-center transition-all duration-200 hover:scale-110 text-xl leading-none"
                aria-label="Tutup preview PDF"
              >
                ×
              </button>
            </div>

            <div className="flex-1 overflow-auto p-6 flex items-center justify-center">
              <iframe
                src={`${pdfUrl}#toolbar=1&navpanes=0&scrollbar=1`}
                className="w-full h-full rounded-lg"
                title="PDF Preview"
              />
            </div>

            <div className="flex justify-end gap-4 p-6 border-t border-gray-200">
              <button
                onClick={() => setShowPdfPreview(false)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold px-6 py-2 rounded-full transition-all duration-300"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {errorMessage && (
        <ErrorModal
          title="File Terlalu Besar"
          message={errorMessage}
          onClose={() => setErrorMessage('')}
        />
      )}
    </div>
  );
};

export default TextInputSection;
