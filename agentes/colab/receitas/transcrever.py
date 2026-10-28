#!/usr/bin/env python3
"""Receita: transcreve áudios/vídeos com faster-whisper (use GPU T4 ou melhor), com retomada por arquivo.

Entrada: pasta com audio/video. Saída: A2A_OUTPUT_DIR/<nome>.txt e <nome>.srt (texto leve; pode ir ao Git se o job pedir).
--seco: só lista o plano (não baixa modelo). NÃO TESTADO fora de uma VM real (marcado no MD de execução).
Aceite: cada arquivo de entrada tem .txt não vazio; o log lista os arquivos concluídos.
"""
import argparse
import sys
from pathlib import Path

from a2a_colab import Checkpoint, pasta_de_saida, progresso

EXT = {".wav", ".mp3", ".m4a", ".flac", ".ogg", ".mp4", ".mov", ".mkv", ".webm"}


def tempo_srt(s):
    h, r = divmod(int(s), 3600)
    m, sec = divmod(r, 60)
    return f"{h:02}:{m:02}:{sec:02},{int((s % 1) * 1000):03}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--entrada", default="/content/in/audio")
    ap.add_argument("--modelo", default="large-v3")
    ap.add_argument("--idioma", default="pt")
    ap.add_argument("--seco", action="store_true")
    a = ap.parse_args()

    arquivos = sorted(p for p in Path(a.entrada).rglob("*") if p.suffix.lower() in EXT)
    if a.seco:
        print("PLANO:", [p.name for p in arquivos])
        return 0
    from faster_whisper import WhisperModel  # instalado pelo setup.pip do job
    modelo = WhisperModel(a.modelo, device="auto", compute_type="auto")
    saida = Path(pasta_de_saida())
    cp = Checkpoint()
    for i, arq in enumerate(arquivos, 1):
        if cp.is_done(arq.name):
            continue
        segmentos, _info = modelo.transcribe(str(arq), language=a.idioma, vad_filter=True)
        texto, srt = [], []
        for n, s in enumerate(segmentos, 1):
            texto.append(s.text.strip())
            srt.append(f"{n}\n{tempo_srt(s.start)} --> {tempo_srt(s.end)}\n{s.text.strip()}\n")
        (saida / f"{arq.stem}.txt").write_text("\n".join(texto), encoding="utf-8")
        (saida / f"{arq.stem}.srt").write_text("\n".join(srt), encoding="utf-8")
        cp.mark(arq.name)
        progresso(percent=100 * i // len(arquivos), etapa=f"transcrito {arq.name}", feito=[arq.name])
    print(f"TRANSCRICAO_OK arquivos={len(arquivos)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
