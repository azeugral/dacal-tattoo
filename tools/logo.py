"""Logo DA/Cal (post 099_2): SVG das letras, SVG completo e o ornamento da espiral áurea."""
import os
import numpy as np, cv2, potrace
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = os.path.join(RAIZ, "site")
g = cv2.imread(os.path.join(RAIZ, "_ref", "tmp", "logo-x4.png"), 0)
tinta = (g < 128).astype(np.uint8)
# letras = traço grosso; linhas = o resto
k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (21, 21))
op = cv2.morphologyEx(tinta, cv2.MORPH_OPEN, k)
n, lab, st, _ = cv2.connectedComponentsWithStats(op)
letras = np.zeros_like(op)
for i in range(1, n):
    if st[i, cv2.CC_STAT_AREA] > 8000: letras[lab == i] = 1
letras = cv2.dilate(letras, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))) & tinta
linhas = tinta & (1 - cv2.dilate(letras, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13))))
n, lab, st, _ = cv2.connectedComponentsWithStats(linhas)
lim = np.zeros_like(linhas)
for i in range(1, n):
    if st[i, cv2.CC_STAT_AREA] > 7000: lim[lab == i] = 1
print("letras", letras.sum(), "linhas", lim.sum())

def f(v): return f"{v:.1f}".rstrip("0").rstrip(".")
def trace(mask):
    pl = potrace.Bitmap(mask.astype(bool)).trace(turdsize=40, alphamax=1.0, opticurve=True, opttolerance=0.2)
    out = []
    for c in pl:
        s = c.start_point; d = [f"M{f(s.x)} {f(s.y)}"]
        for sg in c.segments:
            if sg.is_corner: d.append(f"L{f(sg.c.x)} {f(sg.c.y)}L{f(sg.end_point.x)} {f(sg.end_point.y)}")
            else: d.append(f"C{f(sg.c1.x)} {f(sg.c1.y)} {f(sg.c2.x)} {f(sg.c2.y)} {f(sg.end_point.x)} {f(sg.end_point.y)}")
        out.append("".join(d) + "Z")
    return "".join(out)
def bbox(m, pad=20):
    ys, xs = np.nonzero(m); x0, y0 = max(xs.min() - pad, 0), max(ys.min() - pad, 0)
    return x0, y0, min(xs.max() + pad, m.shape[1]) - x0, min(ys.max() + pad, m.shape[0]) - y0
for nome, m in (("logo-letras", letras), ("logo", tinta)):
    x, y, w, h = bbox(m)
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}"><path fill="#efe8dc" fill-rule="evenodd" d="{trace(m)}"/></svg>'
    open(os.path.join(SITE, "img", nome + ".svg"), "w").write(svg)
    print(nome, x, y, w, h)
# ornamento: espiral + círculo em osso (alfa = traço), suavizado
x, y, w, h = bbox(lim, 10)
a = cv2.GaussianBlur(lim[y:y + h, x:x + w].astype(np.float32), (0, 0), 1.0)
a = np.clip(a * 1.6, 0, 1)
rgba = np.dstack([np.full_like(a, 239), np.full_like(a, 232), np.full_like(a, 220), a * 255]).astype(np.uint8)
im = Image.fromarray(rgba, "RGBA"); im.thumbnail((1600, 1600), Image.LANCZOS)
im.save(os.path.join(SITE, "img", "orn", "espiral.webp"), "WEBP", quality=90)
# ícones: letras em osso sobre tinta
L = Image.fromarray((letras * 255).astype(np.uint8)); bx = bbox(letras, 0)
L = L.crop((bx[0], bx[1], bx[0] + bx[2], bx[1] + bx[3]))
for n, nome in ((32, "favicon-32.png"), (180, "apple-touch.png"), (192, "icon-192.png")):
    s = n * .74 / max(L.size); l = L.resize((round(L.width * s), round(L.height * s)), Image.LANCZOS)
    c = Image.new("RGB", (n, n), (12, 11, 12)); c.paste((239, 232, 220), ((n - l.width) // 2, (n - l.height) // 2), l)
    c.save(os.path.join(SITE, "img", nome))
