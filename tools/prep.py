"""Imagens do site do Thalison da Cal a partir de _ref/. Rodar da pasta Dacal Tattoo."""
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REF = os.path.join(RAIZ, "_ref"); SITE = os.path.join(RAIZ, "site")
sys.path.insert(0, REF)
from obras import OBRAS
from sel import fpath
ESR = os.path.expanduser("~/Documents/L R G Z/Ferramentas/ferramentas/realesrgan")
TMP = os.path.join(REF, "tmp")

def out(p):
    p = os.path.join(SITE, p); os.makedirs(os.path.dirname(p), exist_ok=True); return p

def x4(src, nome):
    o = os.path.join(TMP, nome + "-x4.png")
    if not os.path.exists(o):
        i = os.path.join(TMP, nome + ".png"); src.convert("RGB").save(i)
        subprocess.run([os.path.join(ESR, "realesrgan-ncnn-vulkan.exe"), "-i", i, "-o", o, "-n", "realesrgan-x4plus", "-m", os.path.join(ESR, "models")], capture_output=True)
    return Image.open(o)

def corta(im, r, cx=.5, cy=.45):
    w, h = im.size
    if w / h > r:
        nw = round(h * r); x = int(min(max(cx * w - nw / 2, 0), w - nw)); return im.crop((x, 0, x + nw, h))
    nh = round(w / r); y = int(min(max(cy * h - nh / 2, 0), h - nh)); return im.crop((0, y, w, y + nh))

def salva(im, path, w, q=82):
    im = im.convert("RGB")
    if im.width != w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(path, "WEBP", quality=q, method=6); return im

CENTRO = {"007": (.5, .4), "018": (.5, .5), "040": (.5, .5), "065": (.5, .4)}
dados = []
for k, f, t in OBRAS:
    im = Image.open(fpath(k)).convert("RGB")
    cx, cy = CENTRO.get(k, (.5, .45))
    im = corta(im, 4 / 5, cx, cy)
    if im.width < 1100: im = x4(im, "p" + k)
    salva(im, out(f"img/p/{k}.webp"), 720, 80)
    salva(im, out(f"img/g/{k}.webp"), 1280, 84)
    dados.append({"c": k, "f": f, "t": t})
open(out("js/obras.js"), "w", encoding="utf8").write("window.OBRAS=" + json.dumps(dados, ensure_ascii=False) + ";\n")
print("obras", len(dados))

# drops artísticos e projetos (4:5 grandes)
EXTRA = {"d2": "003", "d3": "002", "d4": "066", "d6": "001", "d28": "068", "a2026": "043_2", "hiena": "025", "cic6": "006",
         "col4": "022", "col2": "023", "cob": "033", "aguia": "061"}
for n, k in EXTRA.items():
    im = corta(Image.open(fpath(k)).convert("RGB"), 4 / 5, .5, .42)
    if im.width < 1100: im = x4(im, "e" + k)
    salva(im, out(f"img/e/{n}.webp"), 960, 84)

# retrato (card oficial da New Factory, sem o texto)
im = Image.open(os.path.join(REF, "ig", "destaques", "newfactory", "nf_04.jpg")).convert("RGB").crop((72, 82, 592, 568))
im = corta(x4(im, "sobre"), 4 / 5, .38, .5)
salva(im, out("img/sobre.webp"), 900, 84)
# fachada
im = Image.open(os.path.join(REF, "ig", "destaques", "newfactory", "nf_05.jpg")).convert("RGB")
im = im.crop((0, 0, 640, 950))
im = corta(x4(im, "fachada"), 4 / 5, .5, .4)
salva(im, out("img/estudio.webp"), 900, 82)

# ornamento 2: o pássaro do 6º Drop em traço (etapa estrutura), alfa = traço
e = np.asarray(Image.open(out("img/h/drop6-e.webp")).convert("L")).astype(np.float32)
a = np.clip((e - 30) / 160, 0, 1)
H, W = a.shape
yy, xx = np.mgrid[0:H, 0:W]
m = np.clip(1 - (((xx - W * .45) / (W * .30)) ** 2 + ((yy - H * .58) / (H * .40)) ** 2), 0, 1) ** .5
a = a * m
rgba = np.dstack([np.full_like(a, 239), np.full_like(a, 232), np.full_like(a, 220), a * 255]).astype(np.uint8)
Image.fromarray(rgba, "RGBA").crop((int(W * .12), int(H * .16), int(W * .8), int(H * 1))).save(out("img/orn/passaro.webp"), "WEBP", quality=88)

# og + grão
im = Image.open(out("img/h/drop6-c.webp")); c = Image.new("RGB", (1200, 630), (12, 11, 12))
t = corta(im, 1, .5, .5).resize((630, 630)); c.paste(t, (570, 0))
c.save(out("img/og.jpg"), quality=84)
rng = np.random.default_rng(3); n = rng.normal(128, 6, (512, 512)).astype(np.float32)
Image.fromarray(np.clip(n, 0, 255).astype(np.uint8)).save(out("img/grao.webp"), "WEBP", quality=70)
print("ok")
