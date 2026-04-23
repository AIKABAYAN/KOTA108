import os
import logging

try:
    from df.enhance import enhance, init_df, load_audio, save_audio
    DEEPFILTER_AVAILABLE = True
except ImportError:
    DEEPFILTER_AVAILABLE = False
    logging.warning("DeepFilterNet not installed. Audio cleaning will be disabled.")

_model = None
_df_state = None
_device = "cpu"

def load_model():
    global _model, _df_state

    if not DEEPFILTER_AVAILABLE:
        return

    if _model is None:
        print("Loading DeepFilterNet model...")
        _model, _df_state, _ = init_df()
        _model.eval()  
        print("DeepFilterNet model loaded.")

def clean_audio(input_path: str, output_path: str) -> bool:
    """
    Membersihkan noise dari audio menggunakan DeepFilterNet.
    """
    global _model, _df_state

    if not DEEPFILTER_AVAILABLE:
        print("DeepFilterNet unavailable.")
        return False

    try:
        load_model()
        
        if not os.path.exists(input_path):
            print(f"Input file not found: {input_path}")
            return False

        audio, _ = load_audio(input_path, sr=_df_state.sr())

        enhanced_audio = enhance(_model, _df_state, audio)
        
        save_audio(output_path, enhanced_audio, _df_state.sr())
        
        print(f"Audio berhasil dibersihkan dan disimpan di: {output_path}")
        return True
        
    except Exception as e:
        print(f"Error saat membersihkan audio: {str(e)}")
        return False