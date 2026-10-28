#!/usr/bin/env python3
"""Receita: extrai quadros (JPEG) e áudio mono 16 kHz de vídeos, com retomada por vídeo.

Entrada: pasta com vídeos (mp4/mov/mkv/webm). Requer ffmpeg (já vem no Colab; senão use setup.apt = ["ffmpeg"]).
Saída:   A2A_OUTPUT_DIR/<video>/quadros/00001.jpg ... e <video>/audio.wav. Peso nunca vai ao Git.
Aceite: para cada vídeo existe ao menos 1 quadro e o audio.wav; o log lista os vídeos concluídos.
"""
import argparse
import subprocess
import sys
from pathlib import Path

from a2a_colab import Checkpoint, pasta_de_saida, progresso

EXT = {".mp4", ".mov", ".mkv", ".webm", ".m4v"}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--entrada", default="/content/in/videos")
    ap.add_argument("--cada-segundos", type=float, default=2.0, help="um quadro a cada N segundos")
    ap.add_argument("--sem-audio", action="store_true")
    a = ap.parse_args()

    saida = Path(pasta_de_saida())
    videos = sorted(p for p in Path(a.entrada).rglob("*") if p.suffix.lower() in EXT)
    cp = Checkpoint()
    for i, v in enumerate(videos, 1):
        chave = v.name
        if cp.is_done(chave):
            continue
        base = saida / v.stem
        (base / "quadros").mkdir(parents=True, exist_ok=True)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(v), "-vf", f"fps=1/{a.cada_segundos}",
                        "-q:v", "2", str(base / "quadros" / "%05d.jpg")], check=True)
        if not a.sem_audio:
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(v), "-vn", "-ac", "1", "-ar", "16000",
                            str(base / "audio.wav")], check=True)
        cp.mark(chave)
        progresso(percent=100 * i // len(videos), etapa=f"extraído {chave}", feito=[chave])
    print(f"QUADROS_OK videos={len(videos)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
