import os
from pydub import AudioSegment
from src.core import config 

def merge_wavs(chunk_paths, output_filename, crossfade=20, pause_between_chunks_ms=0):
    """
    Menggabungkan beberapa file audio menjadi satu file (WAV/MP3).
    """
    if not chunk_paths:
        print("Error Merger: Tidak ada file untuk digabungkan.")
        return None

    print(f"Merging {len(chunk_paths)} file (Crossfade: {crossfade}ms)...")

    try:
        combined = AudioSegment.from_file(chunk_paths[0])

        for i in range(1, len(chunk_paths)):
            path = chunk_paths[i]
            if os.path.exists(path):
                next_clip = AudioSegment.from_file(path)

                if pause_between_chunks_ms > 0:
                    silent_gap = AudioSegment.silent(duration=pause_between_chunks_ms)
                    combined += silent_gap
 
                if len(combined) > 0 and len(next_clip) > crossfade:
                    combined = combined.append(next_clip, crossfade=crossfade)
                else:
                    combined += next_clip

        os.makedirs(config.OUTPUT_DIR, exist_ok=True)

        fmt = "wav"
        if output_filename.endswith(".mp3"):
            fmt = "mp3"
        
        final_path = os.path.join(config.OUTPUT_DIR, output_filename)

        print(f"Exporting audio to {fmt.upper()}...")
        if fmt == "mp3":
            combined.export(final_path, format="mp3", bitrate="192k")
        else:
            combined.export(final_path, format="wav")
        
        print(f"Audio Final Tersimpan: {final_path}")
        return final_path

    except Exception as e:
        print(f"CRITICAL ERROR saat merging: {e}")
        return None