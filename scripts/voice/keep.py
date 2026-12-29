"""Says new lines in the voice of a take made before: python3 keep.py <take.wav> <its words.txt> <lines.json> <folder>
lines.json: [{"name", "text", "lang": "English" or "Chinese", "seed"}, …]
A voice made from a description (speak.py) is a little different in every take, and climbs as a take goes on. The maker's own way to keep one is its
Base model (pip install qwen-tts; Qwen/Qwen3-TTS-12Hz-1.7B-Base, Apache-2.0): given ten seconds of a take and its words, it goes on in that voice, one
line at a time, in either language. Only ever give it a take made here: never a recording of a person."""
import json, os, sys
import soundfile as sf, torch
from qwen_tts import Qwen3TTSModel

m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cuda:0" if torch.cuda.is_available() else "cpu", dtype=torch.bfloat16)
a, sr = sf.read(sys.argv[1], dtype="float32")
voice = m.create_voice_clone_prompt(ref_audio=(a if a.ndim == 1 else a.mean(1), sr), ref_text=open(sys.argv[2], encoding="utf-8").read().strip(), x_vector_only_mode=False)
for j in json.load(open(sys.argv[3], encoding="utf-8")):
    f = os.path.join(sys.argv[4], j["name"] + ".wav")
    if os.path.exists(f): continue
    zh = j.get("lang") == "Chinese"; torch.manual_seed(j.get("seed", 27))
    w, r = m.generate_voice_clone(text=j["text"], language=j.get("lang", "English"), voice_clone_prompt=voice, max_new_tokens=int(12.5 * (2.5 + len(j["text"]) * (.32 if zh else .11))))
    sf.write(f, w[0], r); print(j["name"], round(len(w[0]) / r, 1), "s", flush=True)
