# yt_frames_vm.py — tira N quadros de um TRECHO de um vídeo do YouTube (nunca do vídeo inteiro).
#
# Roda na VM do Colab (chamado por colab_frames.sh). Use só depois de ler a legenda e marcar o trecho em que o visual
# importa (uma demonstração, um layout, uma animação). Entrada: /content/yf/trechos.txt, uma linha por trecho:
#   <ID> <inicio mm:ss> <fim mm:ss> [quadros=30]
# Saída: /content/yf/out/<ID>_<inicio>-<fim>/q001.jpg … e _folha.jpg (folha de contato 6 colunas), sem vídeo.
#
# Baixa só a faixa de VÍDEO do trecho (sem áudio), em até 720p, com `yt-dlp --download-sections`; extrai os quadros
# espaçados por igual com ffmpeg; apaga o trecho. Idempotente: pula o trecho que já tem _folha.jpg.
import os, re, subprocess, sys, glob, shutil, time

BASE = "/content/yf"
OUT = os.path.join(BASE, "out")
os.makedirs(OUT, exist_ok=True)
t0 = time.time()


def seg(t):
    p = [int(x) for x in t.split(":")]
    return sum(v * 60 ** i for i, v in enumerate(reversed(p)))


for ln in open(os.path.join(BASE, "trechos.txt"), encoding="utf-8"):
    c = ln.split()
    if len(c) < 3 or ln.startswith("#") or not re.fullmatch(r"[A-Za-z0-9_-]{11}", c[0]):
        continue
    if time.time() - t0 > 20:   # trecho longo: um por chamada (o exec desiste em 170 s)
        print("PAUSA (tempo); chame de novo"); break
    vid, ini, fim = c[0], c[1], c[2]
    n = int(c[3]) if len(c) > 3 and c[3].isdigit() else 30
    nome = f"{vid}_{ini.replace(':', '')}-{fim.replace(':', '')}"
    dst = os.path.join(OUT, nome)
    if os.path.exists(os.path.join(dst, "_folha.jpg")) or os.path.exists(os.path.join(dst, "_erro.txt")):
        continue
    os.makedirs(dst, exist_ok=True)
    tmp = os.path.join(BASE, "_v")
    shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
    try:
        r = subprocess.run([sys.executable, "-m", "yt_dlp", "-q", "--no-warnings", "-f",
                            "bv*[height<=720][ext=mp4]/bv*[height<=720]/b[height<=720]",
                            "--download-sections", f"*{ini}-{fim}", "-o", os.path.join(tmp, "v.%(ext)s"),
                            "https://www.youtube.com/watch?v=" + vid], capture_output=True, text=True, timeout=140)
        msg = (r.stderr or r.stdout).strip()[-200:]
    except subprocess.TimeoutExpired:
        msg = "download passou de 140 s: divida o trecho"
    vs = glob.glob(os.path.join(tmp, "v.*"))
    if not vs:   # marca o erro para o laço não repetir o mesmo trecho
        open(os.path.join(dst, "_erro.txt"), "w").write(msg)
        print(f"ERRO {nome} {msg}"); continue
    dur = max(1, seg(fim) - seg(ini))
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", vs[0], "-vf", f"fps={n}/{dur},scale=960:-2",
                    "-frames:v", str(n), "-q:v", "3", os.path.join(dst, "q%03d.jpg")], check=False)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", vs[0], "-vf",
                    f"fps={n}/{dur},scale=320:-2,tile=6x{(n + 5) // 6}", "-frames:v", "1", "-q:v", "4",
                    os.path.join(dst, "_folha.jpg")], check=False)
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"OK {nome} {len(glob.glob(os.path.join(dst, 'q*.jpg')))} quadros")
print("FIM")
