from fastapi import APIRouter
from src.api.routers.tts_inference import router as inference_router

# Gabungkan semua router ke main_router
main_router = APIRouter(prefix="/api/v1")

# Kita hanya pasang router inferensi yang baru
main_router.include_router(inference_router)
