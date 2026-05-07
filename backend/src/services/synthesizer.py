import os
import time
import gc
import torch
import soundfile as sf
import traceback
from typing import List, Dict
from pathlib import Path
from src.core import model_loader
from src.core.logger import logger
from src.core.state import tasks_db

def synthesize_audio(
    normalized_text_chunks: List[str], 
    target_language: str, 
    conditioned_reference_audio: str,
    temp_session_folder: str,
    session_id: str
) -> List[Dict]:
    """
    PSPEC-007: Audio Synthesis
    Input: normalized_text_chunks, target_language, conditioned_reference_audio
    Output: synthesized_audio_chunks
    """
    model = model_loader.load_model()
    synthesized_audio_chunks = []
    
    logger.info(f"Generating chunks for session {session_id}...")

    total_start_time = time.time()
    for chunk_index, chunk_text in enumerate(normalized_text_chunks):
        chunk_start_time = time.time()
        try:
            chunk_filename = f"chunk_{chunk_index}.wav"
            chunk_full_path = os.path.join(temp_session_folder, chunk_filename)

            logger.info(f"Processing chunk {chunk_index+1}/{len(normalized_text_chunks)}: '{chunk_text[:30]}...'")
            
            outputs = model.synthesize(
                chunk_text,
                model_loader.get_config(),
                speaker_wav=conditioned_reference_audio,
                language=target_language,
                temperature=0.7,
                length_penalty=1.0,
                repetition_penalty=2.0
            )

            audio_data = outputs['wav']
            sf.write(chunk_full_path, audio_data, 24000)

            time.sleep(0.1)
            chunk_end_time = time.time()
            chunk_duration = chunk_end_time - chunk_start_time

            logger.info(f"Chunk {chunk_index+1} saved to {chunk_full_path} (Waktu: {chunk_duration:.2f} detik)")

            synthesized_audio_chunks.append({
                "chunk_index": chunk_index,
                "filename": chunk_filename,
                "path": chunk_full_path,
                "success": True,
                "duration": chunk_duration
            })

            if session_id in tasks_db:
                tasks_db[session_id]["current"] = chunk_index + 1

        except Exception as e:
            logger.error(f"Error processing chunk {chunk_index}: {str(e)}\n{traceback.format_exc()}")
            synthesized_audio_chunks.append({
                "chunk_index": chunk_index,
                "success": False,
                "error": str(e)
            })

        finally:
            gc.collect()
            if torch.cuda.is_available():
                torch.cuda.empty_cache()

    total_end_time = time.time()
    total_duration = total_end_time - total_start_time
    logger.info(f"[Task] Selesai melakukan sintesis {len(normalized_text_chunks)} chunk dalam waktu {total_duration:.2f} detik")

    return synthesized_audio_chunks
