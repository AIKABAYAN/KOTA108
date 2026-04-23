from fastapi import APIRouter, UploadFile, File, Form, BackgroundTasks
from fastapi.responses import StreamingResponse
from typing import Optional
import os

from src.services import streaming_service, tts_service, speaker_service

router = APIRouter(prefix="/stream", tags=["Streaming"])

@router.post("/generate-stream")
async def generate_tts_streaming(
    background_tasks: BackgroundTasks,
    text: Optional[str] = Form(None),
    pdf_file: Optional[UploadFile] = File(None),
    speaker_file: Optional[UploadFile] = File(None),
    speaker_id: str = Form("default.wav"),
    language: str = Form("en"),
    clean_audio: bool = Form(True)
):
    if not speaker_file and speaker_id:
        speaker_service.validate_speaker_exists(speaker_id)
        ref_path = speaker_service.get_speaker_path(speaker_id)
        
        chunks, session_id, session_folder = await tts_service.process_input(
            text=text, pdf_file=pdf_file, language=language
        )
        
        # Cleanup is handled by the frontend
        
        return StreamingResponse(
            streaming_service.generate_chunks_stream(
                chunks, session_id, session_folder, ref_path, language
            ),
            media_type="text/event-stream",
            headers={
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
                "X-Accel-Buffering": "no"
            }
        )

    else:
        session_id, session_folder, ref_path, speaker_temp_path = await streaming_service.create_session(
            speaker_file=speaker_file, clean_audio=clean_audio
        )
        
        chunks, _, _ = await tts_service.process_input(
            text=text, pdf_file=pdf_file, language=language,
            session_id=session_id, session_folder=session_folder
        )
  
        ref_folder = os.path.dirname(ref_path)

        # Cleanup is handled by the frontend via /audio/cleanup/{session_id}
        
        return StreamingResponse(
            streaming_service.generate_chunks_stream(
                chunks, session_id, session_folder, ref_path, language
            ),
            media_type="text/event-stream",
            headers={
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
                "X-Accel-Buffering": "no"
            }
        )