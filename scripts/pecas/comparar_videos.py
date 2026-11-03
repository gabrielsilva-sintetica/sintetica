#!/usr/bin/env python3
"""Compara vídeos de peça parada (MP4 do Wan, Hunyuan, Mochi, LTX, Omni...): ffprobe, mosaico de quadros e números.

Kit de origem (Prompt-Lens, `aprendizado_frontend/toolkits`): o mosaico é o de `estudo-de-videos/vm_quadros.py` (N quadros
no MEIO de cada fatia, instante escrito em cada quadro) e a conferência de arquivo é a do `geracao-de-imagens/baixar_gerado.sh`
(ffprobe). Os números extras servem ao formato "still animado" (um gesto, câmera travada, fundo preto, laço fechado).

Uso: python scripts/pecas/comparar_videos.py <saida-dir> <video.mp4> [video.mp4 ...] [--quadros 12] [--cols 6]
Saída em <saida-dir>:
  mosaico-<nome>.jpg      N quadros com o instante em cada um
  comparacao.jpg          uma linha por vídeo (primeiro, meio e último quadro, mesma escala) para ver lado a lado
  comparacao.json         números por vídeo: largura, altura, fps, duração, quadros, tamanho, ssim_primeiro_ultimo,
                          fundo_preto_pct (pixels <= 12 de luminância fora da peça, média), fundo_ruido (desvio do fundo),
                          mov_medio (diferença média entre quadros vizinhos), mov_peca_pct (quanto da peça muda)
Só biblioteca padrão + Pillow + numpy + ffmpeg/ffprobe no PATH (ou em FFMPEG_BIN / FFPROBE_BIN).
"""
import json
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

FFMPEG = os.environ.get("FFMPEG_BIN", "ffmpeg")
FFPROBE = os.environ.get("FFPROBE_BIN", "ffprobe")


def sonda(arq):
    r = subprocess.run([FFPROBE, "-v", "error", "-select_streams", "v:0", "-count_frames", "-show_entries",
                        "stream=width,height,r_frame_rate,nb_read_frames,pix_fmt,codec_name:format=duration,size",
                        "-of", "json", str(arq)], capture_output=True, text=True, stdin=subprocess.DEVNULL)
    j = json.loads(r.stdout)
    s, f = j["streams"][0], j["format"]
    n, d = s["r_frame_rate"].split("/")
    fps = round(int(n) / int(d), 3)
    return dict(largura=int(s["width"]), altura=int(s["height"]), fps=fps, codec=s["codec_name"], pix_fmt=s["pix_fmt"],
                quadros=int(s["nb_read_frames"]), duracao_s=round(float(f["duration"]), 2), mb=round(int(f["size"]) / 2**20, 2))


def todos_os_quadros(arq, lado=256):
    """Todos os quadros em escala reduzida (para medir): uint8 [n, h, w, 3]."""
    info = sonda(arq)
    h = lado
    w = int(round(info["largura"] * lado / info["altura"] / 2) * 2)
    r = subprocess.run([FFMPEG, "-v", "error", "-i", str(arq), "-vf", f"scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                       capture_output=True, stdin=subprocess.DEVNULL)
    a = np.frombuffer(r.stdout, np.uint8)
    n = a.size // (w * h * 3)
    return a[: n * w * h * 3].reshape(n, h, w, 3)


def ssim_simples(a, b):
    """SSIM global (uma janela só) em luminância: serve para comparar vídeos entre si, não como valor absoluto."""
    a = a.astype(np.float64).mean(-1)
    b = b.astype(np.float64).mean(-1)
    c1, c2 = (0.01 * 255) ** 2, (0.03 * 255) ** 2
    ma, mb = a.mean(), b.mean()
    va, vb = a.var(), b.var()
    cov = ((a - ma) * (b - mb)).mean()
    return float(((2 * ma * mb + c1) * (2 * cov + c2)) / ((ma**2 + mb**2 + c1) * (va + vb + c2)))


def medidas(q):
    lum = q.astype(np.float32).mean(-1)
    peca = lum.max(0) > 40  # onde algum quadro tem a peça
    # fundo = o que nunca passa de 40 em nenhum quadro; deve ficar preto e imóvel
    fundo = ~peca
    fundo_vals = lum[:, fundo] if fundo.any() else np.zeros((len(q), 1))
    dif = np.abs(np.diff(lum, axis=0)) if len(q) > 1 else np.zeros_like(lum)
    return dict(
        ssim_primeiro_ultimo=round(ssim_simples(q[0], q[-1]), 4),
        fundo_preto_pct=round(float((fundo_vals <= 12).mean() * 100), 2),
        fundo_ruido=round(float(fundo_vals.std()), 2),
        mov_medio=round(float(dif.mean()), 3),
        mov_peca_pct=round(float((dif[:, peca] > 6).mean() * 100) if peca.any() else 0.0, 2),
        deriva_brilho=round(float(lum[:, peca].mean(1).max() - lum[:, peca].mean(1).min()) if peca.any() else 0.0, 2),
    )


def mmss(t):
    return f"{int(t // 60):02d}:{t % 60:04.1f}"


def quadro_em(arq, t, altura):
    r = subprocess.run([FFMPEG, "-v", "error", "-ss", f"{t:.3f}", "-i", str(arq), "-frames:v", "1", "-vf", f"scale=-2:{altura}",
                        "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True, stdin=subprocess.DEVNULL)
    import io
    return Image.open(io.BytesIO(r.stdout)).convert("RGB")


def mosaico(arq, saida, n, cols, altura=360):
    info = sonda(arq)
    dur = info["duracao_s"]
    qs = [(((i + 0.5) * dur / n), quadro_em(arq, (i + 0.5) * dur / n, altura)) for i in range(n)]  # meio de cada fatia
    w, h = qs[0][1].size
    linhas = (n + cols - 1) // cols
    mos = Image.new("RGB", (cols * w, linhas * h), "black")
    d = ImageDraw.Draw(mos)
    for k, (t, im) in enumerate(qs):
        x, y = k % cols * w, k // cols * h
        mos.paste(im, (x, y))
        d.rectangle([x, y, x + 58, y + 18], fill="black")
        d.text((x + 4, y + 3), mmss(t), fill="yellow")
    mos.save(saida, quality=88)


def faixa(arqs, nomes, saida, altura=300):
    ims = []
    for a in arqs:
        info = sonda(a)
        dur, ultimo = info["duracao_s"], max(info["quadros"] - 1, 0) / info["fps"]  # busca no último quadro real, não na duração
        ims.append([quadro_em(a, t, altura) for t in (0.0, 0.5 * dur, ultimo)])
    largura = max(sum(i.size[0] for i in linha) for linha in ims)
    img = Image.new("RGB", (largura, (altura + 20) * len(ims)), "black")
    d = ImageDraw.Draw(img)
    for r, (linha, nome) in enumerate(zip(ims, nomes)):
        x = 0
        d.text((6, r * (altura + 20) + 4), nome, fill="yellow")
        for im in linha:
            img.paste(im, (x, r * (altura + 20) + 20))
            x += im.size[0]
    img.save(saida, quality=88)


def main():
    args = sys.argv[1:]
    n, cols = 12, 6
    if "--quadros" in args:
        i = args.index("--quadros"); n = int(args[i + 1]); del args[i:i + 2]
    if "--cols" in args:
        i = args.index("--cols"); cols = int(args[i + 1]); del args[i:i + 2]
    if len(args) < 2:
        print(__doc__)
        return 2
    saida = Path(args[0]); saida.mkdir(parents=True, exist_ok=True)
    arqs = [Path(a) for a in args[1:]]
    res = []
    for a in arqs:
        linha = dict(nome=a.stem, **sonda(a), **medidas(todos_os_quadros(a)))
        mosaico(a, saida / f"mosaico-{a.stem}.jpg", n, cols)
        res.append(linha)
        print(json.dumps(linha, ensure_ascii=False))
    faixa(arqs, [a.stem for a in arqs], saida / "comparacao.jpg")
    (saida / "comparacao.json").write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"COMPARACAO_OK {saida} {len(res)} vídeos")
    return 0


if __name__ == "__main__":
    sys.exit(main())
