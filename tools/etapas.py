"""Hero 'Método Dacal': gera as 3 etapas (estrutura, luz, cor) de cada peça em 1000x1250."""
import os, sys, subprocess
import numpy as np, cv2
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REF = os.path.join(RAIZ, "_ref"); SITE = os.path.join(RAIZ, "site")
sys.path.insert(0, REF)
from sel import fpath
ESR = os.path.expanduser("~/Documents/L R G Z/Ferramentas/ferramentas/realesrgan")
TINTA = np.array([12, 11, 12], np.float32)[::-1]  # BGR
OSSO = np.array([239, 232, 220], np.float32)[::-1]

def corta(im, r, cx, cy):
    h, w = im.shape[:2]
    if w / h > r:
        nw = round(h * r); x = int(min(max(cx * w - nw / 2, 0), w - nw)); return im[:, x:x + nw]
    nh = round(w / r); y = int(min(max(cy * h - nh / 2, 0), h - nh)); return im[y:y + nh]

def x4(path, nome):
    o = os.path.join(REF, "heroimg", nome + "-x4.png")
    if not os.path.exists(o):
        subprocess.run([os.path.join(ESR, "realesrgan-ncnn-vulkan.exe"), "-i", path, "-o", o, "-n", "realesrgan-x4plus", "-m", os.path.join(ESR, "models")], capture_output=True)
    return o

def xdog(g, sigma=1.4, k=1.6, p=22, eps=0.62, phi=12):
    g = g.astype(np.float32) / 255
    a = cv2.GaussianBlur(g, (0, 0), sigma); b = cv2.GaussianBlur(g, (0, 0), sigma * k)
    s = (1 + p) * a - p * b
    e = np.where(s >= eps, 1.0, 1 + np.tanh(phi * (s - eps)))
    return np.clip(e, 0, 1)  # 1 = papel, 0 = traço

PECAS = {"drop2": ("003", .5, .45), "ano2026": ("043_2", .5, .5), "drop28h": ("068", .5, .42), "drop6": ("001", .5, .45)}
os.makedirs(os.path.join(SITE, "img", "h"), exist_ok=True)
for nome, (k, cx, cy) in PECAS.items():
    src = fpath(k)
    im = cv2.imread(src)
    im = corta(im, .8, cx, cy)
    if im.shape[1] < 1000:
        t = os.path.join(REF, "heroimg", k + ".png"); cv2.imwrite(t, im); im = cv2.imread(x4(t, k))
    im = cv2.resize(im, (1000, 1250), interpolation=cv2.INTER_AREA)
    # cor
    cv2.imwrite(os.path.join(SITE, "img", "h", f"{nome}-c.webp"), im, [cv2.IMWRITE_WEBP_QUALITY, 86])
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
    # luz: estudo de valores, contraste puxado, levemente quente
    cl = cv2.createCLAHE(2.0, (8, 8)).apply(g).astype(np.float32) / 255
    cl = np.clip((cl - .04) / .92, 0, 1) ** 1.08
    luz = (TINTA + (OSSO - TINTA) * cl[..., None]).astype(np.uint8)
    cv2.imwrite(os.path.join(SITE, "img", "h", f"{nome}-l.webp"), luz, [cv2.IMWRITE_WEBP_QUALITY, 84])
    # estrutura: traço em osso sobre tinta
    gs = cv2.bilateralFilter(g, 9, 30, 7).astype(np.float32)
    d = cv2.GaussianBlur(gs, (0, 0), 3.2) - cv2.GaussianBlur(gs, (0, 0), 0.9)
    tr = np.clip((d - 2.5) / 14, 0, 1) ** 0.85  # traço onde a pele escurece
    ed = cv2.Canny(cv2.GaussianBlur(g, (0, 0), 1.6), 40, 110).astype(np.float32) / 255
    tr = np.maximum(tr, cv2.GaussianBlur(ed, (0, 0), .7) * .55)
    est = (TINTA + (OSSO - TINTA) * tr[..., None]).astype(np.uint8)
    cv2.imwrite(os.path.join(SITE, "img", "h", f"{nome}-e.webp"), est, [cv2.IMWRITE_WEBP_QUALITY, 84])
    print(nome)
