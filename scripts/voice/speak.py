"""Speaks lines with a voice made from a description: python3 speak.py <jobs.json> <folder>
jobs.json: [{"name", "text", "instruct", "seed", "lang": "English" or "Chinese", "steps": how far, to audition a voice}, …]
The maker's own package and model (pip install qwen-tts; Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign, Apache-2.0). Twelve and a half steps are a second of
sound. The same seed, description and words give the same take again."""
import json, os, sys
import soundfile as sf, torch
from qwen_tts import Qwen3TTSModel

m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cuda:0" if torch.cuda.is_available() else "cpu", dtype=torch.bfloat16)
for j in json.load(open(sys.argv[1])):
    f = os.path.join(sys.argv[2], j["name"] + ".wav")
    if os.path.exists(f): continue
    zh = j.get("lang") == "Chinese"; torch.manual_seed(j["seed"])
    w, sr = m.generate_voice_design(text=j["text"], language=j.get("lang", "English"), instruct=j["instruct"], max_new_tokens=j.get("steps") or int(12.5 * (4 + len(j["text"]) * (.3 if zh else .095))))
    sf.write(f, w[0], sr); print(j["name"], round(len(w[0]) / sr, 1), "s", flush=True)
