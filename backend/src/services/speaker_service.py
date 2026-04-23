"""
Speaker Service - Business logic for speaker management
"""
import os
import uuid
import shutil
from fastapi import UploadFile, HTTPException
from pydub import AudioSegment
from src.core import config
from src.utils import audio_processor
from src.schemas.speaker import SpeakerInfo, ListSpeakersResponse, DeleteSpeakerResponse

speakers_dir = config.REFERENCES_DIR
temp_dir = "/app/data/temp"
os.makedirs(speakers_dir, exist_ok=True)
os.makedirs(temp_dir, exist_ok=True)

async def upload_speaker(
    file: UploadFile, 
    clean_audio: bool = True,
    session_id: str = None
) -> dict:
    """
    Upload speaker reference audio
    """
    allowed_exts = ('.wav', '.mp3')
    if not file.filename.lower().endswith(allowed_exts):
        raise HTTPException(
            status_code=400, 
            detail=f"Format file tidak didukung. Gunakan WAV dan MP3"
        )

    if session_id:
        speaker_session_dir = os.path.join(speakers_dir, session_id)
        os.makedirs(speaker_session_dir, exist_ok=True)
    else:
        speaker_session_dir = speakers_dir

    temp_filename = f"temp_{uuid.uuid4()}{os.path.splitext(file.filename)[1]}"
    temp_path = os.path.join(temp_dir, temp_filename)
    
    try:
        with open(temp_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
 
        speaker_filename = f"{uuid.uuid4()}.wav"
        final_path = os.path.join(speaker_session_dir, speaker_filename)

        success_clean = False
        if clean_audio:
            print(f"Cleaning speaker audio: {file.filename}")
            success_clean = audio_processor.clean_audio(str(temp_path), str(final_path))
        
        if not success_clean:
            print(f"Fallback converting speaker to WAV: {file.filename}")
            audio = AudioSegment.from_file(str(temp_path))
            audio.export(str(final_path), format="wav")

        returned_speaker_id = f"{session_id}/{speaker_filename}" if session_id else speaker_filename
        
        return {
            "speaker_id": returned_speaker_id,
            "message": "Speaker uploaded successfully",
            "original_name": file.filename,
            "cleaned": success_clean
        }
        
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)

def list_speakers() -> ListSpeakersResponse:
    """List all available speakers"""
    if not os.path.exists(speakers_dir):
        return ListSpeakersResponse(speakers=[], total=0)
    
    speakers = []
    for filename in os.listdir(speakers_dir):
        if filename.endswith('.wav'):
            filepath = os.path.join(speakers_dir, filename)
            stat = os.stat(filepath)
            speakers.append(SpeakerInfo(
                speaker_id=filename,
                filename=filename,
                size_bytes=stat.st_size,
                uploaded_at=stat.st_mtime,
                is_default=filename == "default.wav"
            ))

    speakers.sort(key=lambda x: (not x.is_default, -x.uploaded_at))
    
    return ListSpeakersResponse(speakers=speakers, total=len(speakers))

def delete_speaker(speaker_id: str) -> DeleteSpeakerResponse:
    """Delete a speaker reference"""
    speaker_path = os.path.join(speakers_dir, speaker_id)

    if speaker_id == "default.wav":
        raise HTTPException(
            status_code=403,
            detail="Tidak dapat menghapus speaker default (default.wav)"
        )
    
    if not os.path.exists(speaker_path):
        raise HTTPException(
            status_code=404,
            detail=f"Speaker '{speaker_id}' tidak ditemukan"
        )
    
    os.remove(speaker_path)
    print(f"Speaker deleted: {speaker_id}")
    
    return DeleteSpeakerResponse(
        message=f"Speaker '{speaker_id}' berhasil dihapus",
        speaker_id=speaker_id
    )

def get_speaker_path(speaker_id: str) -> str:
    """Get the full path of a speaker file"""
    if ".." in speaker_id or "/" in speaker_id:
        parts = speaker_id.split('/')
        if len(parts) != 2 or ".." in parts[0] or ".." in parts[1]:
             raise HTTPException(status_code=400, detail="Invalid speaker ID format.")
    
    return os.path.join(speakers_dir, speaker_id)

def validate_speaker_exists(speaker_id: str):
    """
    Check if a speaker exists and raise HTTPException if not.
    Also handles the 'default.wav' case.
    """
    if speaker_id == "default.wav":
        return

    speaker_path = get_speaker_path(speaker_id)
    if not os.path.exists(speaker_path):
        raise HTTPException(
            status_code=404,
            detail=f"Speaker with ID '{speaker_id}' not found."
        )