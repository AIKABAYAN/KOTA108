import re
from num2words import num2words

def replace_symbols_with_text(text: str) -> str:
    """
    PSPEC-006: Symbol Expansion and Number Normalization 
    """

    symbol_map = {
        "%": " percent",
        "$": " dollars",
        "@": " at ",
        "&": " and ",
        "+": " plus ",
        "=": " equals ",
        "/": " slash ",
        "*": " times ",
        "#": " hashtag ",
    }

    for symbol, word in symbol_map.items():
        text = text.replace(symbol, word)

    def replace_num(match):
        number_str = match.group(0)
        try:
            return " " + num2words(float(number_str), lang='en') + " "
        except:
            return number_str

    text = re.sub(r'\d+(?:[.,]\d+)?', replace_num, text)

    text = re.sub(r'[^a-zA-Z0-9.,!? ]', ' ', text)
    text = re.sub(r'\s+', ' ', text).strip()

    return text
