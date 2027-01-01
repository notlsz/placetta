"""Reads a many-layered picture, cleans each layer, and develops any mix of them."""
import numpy as np, OpenEXR, oidn, os, sys
def read(path):
    f = OpenEXR.File(path); out = {}
    for p in f.parts:
        n = p.name().replace("ViewLayer.", ""); c = [np.asarray(v.pixels, dtype=np.float32) for v in p.channels.values()]; out[n] = c[0] if len(c) == 1 else np.stack(c, -1)
    return out
_dev = None
import ctypes, glob
_so = ctypes.CDLL(sorted(glob.glob(os.path.join(os.path.dirname(oidn.__file__), "lib.linux.x64", "*OpenImageDenoise*")))[0]); _flag = _so.oidnSetFilter1b; _flag.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_bool]; _flag.restype = None
def clean(c, alb, nrm, hdr=True):
    global _dev
    if _dev is None: _dev = oidn.NewDevice(); oidn.CommitDevice(_dev)
    c = np.ascontiguousarray(c[..., :3], dtype=np.float32); a = np.ascontiguousarray(alb[..., :3], dtype=np.float32); n = np.ascontiguousarray(nrm[..., :3], dtype=np.float32); o = np.zeros_like(c)
    k = np.percentile(c.max(-1), 99.5) or 1.0; c = c / max(k, 1e-9)   # each layer at a like brightness, so dim ones are cleaned as well as bright ones
    f = oidn.NewFilter(_dev, "RT"); h, w = c.shape[:2]
    for name, im in (("color", c), ("albedo", a), ("normal", n), ("output", o)): oidn.SetSharedFilterImage(f, name, im, oidn.FORMAT_FLOAT3, w, h)
    _flag(f, b"hdr", 1)
    oidn.CommitFilter(f); oidn.ExecuteFilter(f); e = oidn.GetDeviceError(_dev); oidn.ReleaseFilter(f)
    if e and e[0]: print("oidn", e)
    return o * k
def layers(path, cache=None):
    if cache and os.path.exists(cache): z = np.load(cache); return {k: z[k] for k in z.files}
    d = read(path); alb, nrm = d["Denoising Albedo"], d["Denoising Normal"]; out = {"_z": d["Depth"].squeeze(), "_a": d["Combined"][..., 3] if d["Combined"].shape[-1] > 3 else np.ones(d["Combined"].shape[:2], np.float32), "_alb": alb[..., :3], "_n": nrm[..., :3]}
    for n, c in d.items():
        if n.startswith("Combined_"): out[n[9:]] = clean(c, alb, nrm)
    if cache: np.savez(cache, **{k: v.astype(np.float16) if not k.startswith("_z") else v for k, v in out.items()})
    return out
# AgX, as Blender develops it, in a few lines (Benjamin Wrensch's fit)
M = np.array([[0.842479062253094, 0.0784335999999992, 0.0792237451477643], [0.0423282422610123, 0.878468636469772, 0.0791661274605434], [0.0423756549057051, 0.0784336, 0.879142973793104]])
MI = np.array([[1.19687900512017, -0.0980208811401368, -0.0990297440797205], [-0.0528968517574562, 1.15190312990417, -0.0989611768448433], [-0.0529716355144438, -0.0980434501171241, 1.15107367264116]])
def agx(c, ev=0.0, punch=1.12, sat=1.08):
    c = np.maximum(c, 0) * 2.0 ** ev; c = c @ M.T; c = np.clip((np.log2(np.maximum(c, 1e-10)) + 12.47393) / 16.5, 0, 1); x2 = c * c; x4 = x2 * x2
    c = 15.5 * x4 * x2 - 40.14 * x4 * c + 31.96 * x4 - 6.868 * x2 * c + 0.4298 * x2 + 0.1191 * c - 0.00232
    l = (c @ np.array([.2126, .7152, .0722]))[..., None]; c = np.maximum(c, 0) ** punch; c = l ** punch + sat * (c - l ** punch); return np.clip(c @ MI.T, 0, 1)   # display-encoded already
def save(img, path): from PIL import Image; Image.fromarray((np.clip(img, 0, 1) * 255 + .5).astype(np.uint8)).save(path)
