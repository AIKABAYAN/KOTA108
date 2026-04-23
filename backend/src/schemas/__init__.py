"""
Pydantic Schemas for KoTA108 TTS API
"""

from src.schemas.speaker import (
    SpeakerInfo,
    ListSpeakersResponse,
    DeleteSpeakerResponse,
)
from src.schemas.tts import (
    ChunkInfo,
    GenerateResponse,
)
from src.schemas.audio import (
    CleanupResponse,
)

__all__ = [
    "SpeakerInfo",
    "ListSpeakersResponse",
    "DeleteSpeakerResponse",
    "ChunkInfo",
    "GenerateResponse",
    "CleanupResponse",
]
