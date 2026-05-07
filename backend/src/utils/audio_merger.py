import os
from pydub import AudioSegment
from src.core import config 
from src.core.logger import logger 

def concatenate_audio(sorted_audio_chunks, output_filename, crossfade=20, pause_between_chunks_ms=0):
    """
    Menggabungkan beberapa file audio menjadi satu file (WAV/MP3).
    """
    if not sorted_audio_chunks:
        logger.error("Error Merger: Tidak ada file untuk digabungkan.")
        return None

    logger.info(f"Merging {len(sorted_audio_chunks)} file (Crossfade: {crossfade}ms)...")

    try:
        concatenated_audio = AudioSegment.from_file(sorted_audio_chunks[0])

        for i in range(1, len(sorted_audio_chunks)):
            path = sorted_audio_chunks[i]
            if os.path.exists(path):
                next_clip = AudioSegment.from_file(path)

                if pause_between_chunks_ms > 0:
                    silent_gap = AudioSegment.silent(duration=pause_between_chunks_ms)
                    concatenated_audio += silent_gap
 
                if len(concatenated_audio) > 0 and len(next_clip) > crossfade:
                    concatenated_audio = concatenated_audio.append(next_clip, crossfade=crossfade)
                else:
                    concatenated_audio += next_clip

        os.makedirs(config.OUTPUT_DIR, exist_ok=True)

        fmt = "wav"
        if output_filename.endswith(".mp3"):
            fmt = "mp3"
        
        final_audio = os.path.join(config.OUTPUT_DIR, output_filename)

        logger.info(f"Exporting audio to {fmt.upper()}...")
        if fmt == "mp3":
            concatenated_audio.export(final_audio, format="mp3", bitrate="192k")
        else:
            concatenated_audio.export(final_audio, format="wav")
        
        logger.info(f"Audio Final Tersimpan: {final_audio}")
        return final_audio

    except Exception as e:
        logger.error(f"CRITICAL ERROR saat merging: {e}")
        return None