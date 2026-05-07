import torch
import os
import torchaudio
import soundfile as sf
import numpy as np
from pydub import AudioSegment
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from src.api.routers import main_router
from src.core import model_loader
from src.core import config
from src.core.logger import logger

# ============================================================================
# PATCHING - Pembacaan audio untuk environment Linux/Docker
# ============================================================================
def aggressive_patch_load(filepath, **kwargs):
    """Patching torchaudio.load menggunakan soundfile/pydub sebagai fallback.
    PENTING: Harus mengembalikan FloatTensor (float32), bukan DoubleTensor (float64).
    sf.read() mengembalikan float64 numpy array, sehingga torch.from_numpy() akan
    menghasilkan DoubleTensor yang menyebabkan error 'expected Double but found Float'
    pada conv1d di HiFiGAN decoder. Solusi: gunakan torch.FloatTensor() secara eksplisit.
    """
    filepath = str(filepath)
    try:
        data, samplerate = sf.read(filepath)
    except Exception:
        audio = AudioSegment.from_file(filepath)
        data = audio.get_array_of_samples()
        samplerate = audio.frame_rate
        data = np.array(data).astype(np.float32) / 32768.0
    
    tensor = torch.FloatTensor(np.array(data, dtype=np.float32))
    if tensor.ndim == 1:
        tensor = tensor.unsqueeze(0)
    else:
        tensor = tensor.transpose(0, 1)
    return tensor, samplerate

# Terapkan patch secara global
torchaudio.load = aggressive_patch_load

def aggressive_patch_save(filepath, src, sample_rate, **kwargs):
    """Patching torchaudio.save karena versi baru butuh torchcodec"""
    filepath = str(filepath)
    audio_np = src.numpy()
    if audio_np.ndim == 2:
        audio_np = audio_np.T  # (channels, samples) -> (samples, channels)
    sf.write(filepath, audio_np, sample_rate)

torchaudio.save = aggressive_patch_save

# ============================================================================
# INITIALIZATION
# ============================================================================
app = FastAPI(
    title="Naraswara TTS API",
    description="Implementasi Increment 1: Audio Synthesis (PSPEC-001 s/d 007)",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(main_router)

# ============================================================================
# STARTUP VALIDATION 
# ============================================================================
@app.on_event("startup")
async def startup_event():
    """Validasi environment & Preload Model saat startup"""
    logger.info("=" * 60)
    logger.info("NARASWARA TTS API STARTUP")
    logger.info("=" * 60)

    if torch.cuda.is_available():
        logger.info(f"Device: GPU (CUDA)")
        logger.info(f"GPU Name: {torch.cuda.get_device_name(0)}")
        logger.info(f"GPU Memory: {torch.cuda.get_device_properties(0).total_memory / 1024**3:.2f} GB")
        logger.info(f"CUDA Version: {torch.version.cuda}")
    else:
        logger.info(f"Device: CPU")
        logger.warning(f"Note: GPU tidak tersedia, inference akan berjalan di CPU")

    logger.info("=" * 60)

    if config.PRELOAD_MODEL:
        logger.info("Preloading model... (ini mungkin memakan waktu beberapa detik)")
        try:
            model = model_loader.load_model()
            if model:
                logger.info("Model berhasil di-preload ke memory! Request pertama akan lebih cepat.")
            else:
                logger.warning("Model gagal di-preload, akan dicoba saat request pertama.")
        except Exception as e:
            logger.error(f"Error saat preload model: {e}")
            logger.warning("Model akan di-load saat request pertama.")

    logger.info("=" * 60)

@app.get("/")
async def root():
    return {
        "message": "Naraswara TTS API is running",
        "docs": "/docs",
        "version": "1.0.0 (Increment 1 Refactored)",
        "mode": config.TTS_MODE 
    }

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("src.main:app", host="0.0.0.0", port=port, reload=True)
