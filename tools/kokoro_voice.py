# kokoro_voice.py — offline Kokoro voice (Apache-2.0, commercial use allowed), used by voice.mjs.
#   uv run --with kokoro-onnx --with soundfile python tools/kokoro_voice.py <voice> <speed> <out.wav>  (text on stdin)
# The model (about 350 MB) downloads once to ~/.cache/kokoro, or to $KOKORO_DIR.
import sys, os, hashlib, urllib.request
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
BASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
FILES = {"kokoro-v1.0.onnx": "7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5",
         "voices-v1.0.bin": "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d"}
voice, speed, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
home = os.environ.get("KOKORO_DIR") or os.path.join(os.path.expanduser("~"), ".cache", "kokoro")
os.makedirs(home, exist_ok=True)
for name, want in FILES.items():
    path = os.path.join(home, name)
    if os.path.exists(path): continue
    part = f"{path}.{os.getpid()}.part"; h = hashlib.sha256()
    with urllib.request.urlopen(BASE + name) as r, open(part, "wb") as f:
        while chunk := r.read(1 << 20): f.write(chunk); h.update(chunk)
    if h.hexdigest() != want: os.remove(part); sys.exit(f"{name}: download does not match the expected file")
    os.replace(part, path)
k = Kokoro(os.path.join(home, "kokoro-v1.0.onnx"), os.path.join(home, "voices-v1.0.bin"))
a, sr = k.create(sys.stdin.read().strip(), voice=voice, speed=speed, lang="en-gb" if voice[0] == "b" else "en-us")
loud = np.where(np.abs(a) > np.abs(a).max() * 0.02)[0]
sf.write(out, a[max(0, loud[0] - int(0.03 * sr)): loud[-1] + int(0.08 * sr)], sr)
