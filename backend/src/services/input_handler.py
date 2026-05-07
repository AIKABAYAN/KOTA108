import os
import uuid
from typing import Optional, Tuple
from fastapi import UploadFile, HTTPException
from src.core import config
from src.utils.pdf_engine import extract_text_from_pdf 

def validate_and_parse_input(
    input_text: Optional[str] = None, 
    pdf_document: Optional[UploadFile] = None,
    session_id: str = None
) -> Tuple[str, str, str]:
    """
    PSPEC-002: Validasi dan Parsing Input
    Input: input_text, pdf_document, session_id
    Output: extracted_text, pdf_document_path, temp_session_folder
    """
 
    if not input_text and not pdf_document:
        raise HTTPException(status_code=400, detail="Teks atau PDF harus disediakan.")
    if input_text and pdf_document:
        raise HTTPException(status_code=400, detail="Hanya boleh salah satu: Teks saja atau PDF saja.")

    if not session_id:
        session_id = str(uuid.uuid4())
    temp_session_folder = os.path.join(config.TEMP_DIR, session_id)
    os.makedirs(temp_session_folder, exist_ok=True)

    extracted_text = ""
    pdf_document_path = ""

    if input_text:
        extracted_text = input_text
    
    elif pdf_document:
        if pdf_document.content_type != "application/pdf":
            raise HTTPException(status_code=400, detail="Hanya mendukung file PDF.")
        
        pdf_document_path = os.path.join(temp_session_folder, pdf_document.filename)
        with open(pdf_document_path, "wb") as buffer:
            buffer.write(pdf_document.file.read())

        extracted_text = extract_text(pdf_document_path)

    return extracted_text, pdf_document_path, temp_session_folder


def extract_text(pdf_document_path: str) -> str:
    """
    PSPEC-003: Ekstraksi Konten Dokumen
    Input: pdf_document_path
    Output: extracted_text
    """
    if not os.path.exists(pdf_document_path):
        raise FileNotFoundError(f"File PDF tidak ditemukan di {pdf_document_path}")

    try:
        extracted_text = extract_text_from_pdf(pdf_document_path)
        
        if not extracted_text.strip():
            raise HTTPException(status_code=400, detail="PDF kosong atau tidak bisa dibaca.")
            
        return extracted_text
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal ekstrak PDF: {str(e)}")
