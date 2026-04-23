import os
import shutil

from src.core import config
from src.core.file_manager import cleanup_session as core_cleanup

temp_dir = "/app/data/temp"
os.makedirs(temp_dir, exist_ok=True)


def cleanup_session(session_id: str, include_reference: bool = True):
    """
    Cleanup session temp and reference folders
    """
    session_folder = os.path.join(config.TEMP_DIR, session_id)
    if os.path.exists(session_folder):
        core_cleanup(session_folder)
    if include_reference:
        ref_session_folder = os.path.join(config.REFERENCES_DIR, session_id)
        if os.path.exists(ref_session_folder):
            try:
                shutil.rmtree(ref_session_folder)
                print(f"Cleanup: Folder reference {ref_session_folder} dan isinya telah dihapus.")
            except Exception as e:
                print(f"Error cleanup reference folder: {e}")
    if os.path.exists(config.TEMP_DIR):
        for filename in os.listdir(config.TEMP_DIR):
            if filename.startswith("temp_speaker_"):
                file_path = os.path.join(config.TEMP_DIR, filename)
                try:
                    if os.path.isfile(file_path):
                        os.remove(file_path)
                        print(f"Cleanup: Removed temp speaker file {file_path}")
                except Exception as e:
                    print(f"Error removing temp file {file_path}: {e}")