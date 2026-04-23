import os
import asyncio
import json
import shutil
import uuid
from pathlib import Path
from typing import List, Optional, AsyncGenerator
from fastapi import UploadFile
from src.core import config
from src.core.file_manager import cleanup_session as core_cleanup
from src.services import tts_engine
from src.utils import audio_processor

temp_dir = "/app/data/temp"

async def create_session(
    speaker_file: Optional[UploadFile] = None,
    clean_audio: bool = True
) -> tuple[str, str, str, Optional[str]]:
    """
    Returns:
        Tuple of (session_id, session_folder, ref_path, speaker_temp_path)
    """
    session_id = str(uuid.uuid4())
    session_folder = os.path.join(config.TEMP_DIR, session_id)
    ref_folder = os.path.join(config.REFERENCES_DIR, session_id)

    os.makedirs(session_folder, exist_ok=True)
    os.makedirs(ref_folder, exist_ok=True)

    ref_path = os.path.join(config.REFERENCES_DIR, "default.wav")
    speaker_temp_path = None
    
    if speaker_file:
        os.makedirs(temp_dir, exist_ok=True)
        speaker_temp_filename = f"temp_speaker_{uuid.uuid4()}{os.path.splitext(speaker_file.filename)[1]}"
        speaker_temp_path = os.path.join(temp_dir, speaker_temp_filename)
        
        with open(speaker_temp_path, "wb") as buffer:
            shutil.copyfileobj(speaker_file.file, buffer)
   
        speaker_filename = f"{uuid.uuid4()}.wav"
        speaker_final_path = os.path.join(ref_folder, speaker_filename)
        
        success_clean = False
        if clean_audio:
            success_clean = audio_processor.clean_audio(str(speaker_temp_path), str(speaker_final_path))
        
        if not success_clean:
            from pydub import AudioSegment
            audio = AudioSegment.from_file(str(speaker_temp_path))
            audio.export(str(speaker_final_path), format="wav")
        ref_path = speaker_final_path
    return session_id, session_folder, ref_path, speaker_temp_path

async def generate_chunks_stream(
    chunks: List[str],
    session_id: str,
    session_folder: str,
    ref_path: str,
    language: str
) -> AsyncGenerator[str, None]:
    """
    Generate chunks with SSE streaming
    """
    total_chunks = len(chunks)
    
    print(f"Streaming: Session {session_id}, {total_chunks} chunks")
    yield f"data: {json.dumps({'type': 'session', 'session_id': session_id, 'total_chunks': total_chunks})}\n\n"
    
    for i, text_chunk in enumerate(chunks):
        try:
            print(f"[{i+1}/{total_chunks}] Processing chunk: '{text_chunk[:30]}...'")
            
            filename = f"chunk_{i}.wav"
            filepath = Path(session_folder) / filename

            result = tts_engine._generate_real_xtts(
                text=text_chunk,
                filepath=filepath,
                chunk_index=i,
                language=language,
                ref_path=ref_path
            )

            if result.get('success'):
                print(f"Chunk {i} success: {result.get('filename')}")
                await asyncio.sleep(0.1)
                
                if filepath.exists():
                    file_size = filepath.stat().st_size
                    print(f"File verified: {filename} ({file_size} bytes)")
                    if file_size == 0:
                        print(f"Warning: File {filename} is empty!")
                else:
                    print(f"Error: File {filename} does not exist!")
            else:
                print(f"Chunk {i} failed: {result.get('error')}")

            chunk_data = {
                'type': 'chunk',
                'chunk_index': i,
                'success': result.get('success', False),
                'filename': result.get('filename', ''),
                'text': text_chunk,
                'error': result.get('error')
            }
            yield f"data: {json.dumps(chunk_data)}\n\n"
            
        except Exception as e:
            print(f"Chunk {i} exception: {str(e)}")
            error_data = {
                'type': 'chunk',
                'chunk_index': i,
                'success': False,
                'text': text_chunk,
                'error': f"Streaming failed: {str(e)}"
            }
            yield f"data: {json.dumps(error_data)}\n\n"
    print(f"Streaming complete for session {session_id}")
    yield f"data: {json.dumps({'type': 'complete'})}\n\n"

def cleanup_streaming_session(session_id: str, ref_folder: str, speaker_temp_path: Optional[str]):
    """Cleanup session folders and temporary files"""
    print(f"Cleaning up streaming session {session_id}...")
    core_cleanup(session_id)
    
    if ref_folder and os.path.exists(ref_folder):
        try:
            shutil.rmtree(ref_folder)
            print(f"   - Reference folder {ref_folder} deleted.")
        except Exception as e:
            print(f"   - Error deleting reference folder {ref_folder}: {e}")
            
    if speaker_temp_path and os.path.exists(speaker_temp_path):
        try:
            os.remove(speaker_temp_path)
            print(f"   - Speaker temp file {speaker_temp_path} deleted.")
        except Exception as e:
            print(f"   - Error deleting speaker temp file {speaker_temp_path}: {e}")