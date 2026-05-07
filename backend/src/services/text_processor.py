import re
from typing import List
from langchain_text_splitters import RecursiveCharacterTextSplitter
from src.utils.text_helpers import replace_symbols_with_text 

_text_splitter = RecursiveCharacterTextSplitter(
    chunk_size=100,
    chunk_overlap=0,
    separators=["\n\n", "\n", ". ", "? ", "! ", ", ", " ", ""],
    keep_separator="end"
)

def sanitize_text(input_data: str) -> str:
    """
    PSPEC-004: Sanitasi Teks dan Format List
    Input: input_data
    Output: sanitized_text
    """

    sanitized_text = input_data.replace('\r\n', '\n').replace('\r', '\n').strip()

    lines = sanitized_text.split('\n')
    processed_lines = []
    
    for line in lines:
        line_strip = line.strip()

        if re.match(r'^(\d+\.|-|\*)\s', line_strip):

            if line_strip and line_strip[-1] not in ['.', '!', '?', ':', ';']:
                line = line.strip() + '.'
        processed_lines.append(line)

    return "\n".join(processed_lines)


def chunk_text(sanitized_text: str) -> List[str]:
    """
    PSPEC-005: Pemecahan Teks Rekursif
    Input: sanitized_text
    Output: text_chunks
    """

    text_chunks = _text_splitter.split_text(sanitized_text)

    return [chunk.strip() for chunk in text_chunks if chunk.strip()]


def normalize_symbols(text_chunks: List[str]) -> List[str]:
    """
    PSPEC-006: Ekspansi Simbol dan Normalisasi
    Input: text_chunks
    Output: normalized_text_chunks
    """
    normalized_text_chunks = []
    
    for chunk in text_chunks:
        expanded_text = replace_symbols_with_text(chunk)

        clean_chunk = re.sub(r'\s+', ' ', expanded_text).strip()
        
        normalized_text_chunks.append(clean_chunk)
        
    return normalized_text_chunks
