import os
import uuid
import shutil
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, BackgroundTasks
from fastapi.responses import FileResponse
from typing import Optional
from src.services import (
    reference_manager,
    input_handler,
    text_processor,
    synthesizer
)
from src.core import config
from src.core.logger import logger
from src.core.state import tasks_db

router = APIRouter(prefix="/inference", tags=["Inference"])

@router.post("/task")
async def tts_inference_task(
    background_tasks: BackgroundTasks,
    input_text: Optional[str] = Form(None, alias="text"),
    pdf_document: Optional[UploadFile] = File(None, alias="pdf_file"),
    reference_audio: UploadFile = File(..., alias="ref_audio"),
    language: str = Form("en")
):
    """
    Pipeline Utama Naraswara
    """
    session_id = str(uuid.uuid4())
    
    try:
        logger.info(f"[Task] Starting background generation for session {session_id}")
        
        tasks_db[session_id] = {
            "status": "processing",
            "current": 0,
            "total": 0,
            "chunks": [],
            "error": None
        }

        conditioned_reference_audio = reference_manager.manage_reference_audio(reference_audio, session_id)

        extracted_text, pdf_document_path, temp_session_folder = input_handler.validate_and_parse_input(
            input_text=input_text, 
            pdf_document=pdf_document,
            session_id=session_id
        )

        sanitized_text = text_processor.sanitize_text(extracted_text)

        text_chunks = text_processor.chunk_text(sanitized_text)

        normalized_text_chunks = text_processor.normalize_symbols(text_chunks)

        total_chunks = len(normalized_text_chunks)
        tasks_db[session_id]["total"] = total_chunks

        def run_synthesis():
            try:
                synthesized_audio_chunks = synthesizer.synthesize_audio(
                    normalized_text_chunks=normalized_text_chunks,
                    target_language=language,
                    conditioned_reference_audio=conditioned_reference_audio,
                    temp_session_folder=temp_session_folder,
                    session_id=session_id
                )
                tasks_db[session_id]["status"] = "completed"
                tasks_db[session_id]["chunks"] = synthesized_audio_chunks
                logger.info(f"[Task] Generation completed for session {session_id}")
            except Exception as e:
                tasks_db[session_id]["status"] = "failed"
                tasks_db[session_id]["error"] = str(e)
                logger.error(f"[Task] Generation failed for session {session_id}: {e}")

        background_tasks.add_task(run_synthesis)

        return {
            "status": "success",
            "session_id": session_id,
            "total_chunks": total_chunks,
            "chunk_texts": normalized_text_chunks
        }

    except Exception as e:
        logger.error(f"[Task] Initialization failed for session {session_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/task/{session_id}")
async def get_task_status(session_id: str):
    """
    Endpoint untuk Frontend memonitoring progress TTS
    """
    if session_id not in tasks_db:
        raise HTTPException(status_code=404, detail="Session tidak ditemukan")
    return tasks_db[session_id]

@router.get("/audio/stream/{session_id}/{chunk_index}")
async def stream_audio_chunk(session_id: str, chunk_index: int):
    """
    Endpoint untuk mengambil file audio per chunk 
    """
    file_path = os.path.join(config.TEMP_DIR, session_id, f"chunk_{chunk_index}.wav")
    
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File audio tidak ditemukan.")
        
    return FileResponse(file_path, media_type="audio/wav")

@router.delete("/audio/cleanup/{session_id}")
async def cleanup_session(session_id: str):
    """
    Menghapus folder session di temp dan references 
    """
    try:
        temp_dir = os.path.join(config.TEMP_DIR, session_id)
        ref_dir = os.path.join(config.REFERENCES_DIR, session_id)
        
        for d in [temp_dir, ref_dir]:
            if os.path.exists(d):
                shutil.rmtree(d)

        if session_id in tasks_db:
            del tasks_db[session_id]
        
        return {"status": "success", "message": f"Sesi {session_id} berhasil dihapus."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
