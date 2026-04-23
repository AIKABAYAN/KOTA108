import torch
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from src.api.routers import main_router
from src.core import model_loader
from src.core import config

app = FastAPI(
    title="KoTA108 TTS API",
    description="Text-to-Speech API dengan Smart Chunking",
    version="2.0.0"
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
# STARTUP VALIDATION - Cek GPU/CPU environment & Preload Model
# ============================================================================
@app.on_event("startup")
async def startup_event():
    """Validasi environment saat startup"""
    print("\n" + "=" * 60)
    print("KoTA108 TTS API STARTUP")
    print("=" * 60)

    if torch.cuda.is_available():
        print(f"   Device: GPU (CUDA)")
        print(f"   GPU Name: {torch.cuda.get_device_name(0)}")
        print(f"   GPU Memory: {torch.cuda.get_device_properties(0).total_memory / 1024**3:.2f} GB")
        print(f"   CUDA Version: {torch.version.cuda}")
    else:
        print(f"   Device: CPU")
        print(f"   Note: GPU tidak tersedia, inference akan berjalan di CPU")

    print("=" * 60)

    if config.PRELOAD_MODEL:
        print("\n Preloading model... (ini mungkin memakan waktu beberapa detik)")
        try:
            model = model_loader.load_model()
            if model:
                print("   Model berhasil di-preload ke memory!")
                print("   Request pertama akan lebih cepat.")
            else:
                print("   Model gagal di-preload, akan dicoba saat request pertama.")
        except Exception as e:
            print(f"  Error saat preload model: {e}")
            print("   Model akan di-load saat request pertama.")
    else:
        print("\n  Model akan di-load on-demand saat request pertama.")
        print("   (Set PRELOAD_MODEL=true untuk preload di startup)")

    print("=" * 60 + "\n")

@app.get("/")
async def root():
    return {
        "message": "KoTA108 TTS API is running",
        "docs": "/docs",
        "version": "2.0.0 (Refactored)",
        "mode": config.TTS_MODE 
    }

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("src.main:app", host="0.0.0.0", port=port, reload=True)