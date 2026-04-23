import os
import sys
from pathlib import Path

# Coba import library. Jika belum ada, script akan install otomatis (untuk kenyamanan)
try:
    from huggingface_hub import snapshot_download
except ImportError:
    print("Library 'huggingface_hub' tidak ditemukan. Sedang menginstall...")
    os.system(f"{sys.executable} -m pip install huggingface_hub")
    from huggingface_hub import snapshot_download

def download_xtts_model():
    # 1. Tentukan lokasi folder: backend/models/xtts_v2
    # Script ini diasumsikan ada di folder backend/
    base_dir = Path(__file__).resolve().parent
    model_dir = base_dir / "models" / "xtts_v2"
    
    print(f"Target Folder: {model_dir}")
    
    # Buat folder jika belum ada
    if not model_dir.exists():
        print(f"Membuat folder {model_dir}...")
        model_dir.mkdir(parents=True, exist_ok=True)
    else:
        print("Folder sudah ada.")

    print("\n[Mulai Download] Mengambil model XTTS-v2 dari Coqui (HuggingFace)...")
    print("Ini akan memakan waktu tergantung internet Anda (Ukuran ~2 GB).")
    print("JANGAN DIMATIKAN sampai selesai.\n")

    try:
        # Download semua file penting (.pth dan .json)
        local_path = snapshot_download(
            repo_id="coqui/XTTS-v2",
            local_dir=model_dir,
            allow_patterns=["*.json", "*.pth"], 
            local_dir_use_symlinks=False
        )
        print(f"\n[SUKSES] Model berhasil didownload ke: {local_path}")
        print("Sekarang Anda bisa mengaktifkan mode REAL di config.")
        
    except Exception as e:
        print(f"\n[ERROR] Gagal download: {e}")

if __name__ == "__main__":
    confirm = input("Script ini akan mendownload file ~2GB. Lanjut? (y/n): ")
    if confirm.lower() == 'y':
        download_xtts_model()
    else:
        print("Download dibatalkan.")
