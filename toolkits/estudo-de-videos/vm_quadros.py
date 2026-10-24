#!/usr/bin/env python3
"""vm_quadros.py — roda NA VM do Colab: baixa SÓ um trecho do vídeo (até 480p), tira N quadros igualmente espaçados e
monta um mosaico com o instante escrito em cada quadro. O vídeo é apagado no fim; volta só o mosaico (e os quadros, se pedido).

Use depois de ler a transcrição: escolha o trecho em que algo VISUAL importa (código na tela, protótipo, antes/depois)
e peça só ele. Parâmetros por variável de ambiente (o vm.sh grava):
  EV_ID (obrigatório) · EV_INI e EV_FIM em segundos ou mm:ss · EV_N=30 · EV_ALTURA=480 · EV_BASE=/content/ev
Saída: <base>/quadros/<id>_<ini>-<fim>.jpg e a linha "QUADROS_OK <arquivo> <n>" (ou "QUADROS_FALHOU <motivo>").
"""
import os, shutil, subprocess, sys

from PIL import Image, ImageDraw


def seg(v):
    p = [float(x) for x in str(v).split(":")]
    return p[0] * 3600 + p[1] * 60 + p[2] if len(p) == 3 else p[0] * 60 + p[1] if len(p) == 2 else p[0]


def mmss(s):
    s = int(round(s))
    return f"{s // 60:02d}:{s % 60:02d}"


VID = os.environ["EV_ID"]
INI, FIM = seg(os.environ.get("EV_INI", "0")), seg(os.environ.get("EV_FIM", "60"))
N, ALT = int(os.environ.get("EV_N", "30")), int(os.environ.get("EV_ALTURA", "480"))
BASE = os.environ.get("EV_BASE", "/content/ev")
TMP = f"{BASE}/_trecho_{VID}"
DEST = f"{BASE}/quadros"
os.makedirs(DEST, exist_ok=True)
shutil.rmtree(TMP, ignore_errors=True)
os.makedirs(TMP)
JS = ["--js-runtimes", "node"] if shutil.which("node") else []
nome = f"{VID}_{mmss(INI).replace(':', 'm')}-{mmss(FIM).replace(':', 'm')}"

# 1) só o trecho, com corte exato (o ffmpeg recodifica as bordas): stdin desligado em todo subprocess (lição do Prompt-Lens)
r = subprocess.run(["yt-dlp", *JS, "--no-warnings", "-f", f"bv*[height<={ALT}][ext=mp4]/bv*[height<={ALT}]/b[height<={ALT}]/b",
                    "--download-sections", f"*{INI}-{FIM}", "--force-keyframes-at-cuts", "-o", f"{TMP}/trecho.%(ext)s",
                    f"https://www.youtube.com/watch?v={VID}"], capture_output=True, text=True, stdin=subprocess.DEVNULL, timeout=600)
clips = [f for f in os.listdir(TMP) if f.startswith("trecho.")]
if not clips:
    print("QUADROS_FALHOU yt-dlp:", (r.stderr or r.stdout)[-400:])
    sys.exit(1)
clip = f"{TMP}/{clips[0]}"
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", clip],
                           capture_output=True, text=True, stdin=subprocess.DEVNULL).stdout.strip() or (FIM - INI))

# 2) N quadros no MEIO de cada fatia (evita o 1.º quadro preto do corte)
quadros = []
for i in range(N):
    t = (i + 0.5) * dur / N
    out = f"{TMP}/q{i:03d}.jpg"
    subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.3f}", "-i", clip, "-frames:v", "1", "-vf", f"scale=-2:{min(ALT, 360)}",
                    "-q:v", "3", "-y", out], stdin=subprocess.DEVNULL)
    if os.path.exists(out):
        quadros.append((INI + t, out))
if not quadros:
    print("QUADROS_FALHOU ffmpeg: nenhum quadro")
    sys.exit(1)

# 3) mosaico 6 colunas com o instante (tempo do VÍDEO, não do trecho) em cada quadro
w, h = Image.open(quadros[0][1]).size
cols = 6
linhas = (len(quadros) + cols - 1) // cols
mos = Image.new("RGB", (cols * w, linhas * h), "black")
d = ImageDraw.Draw(mos)
for k, (t, f) in enumerate(quadros):
    x, y = k % cols * w, k // cols * h
    mos.paste(Image.open(f), (x, y))
    d.rectangle([x, y, x + 64, y + 20], fill="black")
    d.text((x + 4, y + 4), mmss(t), fill="yellow")
arq = f"{DEST}/{nome}.jpg"
mos.save(arq, quality=85)
if os.environ.get("EV_GUARDAR_QUADROS") == "1":
    os.makedirs(f"{DEST}/{nome}", exist_ok=True)
    for t, f in quadros:
        shutil.copy(f, f"{DEST}/{nome}/{mmss(t).replace(':', 'm')}.jpg")
shutil.rmtree(TMP, ignore_errors=True)  # o vídeo nunca volta e nunca fica
print(f"QUADROS_OK {arq} {len(quadros)}")
