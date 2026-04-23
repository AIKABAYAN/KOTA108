
from pathlib import Path
import sys

def read_pdf_content(filepath: Path) -> str:
    """Membaca konten dari file PDF."""
    if not filepath.exists():
        raise FileNotFoundError(f"File tidak ditemukan: {filepath}")

    if filepath.suffix.lower() != '.pdf':
        raise ValueError(f"Format '{filepath.suffix}' tidak didukung (Hanya .pdf)")

    try:
        try:
            from pypdf import PdfReader
            reader = PdfReader(filepath)
            text = ""
            for page in reader.pages:
                text += page.extract_text() + "\n"
            return text
        except ImportError:
            raise ImportError(" Library 'pypdf' tidak ditemukan. Run: pip install pypdf")
        reader = PdfReader(filepath)
        text = ""
        for page in reader.pages:
            text += page.extract_text() + "\n"
        return text
    except ImportError:
        print(" Library 'pypdf' tidak ditemukan. Run: pip install pypdf")
        sys.exit(1)
    except Exception as e:
        raise Exception(f"Gagal membaca PDF: {e}")
