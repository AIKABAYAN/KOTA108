from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from typing import Optional
from src.services import speaker_service
from src.schemas.speaker import ListSpeakersResponse, DeleteSpeakerResponse, UploadSpeakerResponse

router = APIRouter(prefix="/speakers", tags=["Speakers"])

@router.post("", response_model=UploadSpeakerResponse)
async def upload_speaker(
    file: UploadFile = File(...),
    clean_audio: bool = Form(True),
    session_id: Optional[str] = Form(None)
):
    return await speaker_service.upload_speaker(file, clean_audio, session_id)


@router.get("", response_model=ListSpeakersResponse)
async def list_speakers():
    return speaker_service.list_speakers()


@router.delete("/{speaker_id}", response_model=DeleteSpeakerResponse)
async def delete_speaker(speaker_id: str):
    return speaker_service.delete_speaker(speaker_id)
