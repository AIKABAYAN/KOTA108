"""
API Routers for KoTA108 TTS
"""
from fastapi import APIRouter

from src.api.routers.speakers import router as speakers_router
from src.api.routers.tts import router as tts_router
from src.api.routers.streaming import router as streaming_router
from src.api.routers.audio import router as audio_router

# Create main router that aggregates all routers
main_router = APIRouter(prefix="/api/v1/tts")

# Include all routers
main_router.include_router(speakers_router)
main_router.include_router(tts_router)
main_router.include_router(streaming_router)
main_router.include_router(audio_router)
