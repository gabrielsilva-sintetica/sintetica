# yt_legendas_vm.py — baixa SÓ o texto da legenda de vídeos do YouTube (nada de vídeo nem áudio).
#
# Roda na VM do Colab (chamado por colab_legendas.sh, via `colab exec -f`) ou em qualquer máquina com IP não bloqueado.
# Entrada: /content/yl/ids.txt (um ID de 11 caracteres por linha; linhas com # são ignoradas).
# Saída:   /content/yl/out/<ID>.txt  (cabeçalho + linhas "[mm:ss] texto", blocos de ~30 s)
#          /content/yl/out/_status.tsv (ID, rota, idioma, tipo, palavras ou o erro)
#
# É idempotente: pula o ID que já tem <ID>.txt. Cada chamada processa no máximo LOTE IDs e para antes de ~140 s,
# porque o `colab exec` desiste em 170 s (tools/colab/README.md do VELUNA). Chame de novo até imprimir FALTAM 0.
#
# Rotas, na ordem (as mesmas dos sites de legenda — DownSub, youtube-transcript.io: o servidor deles lê a faixa de
# legenda do player e devolve o texto; aqui o "servidor" é a VM):
#   A) youtube-transcript-api: lê a lista de faixas do player e baixa a faixa (manual > automática), en > pt;
#   B) yt-dlp --skip-download --write-subs --write-auto-subs --sub-format json3: mesma faixa por outro cliente.
import json, os, re, subprocess, sys, time, glob

BASE = "/content/yl"
OUT = os.path.join(BASE, "out")
LOTE = int(os.environ.get("YL_LOTE", "12"))
LIMITE_S = 140
IDIOMAS = ["en", "en-US", "en-GB", "pt", "pt-BR"]
os.makedirs(OUT, exist_ok=True)
t0 = time.time()


def mmss(s):
    s = int(s)
    return f"{s // 3600}:{s % 3600 // 60:02d}:{s % 60:02d}" if s >= 3600 else f"{s // 60:02d}:{s % 60:02d}"


def blocos(trechos, janela=30):
    """trechos = [(inicio_s, texto)] -> linhas '[mm:ss] texto' agrupadas em janelas de ~30 s."""
    linhas, ini, buf = [], None, []
    for st, tx in trechos:
        tx = re.sub(r"\s+", " ", tx.replace("\n", " ")).strip()
        if not tx:
            continue
        if ini is None:
            ini = st
        if st - ini >= janela and buf:
            linhas.append(f"[{mmss(ini)}] " + " ".join(buf))
            ini, buf = st, []
        buf.append(tx)
    if buf:
        linhas.append(f"[{mmss(ini)}] " + " ".join(buf))
    return linhas


def rota_a(vid):
    from youtube_transcript_api import YouTubeTranscriptApi
    api = YouTubeTranscriptApi()
    lista = api.list(vid)
    faixa, tipo = None, None
    try:
        faixa, tipo = lista.find_manually_created_transcript(IDIOMAS), "manual"
    except Exception:
        faixa, tipo = lista.find_generated_transcript(IDIOMAS), "automática"
    dados = faixa.fetch()
    return [(s.start, s.text) for s in dados.snippets], faixa.language_code, tipo


def rota_b(vid):
    tmp = os.path.join(BASE, "_b")
    os.makedirs(tmp, exist_ok=True)
    for f in glob.glob(os.path.join(tmp, vid + "*")):
        os.remove(f)
    cmd = [sys.executable, "-m", "yt_dlp", "--skip-download", "--write-subs", "--write-auto-subs",
           "--sub-langs", "en.*,en,pt.*", "--sub-format", "json3", "-o", os.path.join(tmp, "%(id)s"),
           "https://www.youtube.com/watch?v=" + vid]
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=90)
    arqs = sorted(glob.glob(os.path.join(tmp, vid + "*.json3")), key=lambda p: (".en." not in p, "orig" in p))
    if not arqs:
        raise RuntimeError((r.stderr or r.stdout).strip().splitlines()[-1][:200] if (r.stderr or r.stdout) else "sem faixa")
    arq = arqs[0]
    d = json.load(open(arq, encoding="utf-8"))
    trechos = []
    for ev in d.get("events", []):
        tx = "".join(sg.get("utf8", "") for sg in ev.get("segs", []) or [])
        if tx.strip():
            trechos.append((ev.get("tStartMs", 0) / 1000, tx))
    lang = os.path.basename(arq)[len(vid) + 1:].rsplit(".", 1)[0]
    return trechos, lang, "yt-dlp"


ids = []
for ln in open(os.path.join(BASE, "ids.txt"), encoding="utf-8"):
    ln = ln.strip().split()[0] if ln.strip() else ""
    if re.fullmatch(r"[A-Za-z0-9_-]{11}", ln):
        ids.append(ln)
pend = [v for v in ids if not os.path.exists(os.path.join(OUT, v + ".txt"))]
st = open(os.path.join(OUT, "_status.tsv"), "a", encoding="utf-8")
feitos = 0
for vid in pend[:LOTE]:
    if time.time() - t0 > LIMITE_S:
        break
    erros = []
    for nome, rota in (("A", rota_a), ("B", rota_b)):
        try:
            trechos, lang, tipo = rota(vid)
            linhas = blocos(trechos)
            pal = sum(len(l.split()) - 1 for l in linhas)
            with open(os.path.join(OUT, vid + ".txt"), "w", encoding="utf-8") as f:
                f.write(f"# {vid} · rota {nome} · {lang} · {tipo} · {pal} palavras\n")
                f.write("\n".join(linhas) + "\n")
            st.write(f"{vid}\t{nome}\t{lang}\t{tipo}\t{pal}\n")
            print(f"OK {vid} rota {nome} {lang} {tipo} {pal} palavras")
            break
        except Exception as e:
            erros.append(f"{nome}: {type(e).__name__}: {str(e).strip().splitlines()[0][:160] if str(e).strip() else ''}")
    else:
        st.write(f"{vid}\tERRO\t\t\t{' | '.join(erros)}\n")
        open(os.path.join(OUT, vid + ".txt.erro"), "w").write("\n".join(erros))
        print(f"ERRO {vid} {' | '.join(erros)}")
    feitos += 1
st.close()
faltam = len([v for v in ids if not os.path.exists(os.path.join(OUT, v + ".txt"))
              and not os.path.exists(os.path.join(OUT, v + ".txt.erro"))])
print(f"FEITOS {feitos} FALTAM {faltam}")
