from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
import os
from src.core.file_manager import get_temp_filepath
from src.core import config
from src.services import audio_service
from src.schemas.audio import CleanupResponse

router = APIRouter(prefix="/audio", tags=["Audio Utilities"])

@router.get("/stream/{session_id}/{chunk_index}")
async def stream_audio_chunk(session_id: str, chunk_index: int):
    """Stream audio chunk for playback."""
    session_folder = os.path.join(config.TEMP_DIR, session_id)
    filename = f"chunk_{chunk_index}_{session_id}.wav"
    file_path = get_temp_filepath(session_folder, filename)
    
    if not os.path.exists(file_path):
        alt_filename = f"chunk_{chunk_index}.wav"
        alt_file_path = get_temp_filepath(session_folder, alt_filename)
        if os.path.exists(alt_file_path):
            file_path = alt_file_path
        else:
            raise HTTPException(status_code=404, detail="Audio chunk tidak ditemukan")
    
    return FileResponse(file_path, media_type="audio/wav", filename=filename)


@router.get("/merge/{session_id}")
async def merge_session_audio(session_id: str):
    """Merge all chunks in a session and return the merged file."""
    session_folder = os.path.join(config.TEMP_DIR, session_id)
    
    if not os.path.exists(session_folder):
        raise HTTPException(status_code=404, detail="Session folder tidak ditemukan")
    
    # Cari semua file chunk dan urutkan
    import glob
    chunk_files = glob.glob(os.path.join(session_folder, "chunk_*.wav"))
    
    if not chunk_files:
        raise HTTPException(status_code=404, detail="Tidak ada chunk audio untuk digabungkan")
    
    # Sort chunks by index
    def get_chunk_index(path):
        filename = os.path.basename(path)
        # Handle format chunk_{index}_{session_id}.wav or chunk_{index}.wav
        parts = filename.split("_")
        try:
            return int(parts[1])
        except (ValueError, IndexError):
            return 999
            
    chunk_files.sort(key=get_chunk_index)
    
    from src.utils import audio_merger
    merged_filename = f"naraswara_{session_id}.wav"
    # We save it in the session folder so it's cleaned up together
    merged_filepath = os.path.join(session_folder, merged_filename)
    
    try:
        # Check if already merged
        if not os.path.exists(merged_filepath):
            audio_merger.merge_wavs(
                chunk_files,
                merged_filename, # This utility takes filename and uses config.OUTPUT_DIR? 
                # Wait, let's check audio_merger.py again.
            )
            # Actually audio_merger.merge_wavs uses config.OUTPUT_DIR.
            # Let's adjust to use a specific path or just use what it returns.
    except Exception as e:
        print(f"Error merging: {e}")
        raise HTTPException(status_code=500, detail=f"Gagal menggabungkan audio: {str(e)}")

    final_merged_path = os.path.join(config.OUTPUT_DIR, merged_filename)
    if not os.path.exists(final_merged_path):
         raise HTTPException(status_code=500, detail="Gagal menemukan file hasil gabungan")
         
    return FileResponse(
        final_merged_path, 
        media_type="audio/wav", 
        filename=merged_filename
    )


@router.delete("/cleanup/{session_id}", response_model=CleanupResponse)
async def cleanup_session(session_id: str):
    """Cleanup session temp and reference folders."""
    audio_service.cleanup_session(session_id, include_reference=True)
    return CleanupResponse(
        message=f"Session {session_id} berhasil di-cleanup",
        session_id=session_id
    )