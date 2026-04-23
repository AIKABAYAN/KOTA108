import os
import torch
import gc
import time
from datetime import datetime
import numpy as np
import shutil
from typing import List, Dict
from pathlib import Path
from pydub import AudioSegment
import torchaudio
import soundfile as sf
from src.core import config
from src.core import model_loader
import uuid

_original_load = torchaudio.load

def aggressive_patch_load(filepath, **kwargs):
    filepath = str(filepath)
    try:
        data, samplerate = sf.read(filepath)
    except Exception as e:
        print(f"Soundfile failed, trying Pydub for {filepath}...")
        audio = AudioSegment.from_file(filepath)
        data = audio.get_array_of_samples()
        samplerate = audio.frame_rate
        data = np.array(data).astype(np.float32) / 32768.0 
        
    tensor = torch.FloatTensor(data)
    if tensor.ndim == 1:
        tensor = tensor.unsqueeze(0)
    else:
        tensor = tensor.transpose(0, 1)
        
    return tensor, samplerate

print("[System] Applying Audio Patch (SoundFile)...")
torchaudio.load = aggressive_patch_load


output_dir = Path(config.TEMP_DIR)
sessions = {}

output_dir.mkdir(parents=True, exist_ok=True)
print("TTS Engine (procedural) siap. Model akan diload on-demand saat ada request.")

def generate_chunks_audio(
    chunks: List[str],
    session_id: str = None,
    session_folder_path: str = None,
    language: str = 'en',
    speaker_wav: str = "default.wav"
) -> Dict:
    global sessions
    if session_id is None:
        session_id = str(uuid.uuid4())

    start_time = time.time()
    start_datetime = datetime.now()
    start_gpu_mem = torch.cuda.memory_allocated() if torch.cuda.is_available() else 0
    start_gpu_mem_total = torch.cuda.get_device_properties(0).total_memory if torch.cuda.is_available() else 0
    chunk_timings = []

    if session_folder_path:
        session_dir = Path(session_folder_path)
    else:
        session_dir = output_dir / session_id
    session_dir.mkdir(parents=True, exist_ok=True)

    processed_chunks = []

    sessions[session_id] = {
        "total_chunks": len(chunks),
        "completed": 0,
        "path": str(session_dir),
        "merged_file": None
    }

    ref_path = _setup_speaker_reference(speaker_wav)
    print(f"Using Speaker Reference: {ref_path}")
    print(f"[Session {session_id}] Mulai memproses {len(chunks)} kalimat...")

    for i, text in enumerate(chunks):
        filename = f"chunk_{i}.wav"
        filepath = session_dir / filename

        print(f" [{i+1}/{len(chunks)}] Processing: '{text[:50]}{'...' if len(text) > 50 else ''}'")

        chunk_start = time.time()

        if config.TTS_MODE == "MOCK":
            result = _generate_mock(text, filepath, i)
        else:
            result = _generate_real_xtts(text, filepath, i, language, ref_path)

        chunk_end = time.time()
        chunk_timings.append({
            "chunk_index": i,
            "duration": chunk_end - chunk_start,
            "success": result.get("success", False)
        })

        processed_chunks.append(result)
        if result["success"]:
            sessions[session_id]["completed"] += 1

    end_time = time.time()
    end_datetime = datetime.now()
    end_gpu_mem = torch.cuda.memory_allocated() if torch.cuda.is_available() else 0

    if config.ENABLE_PERF_LOGGING:
        _print_performance_stats(
            start_datetime=start_datetime,
            end_datetime=end_datetime,
            duration=end_time - start_time,
            total_chunks=len(chunks),
            chunk_timings=chunk_timings,
            start_gpu_mem=start_gpu_mem,
            end_gpu_mem=end_gpu_mem,
            total_gpu_mem=start_gpu_mem_total
        )

    print(f"[Session {session_id}] Selesai! {sessions[session_id]['completed']}/{len(chunks)} chunks berhasil diproses.")

    return {
        "session_id": session_id,
        "total_chunks": len(chunks),
        "results": processed_chunks
    }

def _print_performance_stats(
    start_datetime: datetime,
    end_datetime: datetime,
    duration: float,
    total_chunks: int,
    chunk_timings: List[Dict],
    start_gpu_mem: int,
    end_gpu_mem: int,
    total_gpu_mem: int
):
    """Print detailed performance statistics"""
    successful_timings = [t["duration"] for t in chunk_timings if t["success"]]

    if torch.cuda.is_available():
        device_name = torch.cuda.get_device_name(0)
        device_type = "GPU"
    else:
        device_name = "CPU"
        device_type = "CPU"

    avg_time = sum(successful_timings) / len(successful_timings) if successful_timings else 0
    fastest_time = min(successful_timings) if successful_timings else 0
    slowest_time = max(successful_timings) if successful_timings else 0
    fastest_chunk = chunk_timings.index(min(chunk_timings, key=lambda x: x["duration"])) if successful_timings else 0
    slowest_chunk = chunk_timings.index(max(chunk_timings, key=lambda x: x["duration"])) if successful_timings else 0

    print("\n" + "=" * 60)
    print("STATISTIK GENERATE AUDIO")
    print("=" * 60)
    print(f"Start Time: {start_datetime.strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"End Time:   {end_datetime.strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"Duration:   {duration:.2f} detik")
    print(f"Chunks:     {total_chunks} chunks diproses")
    print(f"Device:     {device_name} ({device_type})")
    print(f"GPU Memory: {start_gpu_mem / 1024**2:.1f} MB allocated / {total_gpu_mem / 1024**2:.1f} MB total")
    print("-" * 60)
    print("Per-Chunk Timing:")

    preview_count = min(5, len(chunk_timings))
    preview = " | ".join([f"[{i+1}] {chunk_timings[i]['duration']:.2f}s" for i in range(preview_count)])
    if len(chunk_timings) > 5:
        preview += f" | ... ({len(chunk_timings) - 5} more)"
    print(f"   {preview}")

    print(f"   Average: {avg_time:.2f}s per chunk")
    print(f"   Fastest: {fastest_time:.2f}s (chunk {fastest_chunk + 1})")
    print(f"   Slowest: {slowest_time:.2f}s (chunk {slowest_chunk + 1})")
    print("=" * 60 + "\n")

def _setup_speaker_reference(speaker_wav: str) -> str:
    if os.path.exists(speaker_wav):
        ref_path = speaker_wav
    else:
        ref_path = os.path.join(config.REFERENCES_DIR, speaker_wav)

    if not os.path.exists(ref_path):
        print(f"Speaker {ref_path} not found. Using default.wav")
        ref_path = os.path.join(config.REFERENCES_DIR, "default.wav")

    if not os.path.exists(ref_path) or os.path.getsize(ref_path) < 1000:
        print("Regenerating safe dummy speaker file (White Noise)...")
        os.makedirs(config.REFERENCES_DIR, exist_ok=True)
        noise = np.random.uniform(-0.01, 0.01, 24000)
        sf.write(ref_path, noise, 24000)

    return ref_path

def _generate_mock(text, filepath, chunk_index):
    try:
        silence = AudioSegment.silent(duration=1000)
        silence.export(filepath, format="wav")
        return {
            "success": True, 
            "chunk_index": chunk_index, 
            "filename": os.path.basename(filepath),
            "filepath": str(filepath),
            "text": text
        }
    except Exception as e:
        return {"success": False, "chunk_index": chunk_index, "error": str(e)}

def _generate_real_xtts(text, filepath, chunk_index, language, ref_path):
    print(f"   -> Memastikan model siap di RAM/VRAM...")
    model = model_loader.get_model()

    if not model:
        error_msg = "Model tidak berhasil dimuat. Cek log startup."
        print(f"   -> Gagal: {error_msg}")
        return {"success": False, "chunk_index": chunk_index, "error": error_msg}

    try:
        print(f"   -> Synthesizing Suara...")
        outputs = model.synthesize(
            text,
            model_loader.get_config(),
            speaker_wav=ref_path,
            language=language,
            temperature=0.7,
            length_penalty=1.0,
            repetition_penalty=2.0
        )

        wav_numpy = outputs['wav']
        sf.write(str(filepath), wav_numpy, 24000)
        
        time.sleep(0.1)
        
        print(f"   -> File tersimpan: {os.path.basename(filepath)}")

        return {
            "success": True,
            "chunk_index": chunk_index,
            "filename": os.path.basename(filepath),
            "filepath": str(filepath),
            "text": text
        }
    except Exception as e:
        print(f"   -> Error pada Chunk {chunk_index}: {e}")
        return {"success": False, "chunk_index": chunk_index, "error": str(e)}
    finally:
        print(f"   ->  Membersihkan memori...")
        gc.collect()
        if torch.cuda.is_available():
            torch.cuda.empty_cache()

def get_chunk_audio(session_id: str, chunk_index: int):
    global output_dir
    filepath = output_dir / session_id / f"chunk_{chunk_index}.wav"
    if filepath.exists():
        with open(filepath, 'rb') as f:
            return f.read()
    return None

def cleanup_session(session_id):
    global output_dir, sessions
    session_folder_path = output_dir / session_id
    if session_folder_path.exists():
        shutil.rmtree(session_folder_path)
    if session_id in sessions:
        del sessions[session_id]

def get_session_info(session_id: str):
    global sessions
    return sessions.get(session_id)