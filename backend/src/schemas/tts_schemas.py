from pydantic import BaseModel
from typing import List, Optional

class ChunkInfo(BaseModel):
    """Informasi detail untuk satu potongan audio"""
    chunk_index: int
    filename: str
    path: str
    success: bool
    error: Optional[str] = None

class TTSInferenceResponse(BaseModel):
    """Response utama untuk Pipeline Inferensi Naraswara"""
    status: str
    session_id: str
    total_chunks: int
    chunks: List[ChunkInfo]

class CleanupResponse(BaseModel):
    """Response untuk pembersihan sesi"""
    status: str
    message: str
    session_id: str
