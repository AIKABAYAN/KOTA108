
import librosa
import numpy as np
from scipy.spatial.distance import cosine

def load_audio_and_extract_mfccs(audio_path, sr=22050, n_mfcc=13):
    """
    Loads an audio file and extracts MFCC features.
    """
    try:
        y, sr = librosa.load(audio_path, sr=sr)
        mfccs = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=n_mfcc)
        return mfccs
    except Exception as e:
        print(f"Error loading or extracting MFCCs from {audio_path}: {e}")
        return None

def compare_mfccs(mfccs1, mfccs2):
    """
    Compares two sets of MFCC features using cosine similarity.
    Returns a similarity score between 0 and 1.
    """
    if mfccs1 is None or mfccs2 is None:
        return 0.0

    if mfccs1.shape[0] != mfccs2.shape[0]:
        print("Warning: MFCCs have different number of features. Cannot compare.")
        return 0.0

    mfccs1_mean = np.mean(mfccs1, axis=1)
    mfccs2_mean = np.mean(mfccs2, axis=1)

    similarity = 1 - cosine(mfccs1_mean, mfccs2_mean)
    return similarity

def calculate_similarity_percentage(similarity_score):
    """
    Converts a similarity score (0 to 1) to a percentage.
    """
    return similarity_score * 100


if __name__ == "__main__":
    reference_audio_path = "../data/references/default.wav"
    generated_audio_path = "../data/output/FULL_AUDIO_3eee697b-44d5-4774-858d-298b30c6e653.mp3" 

    print(f"Loading and extracting MFCCs for {reference_audio_path}...")
    mfccs_ref = load_audio_and_extract_mfccs(reference_audio_path)

    print(f"Loading and extracting MFCCs for {generated_audio_path}...")
    mfccs_gen = load_audio_and_extract_mfccs(generated_audio_path)

    if mfccs_ref is not None and mfccs_gen is not None:
        similarity = compare_mfccs(mfccs_ref, mfccs_gen)
        percentage = calculate_similarity_percentage(similarity)
        print(f"Similarity between reference and generated audio: {percentage:.2f}%")
    else:
        print("Could not compare audio files.")
