import pathlib

candidates = [
    pathlib.Path("/usr/local/lib/python3.10/site-packages/df/io.py"),
    pathlib.Path("/usr/local/lib/python3.10/dist-packages/df/io.py"),
]

target = None
for p in candidates:
    if p.exists():
        target = p
        break

if target is None:
    print("df/io.py not found in site-packages atau dist-packages, skipping patch")
    exit(0)

code = target.read_text()

old_import = "from torchaudio import AudioMetaData"
new_import = """try:
    from torchaudio import AudioMetaData
except ImportError:
    from dataclasses import dataclass

    @dataclass
    class AudioMetaData:
        sample_rate: int = 0
        num_frames: int = 0
        num_channels: int = 0
        bits_per_sample: int = 0
        encoding: str = \"\""""

code = code.replace(old_import, new_import)

code = code.replace(
    "from torchaudio.backend.common import AudioMetaData",
    new_import
)

old_info = "info: AudioMetaData = ta.info(file, **ikwargs)"
new_info = """try:
        info: AudioMetaData = ta.info(file, **ikwargs)
    except Exception:
        import soundfile as sf
        sf_info = sf.info(file)
        info = AudioMetaData(
            sample_rate=sf_info.samplerate,
            num_frames=sf_info.frames,
            num_channels=sf_info.channels,
            bits_per_sample=16,
            encoding="PCM_S"
        )"""

code = code.replace(old_info, new_info)

target.write_text(code)
print("DeepFilterNet patched successfully!")
