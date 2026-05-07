import os
from pathlib import Path
from src.core.logger import logger

BASE_DIR = Path(__file__).resolve().parent.parent.parent
TTS_MODE: str = os.getenv("TTS_MODE", "REAL").upper()
MODEL_DIR = BASE_DIR / "models" / "xtts_v2"
MODEL_PATH: str = str(MODEL_DIR)
MODEL_CONFIG_PATH: str = str(MODEL_DIR / "config.json")
USE_GPU: bool = os.getenv("USE_GPU", "true").lower() == "true"
ENABLE_PERF_LOGGING: bool = os.getenv("ENABLE_PERF_LOGGING", "true").lower() == "true"
PRELOAD_MODEL: bool = os.getenv("PRELOAD_MODEL", "false").lower() == "true"
DATA_DIR = BASE_DIR / "data"
TEMP_DIR: str = str(DATA_DIR / "temp")
OUTPUT_DIR: str = str(DATA_DIR / "output")
REFERENCES_DIR: str = str(DATA_DIR / "references")

def init_directories():
    """
    Otomatis membuat folder saat aplikasi dijalankan.
    """
    logger.info("[Config] Memastikan folder data tersedia...")
    os.makedirs(TEMP_DIR, exist_ok=True)
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    os.makedirs(REFERENCES_DIR, exist_ok=True)
    os.makedirs(MODEL_DIR, exist_ok=True)

init_directories()