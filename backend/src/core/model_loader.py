import os
import gc
import torch
from huggingface_hub import snapshot_download
from src.core import config
from src.core.logger import logger

try:
    from TTS.tts.configs.xtts_config import XttsConfig
    from TTS.tts.models.xtts import Xtts
except ImportError:
    XttsConfig = None
    Xtts = None
    logger.warning("Library TTS belum siap.")

_model = None
_config = None
_is_loaded = False
device = "cuda" if torch.cuda.is_available() else "cpu"
model_dir = config.MODEL_PATH

if device == "cuda":
    logger.info("GPU terdeteksi! Model akan dijalankan di CUDA.")
else:
    logger.info("GPU tidak ditemukan. Model akan dijalankan di CPU.")

def load_model():
    global _model, _is_loaded, _config

    if config.TTS_MODE != "REAL":
        return None

    if _model is not None and _is_loaded:
        return _model

    logger.info("="*50)
    logger.info("[ModelLoader] MEMULAI FINAL LOAD...")
    logger.info(f"Target Folder: {model_dir}")
    logger.info("="*50)

    try:
        config_path = os.path.join(model_dir, "config.json")
        if not os.path.exists(config_path):
            logger.info("Config hilang. Download ulang...")
            snapshot_download(repo_id="coqui/XTTS-v2", local_dir=model_dir, allow_patterns=["*.json", "*.pth", "vocab.json"])
        
        logger.info("File model ditemukan.")

        if XttsConfig is None: raise ImportError("Library TTS rusak.")

        logger.info("1. Loading Config...")
        _config = XttsConfig()
        _config.load_json(config_path)
        
        logger.info("2. Inisialisasi Model...")
        _model = Xtts.init_from_config(_config)
        
        logger.info("3. Memuat Checkpoint ...")
        
        original_load = torch.load
        try:
            def safe_load(*args, **kwargs):
                if 'weights_only' not in kwargs:
                    kwargs['weights_only'] = False
                return original_load(*args, **kwargs)

            torch.load = safe_load

            _model.load_checkpoint(_config, checkpoint_dir=model_dir, eval=True)
            
        finally:
            torch.load = original_load

        _model.to(device)
        _is_loaded = True
        
        logger.info(f"[ModelLoader] XTTS SIAP DIGUNAKAN DI DEVICE '{device.upper()}'!")
        return _model

    except Exception as e:
        logger.error(f"[ModelLoader] ERROR FATAL: {e}")
        _is_loaded = False
        return None

def get_model():
    if not _is_loaded:
        return load_model()
    return _model

def get_config():
    return _config

def release_memory():
    gc.collect()