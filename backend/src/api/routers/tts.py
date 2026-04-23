from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from fastapi.responses import FileResponse
from typing import Optional
import os
from src.services import tts_service, tts_engine, streaming_service
from fastapi import BackgroundTasks

router = APIRouter(tags=["TTS Generation"])

# Global storage for task status (in-memory for demo, should use Redis for prod)
tasks = {}

@router.post("/generate-and-merge")
async def generate_and_merge_tts(
    text: Optional[str] = Form(None),
    pdf_file: Optional[UploadFile] = File(None),
    language: str = Form("en"),
    crossfade_ms: int = Form(20),
    pause_between_chunks_ms: int = Form(0),
    speaker_id: str = Form("default.wav")
):
    current_session_id = None
    current_session_folder = None
    
    try:
        from src.services import speaker_service
        speaker_service.validate_speaker_exists(speaker_id)
        
        chunks, current_session_id, current_session_folder = await tts_service.process_input(
            text=text, pdf_file=pdf_file, language=language
        )

        if text:
            print(f"Request received: {len(text)} chars, lang={language}")
        elif pdf_file:
            print(f"Request received: PDF file '{pdf_file.filename}', lang={language}")

        from src.services import tts_engine
        tts_results = tts_engine.generate_chunks_audio(
            chunks, current_session_id, current_session_folder, language, speaker_wav=speaker_id
        )
        
        merged_file_path, _ = await tts_service.merge_chunks(
            tts_results, current_session_id, current_session_folder,
            crossfade_ms, pause_between_chunks_ms
        )
        
        # Use background tasks for cleanup so the file exists when sending response
        from fastapi import BackgroundTasks
        background_tasks = BackgroundTasks()
        background_tasks.add_task(tts_service.delete_session_folder, current_session_id)

        return FileResponse(
            merged_file_path, 
            media_type="audio/wav", 
            filename=os.path.basename(merged_file_path),
            background=background_tasks
        )
    
    except HTTPException as he:
        if current_session_id:
            tts_service.delete_session_folder(current_session_id)
        raise he
    except Exception as e:
        if current_session_id:
            tts_service.delete_session_folder(current_session_id)
        print(f"Critical Error: {e}")
        raise HTTPException(status_code=500, detail=f"System Error: {str(e)}")
@router.post("/task")
async def create_generation_task(
    background_tasks: BackgroundTasks,
    text: Optional[str] = Form(None),
    pdf_file: Optional[UploadFile] = File(None),
    speaker_file: Optional[UploadFile] = File(None),
    language: str = Form("en"),
    speaker_id: str = Form("default.wav"),
    clean_audio: bool = Form(True)
):
    """
    Endpoint Async: Membuat task dan langsung mengembalikan session_id.
    Proses generate berjalan di background.
    """
    try:
        session_id = None
        session_folder = None
        ref_path = None
        speaker_temp_path = None

        # 1. Handle Speaker File (Voice Cloning)
        if speaker_file:
            session_id, session_folder, ref_path, speaker_temp_path = await streaming_service.create_session(
                speaker_file=speaker_file, clean_audio=clean_audio
            )
        else:
            # Gunakan speaker_id (default atau dari list)
            from src.services import speaker_service
            speaker_service.validate_speaker_exists(speaker_id)
            ref_path = speaker_service.get_speaker_path(speaker_id)

        # 2. Persiapkan input dan session (gunakan session yang sudah ada jika ada)
        chunks, session_id, session_folder = await tts_service.process_input(
            text=text, pdf_file=pdf_file, language=language,
            session_id=session_id, session_folder=session_folder
        )
        
        # 2. Inisialisasi status task
        tasks[session_id] = {
            "status": "processing",
            "current": 0,
            "total": len(chunks),
            "chunks": [],
            "error": None
        }
        
        # 3. Jalankan generate di background
        def run_generation():
            try:
                results = tts_engine.generate_chunks_audio(
                    chunks, session_id, session_folder, language, speaker_wav=ref_path
                )
                tasks[session_id]["status"] = "completed"
                tasks[session_id]["chunks"] = results["results"]
            except Exception as e:
                tasks[session_id]["status"] = "failed"
                tasks[session_id]["error"] = str(e)
                
        background_tasks.add_task(run_generation)
        
        return {"session_id": session_id, "total_chunks": len(chunks)}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/task/{session_id}")
async def get_task_status(session_id: str):
    """Mengecek status task di background"""
    if session_id not in tasks:
        # Cek apakah session folder ada tapi task info hilang (setelah restart BE)
        from src.core import config
        session_path = os.path.join(config.TEMP_DIR, session_id)
        if os.path.exists(session_path):
             return {"status": "unknown", "message": "Session exists but task info lost"}
        raise HTTPException(status_code=404, detail="Task not found")
    
    # Update progress dari tts_engine session global jika tersedia
    info = tts_engine.get_session_info(session_id)
    if info:
        tasks[session_id]["current"] = info.get("completed", 0)
        
    return tasks[session_id]
