import logging
import sys
import os
import warnings

def setup_logger(name="kota108"):
    warnings.filterwarnings("ignore", category=UserWarning, module="torchaudio.*")
    warnings.filterwarnings("ignore", category=UserWarning, module="df.*")

    logger = logging.getLogger(name)
    if logger.hasHandlers():
        return logger

    logger.setLevel(logging.INFO)

    env = os.getenv("APP_ENV", "development").lower()

    ch = logging.StreamHandler(sys.stdout)

    if env == "production":
        ch.setLevel(logging.WARNING)
        formatter = logging.Formatter('%(asctime)s - [%(levelname)s] - %(name)s - %(message)s')
    else:
        ch.setLevel(logging.INFO)
        formatter = logging.Formatter('%(asctime)s | %(levelname)-8s | %(message)s', datefmt='%H:%M:%S')

    ch.setFormatter(formatter)
    logger.addHandler(ch)

    return logger

logger = setup_logger()
