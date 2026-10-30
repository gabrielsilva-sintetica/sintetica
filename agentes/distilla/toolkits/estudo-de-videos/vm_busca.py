#!/usr/bin/env python3
"""vm_busca.py — roda NA VM do Colab: para cada consulta de <base>/consultas.txt faz uma busca no YouTube (yt-dlp, só
metadados, sem baixar nada), descarta os IDs de <base>/vistos.txt e imprime "id|data|duração|canal|título", já com a data
(a busca rasa não traz data; aqui cada candidato novo leva um -J leve). Linhas da consulta: "<n> <termos>" (n = quantos).
"""
import json, os, shutil, subprocess

BASE = os.environ.get("EV_BASE", "/content/ev")
JS = ["--js-runtimes", "node"] if shutil.which("node") else []
vistos = set(open(f"{BASE}/vistos.txt").read().split()) if os.path.exists(f"{BASE}/vistos.txt") else set()
ja = set()
for linha in open(f"{BASE}/consultas.txt", encoding="utf-8"):
    linha = linha.strip()
    if not linha or linha.startswith("#"):
        continue
    n, termos = (linha.split(" ", 1) + [""])[:2] if linha.split(" ", 1)[0].isdigit() else ("8", linha)
    print(f"## {termos}", flush=True)
    r = subprocess.run(["yt-dlp", *JS, "--flat-playlist", "--no-warnings", "--print", "%(id)s", f"ytsearch{n}:{termos}"],
                       capture_output=True, text=True, stdin=subprocess.DEVNULL, timeout=120)
    for vid in r.stdout.split():
        if vid in vistos or vid in ja:
            continue
        ja.add(vid)
        m = subprocess.run(["yt-dlp", *JS, "-J", "--skip-download", "--no-warnings", f"https://www.youtube.com/watch?v={vid}"],
                           capture_output=True, text=True, stdin=subprocess.DEVNULL, timeout=120)
        try:
            d = json.loads(m.stdout)
            print(f"{vid}|{d.get('upload_date')}|{d.get('duration_string')}|{d.get('channel')}|{d.get('title')}", flush=True)
        except Exception:
            print(f"{vid}|?|?|?|(metadados falharam)", flush=True)
print("BUSCA_FIM", flush=True)
