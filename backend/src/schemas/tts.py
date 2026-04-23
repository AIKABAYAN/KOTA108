"""
TTS-related Pydantic schemas
"""
from pydantic import BaseModel
from typing import List, Optional


class ChunkInfo(BaseModel):
    """Information about a generated TTS chunk"""
    success: bool
    chunk_index: int
    filename: str
    text: str
    error: Optional[str] = None


class GenerateResponse(BaseModel):
    """Response for TTS generation (chunks only)"""
    session_id: str
    total_chunks: int
    chunks: List[ChunkInfo]
