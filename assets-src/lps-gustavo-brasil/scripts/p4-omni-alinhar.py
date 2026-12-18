#!/usr/bin/env python3
"""P4 (logos animadas), caminho Omni: do MP4 do Gemini Omni (1280x720, 24 fps, logo sendo escrita da esquerda para a direita) ao zip de
quadros PNG ALINHADOS ao quadro da logo oficial (o mesmo de p4-preparar-entradas-omni.py), prontos para `p4-compor.py --modo cobertura
--sem-reverter`.

O Omni reenquadra a logo (escala e posição diferentes da entrada) e a redesenha de leve. Alinhamento:
  1) caixa dos pixels claros do ÚLTIMO quadro do vídeo (logo pronta) × caixa da logo oficial no quadro → escala e deslocamento iniciais;
  2) refino por ECC (cv2.findTransformECC, afim) sobre a luma suavizada, último quadro × logo oficial sobre preto.
Os quadros são recortados do vídeo e reamostrados (INTER_AREA/LINEAR) para o quadro da logo; saem `--n` quadros uniformemente espaçados em
[`--t0`,`--t1`] s (o desenho dura mais que 2 s; a compressão no tempo é só de ritmo). Grava também o relatório do alinhamento (SSIM/PSNR
do último quadro alinhado contra a oficial, só como informação: a composição usa os pixels oficiais).
Sem credencial, sem dado pessoal. Uso: python -I p4-omni-alinhar.py <video.mp4> <entrada-dir> <nome-omni> <saida.zip> --t0 0 --t1 3.6 --n 49"""
import argparse
import io
import json
import subprocess
import tempfile
import zipfile
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument("video")
ap.add_argument("entrada")
ap.add_argument("nome", help="ex.: omni-ac-horizontal")
ap.add_argument("saida")
ap.add_argument("--t0", type=float, default=0.0)
ap.add_argument("--t1", type=float, default=4.0)
ap.add_argument("--n", type=int, default=49)
ap.add_argument("--lim-caixa", type=float, default=0.08, help="limiar de brilho (0..1) para achar a caixa da logo no quadro de referência do vídeo; suba se o fundo tiver ruído claro")
ap.add_argument("--so-x", action="store_true", help="mapeia só o eixo x pelas caixas (y fica como está): para --cob-fonte frente quando o gerador mudou a proporção da logo")
ap.add_argument("--sem-ecc", action="store_true", help="só a caixa (escala+deslocamento): use quando o layout do gerador difere da logo oficial e o ECC não converge")
ap.add_argument("--fim", type=float, default=None, help="instante (s) do quadro de referência 'logo pronta' (padrão: o último do vídeo)")
a = ap.parse_args()

ent = Path(a.entrada)
meta = json.loads((ent / f"{a.nome}.json").read_text(encoding="utf-8"))
W, H = meta["quadro"]
lw, lh = meta["logo_no_quadro"]
x0, y0 = meta["posicao"]
logo = np.asarray(Image.open(ent / f"{a.nome}-logo.png").convert("RGBA"), dtype=np.float32) / 255.0
O = logo[..., :3] * logo[..., 3:4]

tmp = Path(tempfile.mkdtemp(prefix="p4omni_"))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.video, str(tmp / "%04d.png")], check=True)
arqs = sorted(tmp.glob("*.png"))
fps = 24.0
quadros = [np.asarray(Image.open(p).convert("RGB"), dtype=np.float32) / 255.0 for p in arqs]
vh, vw = quadros[0].shape[:2]


def caixa(img, lim=0.08):
    m = img.max(axis=2) > lim
    ys, xs = np.where(m)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


ref_i = len(quadros) - 1 if a.fim is None else int(round(a.fim * fps))
ref = quadros[ref_i]
bx = caixa(ref, a.lim_caixa)
bo = caixa(O)
sx = (bo[2] - bo[0]) / (bx[2] - bx[0])
sy = (bo[3] - bo[1]) / (bx[3] - bx[1])
s = (sx + sy) / 2
# matriz 2x3 que leva coordenadas do vídeo -> coordenadas do quadro da logo
M0 = np.array([[s, 0, bo[0] - s * bx[0]], [0, s, bo[1] - s * bx[1]]], np.float32)
if a.so_x:
    M0 = np.array([[sx, 0, bo[0] - sx * bx[0]], [0, 1, 0]], np.float32)
est = cv2.warpAffine(ref, M0, (W, H), flags=cv2.INTER_LINEAR)
g = lambda z: cv2.GaussianBlur(0.2126 * z[..., 0] + 0.7152 * z[..., 1] + 0.0722 * z[..., 2], (0, 0), 2.0).astype(np.float32)
alvo, mov = g(O), g(est)
warp = np.eye(2, 3, dtype=np.float32)
try:
    cc, warp = cv2.findTransformECC(alvo, mov, warp, cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 300, 1e-6), None, 5)
except cv2.error as e:  # sem convergência: fica com a estimativa por caixas
    cc = -1.0
# composição das duas transformações: vídeo -> estimativa -> refino (warp leva 'est' para o alvo, usando WARP_INVERSE_MAP)
A1 = np.vstack([M0, [0, 0, 1]])
A2 = np.vstack([warp, [0, 0, 1]])
Atot = (np.linalg.inv(A2) @ A1)[:2]  # leva vídeo -> alvo
if a.sem_ecc:
    Atot = M0.copy()
    cc = -1.0
final = cv2.warpAffine(ref, Atot.astype(np.float32), (W, H), flags=cv2.INTER_LINEAR)


def mapas(x, y):
    C1, C2 = 0.01 ** 2, 0.03 ** 2
    gg = lambda z: cv2.GaussianBlur(z, (11, 11), 1.5)
    mx, my = gg(x), gg(y)
    sxx, syy, sxy = gg(x * x) - mx * mx, gg(y * y) - my * my, gg(x * y) - mx * my
    return ((2 * mx * my + C1) * (2 * sxy + C2)) / ((mx * mx + my * my + C1) * (sxx + syy + C2))


mask = cv2.dilate((logo[..., 3] > 0.02).astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
Lf = 0.2126 * final[..., 0] + 0.7152 * final[..., 1] + 0.0722 * final[..., 2]
Lo = 0.2126 * O[..., 0] + 0.7152 * O[..., 1] + 0.0722 * O[..., 2]
ssim = float(mapas(Lo, Lf)[mask].mean())
mse = float(((final - O) ** 2)[mask].mean())
psnr = float(10 * np.log10(1 / max(mse, 1e-12)))

i0, i1 = int(round(a.t0 * fps)), min(int(round(a.t1 * fps)), len(quadros) - 1)
idx = np.unique(np.round(np.linspace(i0, i1, a.n)).astype(int))
Path(a.saida).parent.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(a.saida, "w", zipfile.ZIP_STORED) as z:
    for k, i in enumerate(idx):
        q = cv2.warpAffine(quadros[i], Atot.astype(np.float32), (W, H), flags=cv2.INTER_LINEAR)
        b = io.BytesIO()
        Image.fromarray((np.clip(q, 0, 1) * 255).round().astype(np.uint8)).save(b, "PNG")
        z.writestr(f"{k:03d}.png", b.getvalue())
rel = {"video": a.video, "video_dim": [vw, vh], "quadros_video": len(quadros), "ref_i": ref_i,
       "caixa_video": [int(v) for v in bx], "caixa_oficial": [int(v) for v in bo], "escala_inicial": round(float(s), 4),
       "ecc": round(float(cc), 4), "afim_video_para_quadro": Atot.round(5).tolist(),
       "ultimo_quadro_alinhado_vs_oficial": {"ssim_luma": round(ssim, 4), "psnr_db": round(psnr, 2)},
       "t0": a.t0, "t1": a.t1, "n_pedido": a.n, "n_saida": int(len(idx)), "indices_video": [int(v) for v in idx]}
Path(a.saida).with_suffix(".alinhamento.json").write_text(json.dumps(rel, indent=1), encoding="utf-8")
print(json.dumps({k: rel[k] for k in ["escala_inicial", "ecc", "ultimo_quadro_alinhado_vs_oficial", "n_saida"]}))
Image.fromarray((np.clip(final, 0, 1) * 255).round().astype(np.uint8)).save(Path(a.saida).with_suffix(".ref-alinhada.png"))
