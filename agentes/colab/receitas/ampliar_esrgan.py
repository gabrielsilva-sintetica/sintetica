#!/usr/bin/env python3
"""Receita: amplia as peças da galáxia com Real-ESRGAN x4plus na GPU (T4), retomável por imagem.

Mesma conta do ~/upscale/up.py da VPS (ladrilhos de 256 com sobra de 16, x4, reduz com Lanczos ao lado pedido), só que
na GPU e em lote. Pesos baixados uma vez por VM (RealESRGAN_x4plus.pth, ~64 MB, release oficial do xinntao).
Entrada: --entrada <pasta> com .png/.jpg/.webp (o job envia por `inputs`; quem opera baixa do Drive antes, ver
`ampliar_pelo_drive.sh`). Saída: A2A_OUTPUT_DIR/<mesmo nome>.png no lado final e resultado.json (segundos por peça).
--lado (padrão 4096), --ladrilho (256), --sobra (16), --seco só mostra o plano.
Aceite: cada imagem de entrada tem um PNG de saída com o lado pedido.
"""
import argparse
import json
import sys
import time
import urllib.request
from pathlib import Path

from a2a_colab import Checkpoint, pasta_de_saida, progresso

PESOS_URL = "https://github.com/xinntao/Real-ESRGAN/releases/download/v0.1.0/RealESRGAN_x4plus.pth"
EXT = {".png", ".jpg", ".jpeg", ".webp"}


def carregar_modelo(pasta):
    import torch
    from spandrel import ModelLoader

    pesos = Path(pasta) / "RealESRGAN_x4plus.pth"
    if not pesos.exists():
        pesos.parent.mkdir(parents=True, exist_ok=True)
        urllib.request.urlretrieve(PESOS_URL, pesos)
    m = ModelLoader().load_from_file(str(pesos)).cuda().eval()
    if getattr(m, "supports_half", False):
        m = m.half()  # fp16 na T4: o dobro de rápido, mesma imagem
    return m, torch


def ampliar(m, torch, caminho, lado, T, P):
    import numpy as np
    from PIL import Image

    im = np.asarray(Image.open(caminho).convert("RGB"), dtype=np.float32) / 255
    h, w, _ = im.shape
    out = np.zeros((h * 4, w * 4, 3), np.float32)
    for y in range(0, h, T):
        for x in range(0, w, T):
            y0, x0 = max(0, y - P), max(0, x - P)
            y1, x1 = min(h, y + T + P), min(w, x + T + P)
            t = torch.from_numpy(im[y0:y1, x0:x1].transpose(2, 0, 1)).unsqueeze(0).cuda()
            t = t.half() if m.dtype == torch.float16 else t
            with torch.no_grad():
                r = m(t)[0].float().cpu().numpy().transpose(1, 2, 0)
            oy, ox = (y - y0) * 4, (x - x0) * 4
            th, tw = min(T, h - y) * 4, min(T, w - x) * 4
            out[y * 4:y * 4 + th, x * 4:x * 4 + tw] = r[oy:oy + th, ox:ox + tw]
    img = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8))
    return img.resize((lado, lado), Image.LANCZOS) if lado else img


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--entrada", default="/content/in/ampliar")
    ap.add_argument("--lado", type=int, default=4096, help="lado final em px; 0 mantém o x4")
    ap.add_argument("--ladrilho", type=int, default=256)
    ap.add_argument("--sobra", type=int, default=16)
    ap.add_argument("--pesos", default="/content/modelos")
    ap.add_argument("--seco", action="store_true")
    a = ap.parse_args()

    arquivos = sorted(p for p in Path(a.entrada).iterdir() if p.suffix.lower() in EXT)
    if a.seco:
        print("PLANO:", [p.name for p in arquivos])
        return 0
    saida = Path(pasta_de_saida())
    resultado = saida / "resultado.json"
    linhas = json.loads(resultado.read_text(encoding="utf-8")) if resultado.exists() else []
    cp = Checkpoint()
    t0 = time.time()
    m, torch = carregar_modelo(a.pesos)
    carga = round(time.time() - t0, 1)
    for i, arq in enumerate(arquivos, 1):
        if cp.is_done(arq.name):
            continue
        progresso(percent=100 * (i - 1) // len(arquivos), etapa=f"ampliando {arq.name}")
        t1 = time.time()
        ampliar(m, torch, arq, a.lado, a.ladrilho, a.sobra).save(saida / f"{arq.stem}.png", optimize=False)
        linha = {"nome": arq.name, "lado": a.lado, "segundos": round(time.time() - t1, 1), "carga_s": carga}
        linhas = [x for x in linhas if x["nome"] != arq.name] + [linha]
        resultado.write_text(json.dumps(linhas, ensure_ascii=False, indent=1), encoding="utf-8")
        print("RESULTADO " + json.dumps(linha), flush=True)
        cp.mark(arq.name)
        progresso(percent=100 * i // len(arquivos), etapa=f"pronto {arq.name}", feito=[arq.name])
    print(f"AMPLIAR_OK imagens={len(arquivos)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
