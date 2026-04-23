"""
Speaker-related Pydantic schemas
"""
from pydantic import BaseModel
from typing import List


class SpeakerInfo(BaseModel):
    """Information about a speaker reference"""
    speaker_id: str
    filename: str
    size_bytes: int
    uploaded_at: float
    is_default: bool


class ListSpeakersResponse(BaseModel):
    """Response for listing all speakers"""
    speakers: List[SpeakerInfo]
    total: int


class DeleteSpeakerResponse(BaseModel):
    """Response for deleting a speaker"""
    message: str
    speaker_id: str


class UploadSpeakerResponse(BaseModel):
    """Response for uploading a speaker"""
    speaker_id: str
    message: str
    filename: str
    size_bytes: int
    cleaned: bool
