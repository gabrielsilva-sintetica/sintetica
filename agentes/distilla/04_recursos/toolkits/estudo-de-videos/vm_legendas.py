#!/usr/bin/env python3
"""vm_legendas.py — roda NA VM do Colab (não nesta máquina): para cada ID de <base>/ids.txt grava <base>/saida/<id>.txt com
metadados, descrição, capítulos e a legenda com marcas de tempo [mm:ss].

Por que na VM: desta rede o YouTube devolve IpBlocked/429 para legenda (até no navegador); da VM do Colab a mesma
biblioteca traz a legenda inteira (medido em 2026-10-24). Metadados e descrição saem do mesmo passe.

Ordem da legenda: manual (en, pt) → automática (en, pt) → yt-dlp (.vtt) como reserva. Nada de áudio, nada de vídeo.
Retoma de onde parou: ID com arquivo pronto é pulado. Pausa de 2 a 4 s entre vídeos para não levar 429.
Saída no stdout: uma linha por ID e, no fim, "FIM ok=N falhou=M".
"""
import json, os, random, re, shutil, subprocess, sys, time

BASE = os.environ.get("EV_BASE", "/content/ev")
OUT = f"{BASE}/saida"
os.makedirs(OUT, exist_ok=True)
IDS = [l.split()[0] for l in open(f"{BASE}/ids.txt", encoding="utf-8") if l.strip() and not l.startswith("#")]
JS = ["--js-runtimes", "node"] if shutil.which("node") else []

from youtube_transcript_api import YouTubeTranscriptApi  # noqa: E402

api = YouTubeTranscriptApi()


def mmss(s):
    s = int(s)
    return f"{s // 3600}:{s % 3600 // 60:02d}:{s % 60:02d}" if s >= 3600 else f"{s // 60:02d}:{s % 60:02d}"


def meta(vid):
    r = subprocess.run(["yt-dlp", *JS, "-J", "--skip-download", "--no-warnings", f"https://www.youtube.com/watch?v={vid}"],
                       capture_output=True, text=True, stdin=subprocess.DEVNULL, timeout=120)
    return json.loads(r.stdout) if r.returncode == 0 and r.stdout.strip() else {}


def via_api(vid):
    tl = api.list(vid)
    for busca in (tl.find_manually_created_transcript, tl.find_generated_transcript):
        try:
            t = busca(["en", "pt", "pt-BR", "en-US", "en-GB"])
            f = t.fetch()
            return [(s.start, s.text) for s in f.snippets], f"{'automática' if t.is_generated else 'manual'}:{t.language_code}"
        except Exception:
            continue
    raise RuntimeError("sem faixa en/pt")


def via_ytdlp(vid):
    d = f"{BASE}/_vtt"
    shutil.rmtree(d, ignore_errors=True)
    os.makedirs(d)
    subprocess.run(["yt-dlp", *JS, "--skip-download", "--write-subs", "--write-auto-subs", "--sub-langs", "en,pt,en-orig",
                    "--sub-format", "vtt", "--no-warnings", "-o", f"{d}/%(id)s.%(ext)s", f"https://www.youtube.com/watch?v={vid}"],
                   capture_output=True, text=True, stdin=subprocess.DEVNULL, timeout=120)
    vtts = sorted(os.listdir(d))
    if not vtts:
        raise RuntimeError("yt-dlp sem .vtt")
    trechos, ultimo = [], ""
    for bloco in open(f"{d}/{vtts[0]}", encoding="utf-8").read().split("\n\n"):
        m = re.search(r"(\d+):(\d\d):(\d\d)\.\d+ -->", bloco)
        if not m:
            continue
        txt = re.sub(r"<[^>]+>", "", " ".join(l for l in bloco.splitlines() if "-->" not in l)).strip()
        if txt and txt != ultimo:  # a legenda automática repete a linha anterior
            trechos.append((int(m[1]) * 3600 + int(m[2]) * 60 + int(m[3]), txt))
            ultimo = txt
    return trechos, f"yt-dlp:{vtts[0].split('.')[-2]}"


def paragrafos(trechos, janela=30):
    linhas, ini, buf = [], None, []
    for t, txt in trechos:
        if ini is None:
            ini = t
        buf.append(txt.replace("\n", " "))
        if t - ini >= janela:
            linhas.append(f"[{mmss(ini)}] {' '.join(buf)}")
            ini, buf = None, []
    if buf:
        linhas.append(f"[{mmss(ini)}] {' '.join(buf)}")
    return linhas


def status(vid, campos):
    """_status.tsv: uma linha por ID (ideia da sessão 7B): id, data, duração, canal, legenda, palavras, título."""
    linhas = {}
    arq = f"{OUT}/_status.tsv"
    if os.path.exists(arq):
        for l in open(arq, encoding="utf-8"):
            linhas[l.split("\t")[0]] = l.rstrip("\n")
    linhas[vid] = "\t".join([vid, *[str(c) for c in campos]])
    open(arq, "w", encoding="utf-8").write("\n".join(linhas[k] for k in sorted(linhas)) + "\n")


ok = falhou = bloqueios = 0
for i, vid in enumerate(IDS, 1):
    dest = f"{OUT}/{vid}.txt"
    if os.path.exists(dest):
        cab = dict(l.split(": ", 1) for l in open(dest, encoding="utf-8").read().split("\n\n")[0].splitlines() if ": " in l)
        status(vid, [cab.get("PUBLICADO"), cab.get("DURAÇÃO"), cab.get("CANAL"), cab.get("LEGENDA"), "", cab.get("TÍTULO")])
        print(f"{i:02d} {vid} JÁ PRONTO", flush=True)
        ok += 1
        continue
    try:
        m = meta(vid)
    except Exception as e:
        m = {}
        print(f"{i:02d} {vid} metadados falharam: {type(e).__name__}", flush=True)
    trechos, origem, erros = [], "sem legenda", []
    for rota in (via_api, via_ytdlp):
        try:
            trechos, origem = rota(vid)
            break
        except Exception as e:
            erros.append(f"{rota.__name__}: {type(e).__name__}: {str(e)[:160]}")
    if not trechos:
        origem = "sem legenda (" + " | ".join(erros) + ")"
    corpo = paragrafos(trechos)
    palavras = sum(len(t.split()) for _, t in trechos)
    cab = [
        f"ID: {vid}",
        f"TÍTULO: {m.get('title', '?')}",
        f"CANAL: {m.get('channel') or m.get('uploader', '?')}",
        f"PUBLICADO: {m.get('upload_date', '?')}",
        f"DURAÇÃO: {m.get('duration_string', '?')}",
        f"URL: https://www.youtube.com/watch?v={vid}",
        f"LEGENDA: {origem} · {palavras} palavras",
        "", "== DESCRIÇÃO ==", (m.get("description") or "").strip(), "", "== CAPÍTULOS ==",
        *[f"[{mmss(c['start_time'])}] {c['title']}" for c in (m.get("chapters") or [])],
        "", "== TRANSCRIÇÃO ==", *corpo,
    ]
    # Só vira "<id>.txt" (pronto) o que TEM legenda. Sem legenda vai para "<id>.sem_legenda.txt" (descrição e erro
    # guardados para o plano B) e é tentado de novo na próxima rodada. Em 2026-10-24 a 1.ª versão gravava a falha como
    # pronta: 12 vídeos bloqueados nunca seriam refeitos.
    alvo = dest if trechos else f"{OUT}/{vid}.sem_legenda.txt"
    with open(alvo + ".tmp", "w", encoding="utf-8") as f:
        f.write("\n".join(cab) + "\n")
    os.replace(alvo + ".tmp", alvo)  # arquivo pela metade nunca vira "pronto"
    status(vid, [m.get("upload_date"), m.get("duration_string"), m.get("channel") or m.get("uploader"), origem, palavras, m.get("title")])
    print(f"{i:02d} {vid} {origem} · {palavras} palavras · {m.get('duration_string', '?')}", flush=True)
    if trechos:
        ok += 1
        bloqueios = 0
    else:
        falhou += 1
        # Bloqueio de IP: o YouTube passou a negar tudo desta VM (medido: do 19.º vídeo em diante, em 2026-10-24).
        # Insistir só piora. Dois bloqueios seguidos = parar e trocar de VM (vm.sh para + abre com outro nome).
        if any(s in " ".join(erros) for s in ("IpBlocked", "RequestBlocked", "429", "Too Many Requests", "Sign in to confirm")):
            bloqueios += 1
            if bloqueios >= 2:
                print("BLOQUEADO: o YouTube bloqueou o IP desta VM. Rode `vm.sh para <s>` e `vm.sh abre <outro-nome>` e repita "
                      "`legendas` só com os IDs que faltam (os prontos ficam no disco local depois do `traz`).", flush=True)
                break
    time.sleep(random.uniform(4, 8))
print(f"FIM ok={ok} falhou={falhou}", flush=True)
