import os
from src.core.logger import logger

try:
    from df.enhance import enhance, init_df, load_audio, save_audio
    DEEPFILTER_AVAILABLE = True
except (ImportError, Exception) as e:
    DEEPFILTER_AVAILABLE = False
    logger.warning(f"DeepFilterNet tidak tersedia: {e}")

_model = None
_df_state = None

def _load_df_model():
    global _model, _df_state
    if _model is None:
        logger.info("Loading DeepFilterNet model...")
        _model, _df_state, _ = init_df()
        _model.eval()
        logger.info("DeepFilterNet model loaded.")

def clean_audio(input_path: str, output_path: str) -> bool:
    """
    Menjalankan Noise Reduction menggunakan DeepFilterNet (DF)
    """
    global _model, _df_state

    if not DEEPFILTER_AVAILABLE:
        logger.warning("DeepFilterNet tidak tersedia, skip noise reduction.")
        return False

    try:
        _load_df_model()

        if not os.path.exists(input_path):
            logger.error(f"Input file not found: {input_path}")
            return False

        logger.info(f"Memulai Noise Reduction dengan DeepFilterNet untuk: {input_path}")
        audio, _ = load_audio(input_path, sr=_df_state.sr())
        
        enhanced = enhance(_model, _df_state, audio)
        
        save_audio(output_path, enhanced, _df_state.sr())
        
        logger.info(f"Audio berhasil dibersihkan dan disimpan ke: {output_path}")
        return True
        
    except Exception as e:
        logger.error(f"Gagal memproses audio dengan DeepFilterNet: {str(e)}")
        return False

