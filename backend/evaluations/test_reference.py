import os
import sys
import time
import argparse
from pathlib import Path

# --- Setup Sys Path agar bisa import module src ---
current_dir = os.path.dirname(os.path.abspath(__file__))
backend_root = os.path.abspath(os.path.join(current_dir, '..'))
if backend_root not in sys.path:
    sys.path.insert(0, backend_root)

# Import Dependencies
try:
    from src.services.tts_engine import tts_engine
    from src.utils.text_processor import text_processor
    from src.utils.pdf_reader import read_pdf_content as pdf_util_read_pdf_content
except ImportError:
    print("❌ Gagal import module. Pastikan script ini ada di folder backend/evaluations")
    sys.exit(1)

def read_file_content(filepath):
    """Membaca konten file TXT atau PDF"""
    path = Path(filepath)
    if not path.exists():
        raise FileNotFoundError(f"File tidak ditemukan: {filepath}")

    ext = path.suffix.lower()
    
    if ext == '.txt':
        with open(path, 'r', encoding='utf-8') as f:
            return f.read()
            
    elif ext == '.pdf':
        return pdf_util_read_pdf_content(path)
    else:
        raise ValueError(f"Format '{ext}' tidak didukung (Gunakan .txt/.pdf)")

def run_test(filename):
    # Cari file di folder references
    ref_dir = os.path.join(backend_root, "references")
    filepath = os.path.join(ref_dir, filename)

    print(f"\n📂 Membaca file: {filepath}")
    text = read_file_content(filepath)
    
    if not text.strip():
        print("❌ File kosong.")
        return

    print(f"📄 Teks terbaca: {len(text)} karakter")
    
    # Chunking
    print(f"✂️  Chunking...")
    chunks = text_processor.smart_chunk(text)
    print(f"📊 Total: {len(chunks)} chunks")

    # Output Dir
    session_id = f"TEST_{Path(filename).stem}"
    output_dir = os.path.join(current_dir, "results", session_id)

    print(f"🚀 Mulai TTS (Output: {session_id})...")
    start_time = time.time()
    
    # Generate
    result = tts_engine.generate_chunks_audio(
        chunks=chunks,
        session_id=session_id,
        session_folder_path=output_dir,
        language="en"
    )
    
    duration = time.time() - start_time
    print(f"\n✅ Selesai dalam {duration:.2f} detik.")
    
    success_count = sum(1 for c in result['results'] if c.get('success'))
    print(f"🎉 Sukses: {success_count}/{len(chunks)} chunk.")
    
    # Instruksi Copy
    print("\n" + "="*50)
    print("📝 AMBIL FILE KE WINDOWS:")
    print(f"docker compose cp backend:{output_dir.replace(os.sep, '/')} backend/evaluations/results/")
    print("="*50 + "\n")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument('filename', help='Nama file di references (cth: PDF-Ref.pdf)')
    args = parser.parse_args()
    run_test(args.filename)
