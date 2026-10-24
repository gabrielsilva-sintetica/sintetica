# quadros_local.py — baixa AQUI só os trechos marcados e tira quadros distintos de cada um (sem guardar vídeo).
#
# Por que local: o IP do Colab leva "confirme que não é um robô" ao baixar vídeo (2026-10-24, 2 VMs), e o IP local
# baixa trecho normalmente — o contrário das legendas (local bloqueado, VM livre). Cada lado faz o que consegue.
#
# Uso (no venv do scratchpad, com yt-dlp; ffmpeg no PATH):
#   <scratch>/venv/Scripts/python -I quadros_local.py <trechos.tsv> <pasta_saida> [max_por_trecho=8]
# trechos.tsv: "<ID>\t<ini mm:ss>\t<fim mm:ss>\t<pergunta para o modelo de visão>" (linhas com # são ignoradas)
# Saída: <pasta>/<ID>_<ini>-<fim>/q01.jpg … (1280 px, só quadros DIFERENTES: mpdecimate) e <pasta>/_perguntas.tsv
# O vídeo do trecho vai para uma pasta temporária própria e é apagado logo depois de virar quadros.
import os, sys, glob, shutil, subprocess, tempfile

tsv, saida = sys.argv[1], sys.argv[2]
maxq = int(sys.argv[3]) if len(sys.argv) > 3 else 8
os.makedirs(saida, exist_ok=True)
perg = open(os.path.join(saida, "_perguntas.tsv"), "a", encoding="utf-8")
for ln in open(tsv, encoding="utf-8"):
    c = ln.rstrip("\n").split("\t")
    if ln.startswith("#") or len(c) < 3:
        continue
    vid, ini, fim = c[0].strip(), c[1].strip(), c[2].strip()
    pergunta = c[3].strip() if len(c) > 3 else ""
    nome = f"{vid}_{ini.replace(':', '')}-{fim.replace(':', '')}"
    dst = os.path.join(saida, nome)
    if glob.glob(os.path.join(dst, "q*.jpg")):
        print(f"JA {nome}"); continue
    tmp = tempfile.mkdtemp(prefix="trecho_")
    try:
        r = subprocess.run([sys.executable, "-m", "yt_dlp", "-q", "--no-warnings", "-f",
                            "bv*[height<=720][ext=mp4]/bv*[height<=720]", "--download-sections", f"*{ini}-{fim}",
                            "-o", os.path.join(tmp, "v.%(ext)s"), "https://www.youtube.com/watch?v=" + vid],
                           capture_output=True, text=True, timeout=600, stdin=subprocess.DEVNULL)
        vs = glob.glob(os.path.join(tmp, "v.*"))
        if not vs:
            print(f"ERRO {nome} {(r.stderr or r.stdout).strip()[-160:]}"); continue
        # 1 quadro a cada 4 s, descartando os quase iguais (slide parado), em 1280 px
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", vs[0], "-vf",
                        "fps=1/4,mpdecimate=hi=64*24:lo=64*8:frac=0.4,scale=1280:-2", "-fps_mode", "vfr",
                        "-q:v", "3", os.path.join(tmp, "f%03d.jpg")], stdin=subprocess.DEVNULL, check=False)
        fs = sorted(glob.glob(os.path.join(tmp, "f*.jpg")))
        if not fs:
            print(f"ERRO {nome} sem quadros"); continue
        passo = max(1, len(fs) / maxq)
        escolhidos = [fs[int(i * passo)] for i in range(min(maxq, len(fs)))]
        os.makedirs(dst, exist_ok=True)
        for i, f in enumerate(escolhidos, 1):
            shutil.copy(f, os.path.join(dst, f"q{i:02d}.jpg"))
        perg.write(f"{nome}\t{pergunta}\n"); perg.flush()
        print(f"OK {nome} {len(escolhidos)} de {len(fs)} quadros distintos")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)   # o vídeo nunca fica
perg.close()
