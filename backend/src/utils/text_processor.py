import re
from typing import List, Tuple
from langchain_text_splitters import RecursiveCharacterTextSplitter
from evaluations.symbol_replacements import replace_symbols_with_text

_text_splitter = RecursiveCharacterTextSplitter(
    chunk_size=100,
    chunk_overlap=0,
    separators=["\n\n", "\n", ". ", "? ", "! ", ", ", " "],
    keep_separator=False
)

def smart_chunk(text: str) -> List[str]:
    if not text or not text.strip():
        return []
    clean_text = text.replace('\r\n', '\n').replace('\r', '\n').strip()

    lines = clean_text.split('\n')
    processed_lines = []
    for line in lines:
        line_strip = line.strip()
        if re.match(r'^(\d+\.|-|\*)\s', line_strip):
            if line_strip and line_strip[-1] not in ['.', '!', '?', ':', ';']:
                line = line + '.'
        processed_lines.append(line)
 
    clean_text = "\n".join(processed_lines)

    chunks = _text_splitter.split_text(clean_text)
    
    return [c.strip() for c in chunks if c.strip()]


def split_sentences(text: str, language: str = "en") -> List[str]:
    chunks = smart_chunk(text)
    return [replace_symbols_with_text(chunk) for chunk in chunks]