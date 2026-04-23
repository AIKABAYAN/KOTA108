import os
import gc
import torch
from huggingface_hub import snapshot_download
from src.core import config

try:
    from TTS.tts.configs.xtts_config import XttsConfig
    from TTS.tts.models.xtts import Xtts
except ImportError:
    XttsConfig = None
    Xtts = None
    print("Warning: Library TTS belum siap.")

_model = None
_config = None
_is_loaded = False
device = "cuda" if torch.cuda.is_available() else "cpu"
model_dir = config.MODEL_PATH

if device == "cuda":
    print("GPU terdeteksi! Model akan dijalankan di CUDA.")
else:
    print("ℹ GPU tidak ditemukan. Model akan dijalankan di CPU.")

def load_model():
    global _model, _is_loaded, _config

    if config.TTS_MODE != "REAL":
        return None

    if _model is not None and _is_loaded:
        return _model

    print("\n" + "="*50)
    print("[ModelLoader] MEMULAI FINAL LOAD...")
    print(f"   Target Folder: {model_dir}")
    print("="*50 + "\n")

    try:
        config_path = os.path.join(model_dir, "config.json")
        if not os.path.exists(config_path):
            print("Config hilang. Download ulang...")
            snapshot_download(repo_id="coqui/XTTS-v2", local_dir=model_dir, allow_patterns=["*.json", "*.pth", "vocab.json"])
        
        print("File model ditemukan.")

        if XttsConfig is None: raise ImportError("Library TTS rusak.")

        print("   1. Loading Config...")
        _config = XttsConfig()
        _config.load_json(config_path)
        
        print("   2. Inisialisasi Model...")
        _model = Xtts.init_from_config(_config)
        
        print("   3. Memuat Checkpoint ...")
        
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
        
        device_name = torch.cuda.get_device_name(0) if device == "cuda" else "CPU"
        print(f"\n[ModelLoader] XTTS SIAP DIGUNAKAN DI DEVICE '{device_name}'!")
        return _model

    except Exception as e:
        print(f"\n[ModelLoader] ERROR FATAL: {e}")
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