from pypdf import PdfReader
from src.core.logger import logger

def extract_text_from_pdf(pdf_path: str) -> str:
    """
    Mengambil seluruh teks dari file PDF menggunakan library pypdf.
    """
    try:
        reader = PdfReader(pdf_path)
        raw_text = ""
        for page in reader.pages:
            text = page.extract_text()
            if text:
                raw_text += text + "\n"
        
        return raw_text
    except Exception as e:
        logger.error(f"Error reading PDF: {e}")
        raise e
