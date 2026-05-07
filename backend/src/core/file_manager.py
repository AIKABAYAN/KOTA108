import os
import uuid
import glob
import shutil

from src.core import config
from src.core.logger import logger

def create_session_folder():
    """
    Membuat folder fisik baru untuk setiap sesi di dalam TEMP_DIR utama.
    """
    session_id = str(uuid.uuid4())
    session_folder_path = os.path.join(config.TEMP_DIR, session_id)

    os.makedirs(session_folder_path, exist_ok=True)

    logger.info(f"Session Baru dibuat: {session_id} di {session_folder_path}")
    return session_id, session_folder_path

def get_output_path(filename):
    """
    Helper untuk mendapatkan full path di folder output.
    """
    return os.path.join(config.OUTPUT_DIR, filename)

def get_temp_filepath(session_folder_path, filename):
    """
    Helper untuk mendapatkan full path di dalam folder sesi temp.
    """
    return os.path.join(session_folder_path, filename)

def get_references_path():
    """Helper untuk mendapatkan path direktori voice reference"""
    return config.REFERENCES_DIR

def get_reference_session_path(session_id: str):
    """Helper untuk mendapatkan path reference session folder"""
    return os.path.join(config.REFERENCES_DIR, session_id)

def create_reference_session_folder(session_id: str) -> str:
    """
    Membuat folder reference untuk session tertentu
    Returns: path ke folder reference session
    """
    ref_folder = os.path.join(config.REFERENCES_DIR, session_id)
    os.makedirs(ref_folder, exist_ok=True)
    logger.info(f"Reference folder dibuat: {ref_folder}")
    return ref_folder

def cleanup_session(session_folder_path):
    """
    Menghapus seluruh folder sesi temp dan isinya setelah selesai.
    """
    try:
        if os.path.exists(session_folder_path):
            shutil.rmtree(session_folder_path)
            logger.info(f"Cleanup: Folder sesi {session_folder_path} dan isinya telah dihapus.")
        else:
            logger.info(f"Cleanup: Folder sesi {session_folder_path} tidak ditemukan.")
    except Exception as e:
        logger.error(f"Error saat cleanup session {session_folder_path}: {e}")

def init_directories():
    os.makedirs(config.TEMP_DIR, exist_ok=True)
    os.makedirs(config.OUTPUT_DIR, exist_ok=True)
    os.makedirs(config.REFERENCES_DIR, exist_ok=True)