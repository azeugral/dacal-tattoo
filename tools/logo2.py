"""Logo DA/Cal v2: letras em vetor + linhas (círculo, espiral, retângulos) em vetor, sem fundo invertido."""
import os, numpy as np, cv2, potrace
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
IMG = os.path.join(R, "site", "img")
g = cv2.imread(os.path.join(R, "_ref", "tmp", "logo-x4.png"), 0)
tinta = (g < 128).astype(np.uint8)
k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (21, 21))
op = cv2.morphologyEx(tinta, cv2.MORPH_OPEN, k)
n, lab, st, _ = cv2.connectedComponentsWithStats(op)
letras = np.zeros_like(op)
for i in range(1, n):
    if st[i, cv2.CC_STAT_AREA] > 8000: letras[lab == i] = 1
letras = cv2.dilate(letras, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))) & tinta
linhas = tinta & (1 - cv2.dilate(letras, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))))
n, lab, st, _ = cv2.connectedComponentsWithStats(linhas)
lim = np.zeros_like(linhas)
for i in range(1, n):
    if st[i, cv2.CC_STAT_AREA] > 3000: lim[lab == i] = 1
lim = cv2.dilate(lim, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))  # linha um pouco mais firme
def f(v): return f"{v:.1f}".rstrip("0").rstrip(".")
def trace(mask):
    pl = potrace.Bitmap(mask.astype(bool)).trace(turdsize=60, alphamax=1.0, opticurve=True, opttolerance=0.2)
    out = []
    H, W = mask.shape
    for c in pl:
        pts = [(sg.end_point.x, sg.end_point.y) for sg in c.segments]
        xs_, ys_ = [q[0] for q in pts], [q[1] for q in pts]
        if min(xs_) < 2 and min(ys_) < 2 and max(xs_) > W - 2 and max(ys_) > H - 2: continue  # moldura invertida
        s = c.start_point; d = [f"M{f(s.x)} {f(s.y)}"]
        for sg in c.segments:
            if sg.is_corner: d.append(f"L{f(sg.c.x)} {f(sg.c.y)}L{f(sg.end_point.x)} {f(sg.end_point.y)}")
            else: d.append(f"C{f(sg.c1.x)} {f(sg.c1.y)} {f(sg.c2.x)} {f(sg.c2.y)} {f(sg.end_point.x)} {f(sg.end_point.y)}")
        out.append("".join(d) + "Z")
    return "".join(out)
P = 80
padm = lambda m: np.pad(m, P)
L, N = trace(padm(letras)), trace(padm(lim))
# círculo externo: ajuste pelos pontos do maior componente de linha
ys, xs = np.nonzero(lim)
(cx, cy), r = cv2.minEnclosingCircle(np.column_stack([xs, ys]).astype(np.float32))
pad = 40; x0, y0 = cx - r - pad + P, cy - r - pad + P; w = 2 * (r + pad)
vb = f'{f(x0)} {f(y0)} {f(w)} {f(w)}'
open(os.path.join(IMG, "logo.svg"), "w").write(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" fill="#efe8dc"><path fill-rule="evenodd" d="{L}"/><path fill-rule="evenodd" d="{N}"/></svg>')
open(os.path.join(IMG, "logo-marca.svg"), "w").write(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><circle cx="{f(cx+P)}" cy="{f(cy+P)}" r="{f(r-8)}" fill="none" stroke="#efe8dc" stroke-width="1.3" vector-effect="non-scaling-stroke"/><path fill="#efe8dc" fill-rule="evenodd" d="{L}"/></svg>')
print("ok", cx, cy, r, len(L), len(N))
