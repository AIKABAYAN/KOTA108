import os
from pathlib import Path
from typing import List, Optional, Tuple
from fastapi import UploadFile, HTTPException
from src.core import config
from src.core.file_manager import create_session_folder, cleanup_session
from src.utils import text_processor
from src.services import tts_engine
from src.utils import audio_merger
from src.utils.pdf_reader import read_pdf_content

temp_dir = config.TEMP_DIR

async def process_input(
    text: Optional[str],
    pdf_file: Optional[UploadFile],
    language: str,
    session_id: Optional[str] = None,
    session_folder: Optional[str] = None
) -> Tuple[List[str], str, str]:
    """
    Process text or PDF input and return chunks
    """
    if not text and not pdf_file:
        raise HTTPException(status_code=400, detail="Either 'text' or 'pdf_file' must be provided.")
    if text and pdf_file:
        raise HTTPException(status_code=400, detail="Only one of 'text' or 'pdf_file' can be provided.")

    processed_text = ""
    pdf_temp_path = None

    if not session_id or not session_folder:
        session_id, session_folder = create_session_folder()

    if text:
        processed_text = text
    elif pdf_file:
        if pdf_file.content_type != "application/pdf":
            raise HTTPException(status_code=400, detail="Invalid file type. Only PDF files are supported.")

        pdf_temp_path = Path(session_folder) / pdf_file.filename
        with open(pdf_temp_path, "wb") as buffer:
            buffer.write(await pdf_file.read())

        try:
            processed_text = read_pdf_content(pdf_temp_path)
        except Exception as e:
            if pdf_temp_path and pdf_temp_path.exists():
                os.remove(pdf_temp_path)
            raise HTTPException(status_code=500, detail=f"Error reading PDF: {str(e)}")

    if not processed_text or len(processed_text.strip()) == 0:
        if pdf_temp_path and pdf_temp_path.exists():
            os.remove(pdf_temp_path)
        raise HTTPException(status_code=400, detail="Text input atau konten PDF tidak boleh kosong.")
    chunks = text_processor.split_sentences(processed_text)
    
    if not chunks:
        if pdf_temp_path and pdf_temp_path.exists():
            os.remove(pdf_temp_path)
        raise HTTPException(status_code=400, detail="Gagal memecah teks menjadi kalimat.")

    return chunks, session_id, session_folder


async def merge_chunks(
    tts_results: dict,
    session_id: str,
    session_folder: str,
    crossfade_ms: int = 20,
    pause_between_chunks_ms: int = 0
) -> Tuple[str, int]:
    """
    Merge audio chunks into single file
    """
    chunk_filepaths = []
    total_processed = 0
    for chunk in tts_results.get("results", []):
        if chunk.get("success"):
            chunk_filepaths.append(chunk["filepath"])
            total_processed += 1

    if not chunk_filepaths:
        raise HTTPException(status_code=404, detail="Tidak ada chunk audio yang berhasil untuk digabungkan.")

    merged_filename = f"merged_{session_id}.wav"
    merged_filepath = os.path.join(session_folder, merged_filename)

    try:
        audio_merger.merge_wavs(
            chunk_filepaths,
            merged_filepath,
            crossfade_ms,
            pause_between_chunks_ms
        )
        if session_id in tts_engine.sessions:
            tts_engine.sessions[session_id]["merged_file"] = merged_filepath
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal menggabungkan audio: {e}")

    return merged_filepath, total_processed

def delete_session_folder(session_id: str) -> bool:
    """Delete a session folder and its contents"""
    return cleanup_session(session_id)
