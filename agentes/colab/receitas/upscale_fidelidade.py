#!/usr/bin/env python3
"""Receita: upscaler de FIDELIDADE para foto real (carro, pessoa) -> PNG em 4K, retomável por (foto, modelo).

Roda sob o runner (job `agentes/colab/jobs/exemplos/upscale-fidelidade.job.json`, GPU T4). Nasceu na frente
`lps-gustavo-brasil` (05/11/2026), depois que o upscaling generativo do Gemini no navegador foi REPROVADO para foto
real (ele regenera a imagem: corta o quadro, redesenha emblema e letra de logotipo). Aqui o modelo é uma CNN de
super-resolução que NÃO recebe prompt, NÃO corta e NÃO muda a proporção; a saída tem a mesma grade da entrada x escala.

Candidatos (cada um vira um PNG por foto, para medir e escolher; nenhum é "aprovado" por ser aplicado):
  controle-lanczos   ampliação clássica (sem modelo): é o piso de fidelidade e de nitidez, serve de régua
  realesrnet-x4      Real-ESRNet x4plus (treinado só com perda de pixel, sem GAN: mais liso e mais fiel)
  realesrgan-x4      Real-ESRGAN x4plus (GAN: mais textura, mais risco de inventar detalhe)
  realesrgan-x2      Real-ESRGAN x2plus (escala 2: 1920 px -> 3840 px sem reamostrar depois)
Pesos: releases oficiais do repositório xinntao/Real-ESRGAN (licença BSD-3-Clause), baixados para a VM, conferidos
por tamanho e com sha256 gravado no resultado. Carregados com `spandrel` (que usa um unpickler restrito).

Entrada: --entrada <png|jpg> [<png|jpg> ...] (prefira PNG sem perda); --largura 3840 (largura final; a altura sai da
proporção); --modelos a,b,c (padrão: todos); --tile 512 (lado do bloco; cai pela metade se faltar memória).
Saída: A2A_OUTPUT_DIR/<foto>__<modelo>__<largura>.png e resultado.json (por item: sha256 da entrada, dos pesos e da
saída, dimensões, tempo, VRAM de pico, versões, PSNR de consistência).
PSNR de consistência: a saída reduzida (Lanczos) à grade da entrada comparada com a entrada, no brilho. É checagem
rápida; a medida que vale (SSIM por região: rosto, carro, placa, logotipo) é feita fora da VM, com a foto original.
Aceite: cada (foto, modelo) tem um PNG com a largura pedida e uma linha em resultado.json.
--seco: só mostra o plano (não baixa pesos).
"""
import argparse
import gc
import hashlib
import json
import os
import sys
import time
import urllib.request
from pathlib import Path

from a2a_colab import Checkpoint, pasta_de_saida, progresso

BASE = "https://github.com/xinntao/Real-ESRGAN/releases/download"
CANDIDATOS = {
    "controle-lanczos": {"escala": None},
    "realesrnet-x4": {"escala": 4, "arquivo": "RealESRNet_x4plus.pth", "url": f"{BASE}/v0.1.1/RealESRNet_x4plus.pth", "bytes": 67040989},
    "realesrgan-x4": {"escala": 4, "arquivo": "RealESRGAN_x4plus.pth", "url": f"{BASE}/v0.1.0/RealESRGAN_x4plus.pth", "bytes": 67040989},
    "realesrgan-x2": {"escala": 2, "arquivo": "RealESRGAN_x2plus.pth", "url": f"{BASE}/v0.2.1/RealESRGAN_x2plus.pth", "bytes": 67061725},
}
PASTA_PESOS = Path("/content/pesos")


def sha256_de(caminho):
    h = hashlib.sha256()
    with open(caminho, "rb") as f:
        for bloco in iter(lambda: f.read(1 << 20), b""):
            h.update(bloco)
    return h.hexdigest()


def baixar_pesos(c):
    PASTA_PESOS.mkdir(parents=True, exist_ok=True)
    destino = PASTA_PESOS / c["arquivo"]
    if not destino.exists():
        urllib.request.urlretrieve(c["url"], destino)
    tamanho = destino.stat().st_size
    if tamanho != c["bytes"]:
        raise RuntimeError(f"pesos {c['arquivo']}: {tamanho} bytes, esperado {c['bytes']}")
    return destino, sha256_de(destino)


def ampliar_em_blocos(modelo, tensor, escala, tile, pad=32):
    """tensor 1x3xHxW em [0,1] (CPU) -> tensor 1x3x(H*escala)x(W*escala) em [0,1] (CPU). Blocos com margem, sem costura."""
    import torch
    import torch.nn.functional as F

    _, c, h, w = tensor.shape
    saida = torch.zeros(1, c, h * escala, w * escala, dtype=torch.float32)
    for y0 in range(0, h, tile):
        for x0 in range(0, w, tile):
            y1, x1 = min(y0 + tile, h), min(x0 + tile, w)
            ya, yb, xa, xb = max(y0 - pad, 0), min(y1 + pad, h), max(x0 - pad, 0), min(x1 + pad, w)
            bloco = tensor[:, :, ya:yb, xa:xb].cuda()
            bh, bw = bloco.shape[2], bloco.shape[3]
            ph, pw = (-bh) % 8, (-bw) % 8  # a rede pede lados múltiplos de 8 (escala 2 usa pixel_unshuffle)
            if ph or pw:
                bloco = F.pad(bloco, (0, pw, 0, ph), mode="reflect")
            with torch.no_grad():
                r = modelo(bloco)
            r = r[:, :, : bh * escala, : bw * escala].clamp(0, 1).cpu()
            oy0, ox0 = (y0 - ya) * escala, (x0 - xa) * escala
            saida[:, :, y0 * escala : y1 * escala, x0 * escala : x1 * escala] = r[:, :, oy0 : oy0 + (y1 - y0) * escala, ox0 : ox0 + (x1 - x0) * escala]
            del bloco, r
    return saida


def psnr_luma(a_img, b_img):
    import numpy as np

    a = np.asarray(a_img.convert("L"), dtype=np.float64)
    b = np.asarray(b_img.convert("L"), dtype=np.float64)
    mse = float(((a - b) ** 2).mean())
    return 99.0 if mse == 0 else round(10 * np.log10(255 * 255 / mse), 2)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--entrada", nargs="+", required=True)
    ap.add_argument("--largura", type=int, default=3840)
    ap.add_argument("--modelos", default=",".join(CANDIDATOS))
    ap.add_argument("--tile", type=int, default=512)
    ap.add_argument("--seco", action="store_true")
    a = ap.parse_args()

    modelos = [m.strip() for m in a.modelos.split(",") if m.strip()]
    for m in modelos:
        if m not in CANDIDATOS:
            raise SystemExit(f"modelo desconhecido: {m} (válidos: {', '.join(CANDIDATOS)})")
    plano = [(Path(f).stem, m) for f in a.entrada for m in modelos]
    if a.seco:
        print("PLANO:", [f"{f}:{m}" for f, m in plano])
        return 0

    import numpy as np
    import spandrel
    import torch
    from PIL import Image

    saida = Path(pasta_de_saida())
    resultado = saida / "resultado.json"
    linhas = json.loads(resultado.read_text(encoding="utf-8")) if resultado.exists() else []
    cp = Checkpoint()
    gpu = torch.cuda.get_device_name(0) if torch.cuda.is_available() else None
    if gpu is None:
        raise SystemExit("sem GPU: o job pede runtime.gpu=T4")
    versoes = {"torch": torch.__version__, "spandrel": spandrel.__version__, "gpu": gpu}
    print("AMBIENTE " + json.dumps(versoes), flush=True)

    total, feitos = len(plano), 0
    modelo_carregado = {"nome": None, "obj": None}
    for caminho in a.entrada:
        foto = Path(caminho).stem
        original = Image.open(caminho)
        original.load()
        entrada_sha = sha256_de(caminho)
        entrada_rgb = original.convert("RGB")
        w0, h0 = entrada_rgb.size
        alvo = (a.largura, round(h0 * a.largura / w0))
        for nome in modelos:
            chave = f"{foto}:{nome}"
            feitos += 1
            if cp.is_done(chave):
                continue
            progresso(percent=100 * (feitos - 1) // total, etapa=f"{chave}", proximo=[chave])
            c = CANDIDATOS[nome]
            linha = {"foto": foto, "modelo": nome, "entrada_sha256": entrada_sha, "entrada": [w0, h0],
                     "alvo": list(alvo), **versoes}
            t0 = time.time()
            if c["escala"] is None:
                grande = entrada_rgb.resize(alvo, Image.LANCZOS)
                linha.update(metodo="PIL LANCZOS", bruto=list(alvo))
            else:
                if modelo_carregado["nome"] != nome:
                    modelo_carregado.update(nome=None, obj=None)
                    gc.collect()
                    torch.cuda.empty_cache()
                    pesos, pesos_sha = baixar_pesos(c)
                    descritor = spandrel.ModelLoader().load_from_file(pesos)
                    if descritor.scale != c["escala"]:
                        raise RuntimeError(f"{nome}: escala {descritor.scale}, esperado {c['escala']}")
                    descritor.cuda().eval()
                    modelo_carregado.update(nome=nome, obj=descritor, pesos_sha=pesos_sha, pesos_bytes=c["bytes"])
                    print(f"PESOS {nome} sha256={pesos_sha}", flush=True)
                tensor = torch.from_numpy(np.asarray(entrada_rgb, dtype=np.float32) / 255.0).permute(2, 0, 1).unsqueeze(0)
                tile = a.tile
                torch.cuda.reset_peak_memory_stats()
                while True:
                    try:
                        grande_t = ampliar_em_blocos(modelo_carregado["obj"], tensor, c["escala"], tile)
                        break
                    except torch.cuda.OutOfMemoryError:
                        torch.cuda.empty_cache()
                        tile //= 2
                        if tile < 64:
                            raise
                        print(f"SEM MEMÓRIA: tentando bloco de {tile} px", flush=True)
                bruto = (grande_t[0].permute(1, 2, 0).numpy() * 255.0).round().clip(0, 255).astype(np.uint8)
                grande = Image.fromarray(bruto)
                linha.update(metodo=f"{nome} via spandrel, blocos de {tile} px com margem de 32, fp32",
                             bruto=list(grande.size), tile=tile, pesos_arquivo=c["arquivo"], pesos_url=c["url"],
                             pesos_sha256=modelo_carregado["pesos_sha"], pesos_bytes=c["bytes"],
                             vram_pico_gib=round(torch.cuda.max_memory_allocated() / 2**30, 2))
                if grande.size != alvo:
                    grande = grande.resize(alvo, Image.LANCZOS)
                    linha["reduzido_para_alvo"] = "PIL LANCZOS"
            arquivo = saida / f"{foto}__{nome}__{alvo[0]}.png"
            grande.save(arquivo, format="PNG", compress_level=6)
            reduzida = grande.resize((w0, h0), Image.LANCZOS)
            linha.update(saida=list(grande.size), saida_bytes=arquivo.stat().st_size, saida_sha256=sha256_de(arquivo),
                         psnr_consistencia_luma_db=psnr_luma(entrada_rgb, reduzida), tempo_s=round(time.time() - t0, 1))
            linhas = [x for x in linhas if not (x["foto"] == foto and x["modelo"] == nome)] + [linha]
            resultado.write_text(json.dumps(linhas, ensure_ascii=False, indent=1), encoding="utf-8")
            print("RESULTADO " + json.dumps({k: linha[k] for k in ("foto", "modelo", "saida", "psnr_consistencia_luma_db", "tempo_s")}), flush=True)
            cp.mark(chave, **{chave: {k: linha[k] for k in ("saida_sha256", "psnr_consistencia_luma_db")}})
            progresso(percent=100 * feitos // total, etapa=f"pronto {chave}", feito=[chave])
    print(f"UPSCALE_OK itens={total}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
