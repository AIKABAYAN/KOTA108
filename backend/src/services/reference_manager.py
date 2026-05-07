import os
import uuid
import shutil
from fastapi import UploadFile, HTTPException
from src.core import config
from src.utils import audio_helpers
from src.core.logger import logger

def manage_reference_audio(reference_audio: UploadFile, session_id: str) -> str:
    """
    PSPEC-001: Manajemen Audio Referensi
    Input: reference_audio, session_id
    Output: conditioned_reference_audio
    """
    allowed_exts = ('.wav', '.mp3')
    if not reference_audio.filename.lower().endswith(allowed_exts):
        raise HTTPException(status_code=400, detail="Format tidak didukung")

    reference_audio_folder = os.path.join(config.REFERENCES_DIR, session_id)
    os.makedirs(reference_audio_folder, exist_ok=True)
    
    temp_path = os.path.join(reference_audio_folder, f"raw_{reference_audio.filename}")
    with open(temp_path, "wb") as buffer:
        shutil.copyfileobj(reference_audio.file, buffer)
    
    conditioned_reference_audio = os.path.join(reference_audio_folder, f"reference_{session_id}.wav")
    
    try:
        success = audio_helpers.clean_audio(temp_path, conditioned_reference_audio)
        if not success:
            from pydub import AudioSegment
            audio = AudioSegment.from_file(temp_path)
            audio = audio.set_sample_width(2)
            audio.export(conditioned_reference_audio, format="wav")
            
        return conditioned_reference_audio
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)