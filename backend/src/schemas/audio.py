"""
Audio utility Pydantic schemas
"""
from pydantic import BaseModel

class CleanupResponse(BaseModel):
    """Response for session cleanup"""
    message: str
    session_id: str
