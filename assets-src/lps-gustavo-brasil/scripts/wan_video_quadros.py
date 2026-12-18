#!/usr/bin/env python3
"""[P4 logos animadas: cópia de agentes/colab/receitas/wan_video.py + quadros PNG sem perda em <nome>-quadros.zip + seed/cfg no resultado]
Receita: imagem parada (fundo preto) -> loop de vídeo curto (MP4) com Wan 2.2 TI2V-5B, retomável por peça.

Roda sob o runner (job `agentes/colab/jobs/exemplos/wan-video.job.json`, GPU T4 high-mem). O setup.pip do job instala
ftfy, sentencepiece e imageio-ffmpeg ANTES do processo deste script, então o erro do ftfy (diffusers só o enxerga se
existir antes do import) não acontece aqui.

Entrada: --pecas <arquivo.json> com uma lista de peças:
  {"nome": "fundicao-bf16", "imagem": "/content/in/wan/fundicao.jpg", "prompt": "<PromptLens em linha única>",
   "lado": 480, "frames": 49, "passos": 25, "ultimo": true, "seed": 7, "dtype": "bf16"}
  sem "imagem": gera só do texto (WanPipeline), para nuvens e texturas; "largura" opcional (padrão = lado).
  lado: múltiplo de 32 (704 é o nativo do 5B); frames: 4k+1 (49 = 2 s a 24 fps); ultimo: usa a mesma imagem como
  último quadro (tenta fechar o loop); dtype do transformer: bf16 (padrão) ou fp16 (a T4 não tem bf16 nativo); o
  codificador de texto fica sempre em bf16, fora do pipeline (classe Texto). "negativo" opcional substitui o prompt negativo padrão.
Saída: A2A_OUTPUT_DIR/<nome>.mp4 e resultado.json (tempo de carga e geração, VRAM de pico por peça).
Peso: o modelo fica no cache do Hugging Face da VM (~32 GB); o vídeo volta por `trazer --saida` e vai ao Drive.
Aceite: cada peça tem um MP4 com `frames` quadros e uma linha em resultado.json.
--seco: só mostra o plano (não baixa o modelo).
"""
import argparse
import gc
import io
import json
import os
import sys
import time
import zipfile
from pathlib import Path

from a2a_colab import Checkpoint, pasta_de_saida, progresso

os.environ.setdefault("PYTORCH_CUDA_ALLOC_CONF", "expandable_segments:True")  # antes do import do torch

MODELO = "Wan-AI/Wan2.2-TI2V-5B-Diffusers"
NEGATIVO = (
    "camera motion, zoom, rotation, morphing, deformation, new objects, text, watermark, logo, "
    "blurry, overexposed, static, worst quality, jpeg artifacts, colored noise in the background"
)


class Texto:
    """Codificador de texto (UMT5-XXL, 11 GiB em bf16) fora do pipeline: sobe à GPU só para codificar e volta à CPU.

    Na T4 (15 GiB) o offload do diffusers deixava o VAE na GPU junto do codificador e estourava a memória; em fp16 o
    UMT5 ainda mantém as camadas `wo` em fp32. Por isso ele fica sempre em bf16 e separado (reproduz
    `_get_t5_prompt_embeds` do diffusers: 512 tokens, corta no comprimento real e completa com zeros).
    """

    def __init__(self):
        import torch
        from transformers import AutoTokenizer, UMT5EncoderModel

        self.torch = torch
        self.tok = AutoTokenizer.from_pretrained(MODELO, subfolder="tokenizer")
        self.te = UMT5EncoderModel.from_pretrained(MODELO, subfolder="text_encoder", dtype=torch.bfloat16)

    def codificar(self, *textos, n=512):
        torch = self.torch
        self.te.to("cuda")
        saida = []
        for t in textos:
            x = self.tok([t], padding="max_length", max_length=n, truncation=True, add_special_tokens=True,
                         return_attention_mask=True, return_tensors="pt")
            k = int(x.attention_mask.sum())
            with torch.no_grad():
                h = self.te(x.input_ids.cuda(), x.attention_mask.cuda()).last_hidden_state[:, :k]
            saida.append(torch.cat([h, h.new_zeros(1, n - k, h.shape[-1])], 1))
        self.te.to("cpu")
        torch.cuda.empty_cache()
        return saida


def carregar(dtype_nome, modo, cache):
    chave = (dtype_nome, modo)
    if chave in cache:
        return cache[chave]
    cache.clear()  # um pipeline por vez: dois não cabem nos 50 GiB de RAM (a VM morre com sinal 9)
    gc.collect()
    import torch
    from diffusers import AutoencoderKLWan, WanImageToVideoPipeline, WanPipeline

    torch.cuda.empty_cache()

    dtype = torch.float16 if dtype_nome == "fp16" else torch.bfloat16
    t0 = time.time()
    vae = AutoencoderKLWan.from_pretrained(MODELO, subfolder="vae", dtype=torch.float32)
    classe = WanImageToVideoPipeline if modo == "i2v" else WanPipeline
    # `dtype` (não `torch_dtype`): o diffusers mantém rope, time_embedder e normas em fp32 por conta própria
    pipe = classe.from_pretrained(MODELO, vae=vae, text_encoder=None, dtype=dtype)
    pipe.enable_model_cpu_offload()
    cache[chave] = (pipe, round(time.time() - t0, 1))
    return cache[chave]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pecas", default="/content/in/wan/pecas.json")
    ap.add_argument("--seco", action="store_true")
    a = ap.parse_args()

    pecas = json.loads(Path(a.pecas).read_text(encoding="utf-8"))
    if a.seco:
        print("PLANO:", [p["nome"] for p in pecas])
        return 0
    import torch
    from diffusers.utils import export_to_video
    from PIL import Image

    saida = Path(pasta_de_saida())
    resultado = saida / "resultado.json"
    linhas = json.loads(resultado.read_text(encoding="utf-8")) if resultado.exists() else []
    cp = Checkpoint()
    cache = {}
    texto = Texto()
    for i, p in enumerate(pecas, 1):
        nome = p["nome"]
        if cp.is_done(nome):
            continue
        progresso(percent=100 * (i - 1) // len(pecas), etapa=f"gerando {nome}", proximo=[nome])
        modo = "i2v" if p.get("imagem") else "t2v"  # sem imagem: só texto (ex.: nuvens, texturas)
        pipe = None  # solta a referência ao pipeline anterior antes de carregar outro
        pipe, t_carga = carregar(p.get("dtype", "bf16"), modo, cache)
        lado, frames = int(p.get("lado", 480)), int(p.get("frames", 49))
        largura = int(p.get("largura", lado))
        img = Image.open(p["imagem"]).convert("RGB").resize((largura, lado), Image.LANCZOS) if modo == "i2v" else None
        pe, npe = [e.to(pipe.transformer.dtype) for e in texto.codificar(p["prompt"], p.get("negativo", NEGATIVO))]
        kw = dict(
            prompt_embeds=pe, negative_prompt_embeds=npe, height=lado, width=largura,
            num_frames=frames, num_inference_steps=int(p.get("passos", 25)), guidance_scale=float(p.get("cfg", 5.0)),
            generator=torch.Generator("cuda").manual_seed(int(p.get("seed", 7))),
        )
        if img is not None:
            kw["image"] = img
        if img is not None and p.get("ultimo", True):
            kw["last_image"] = img
        torch.cuda.reset_peak_memory_stats()
        t1 = time.time()
        quadros = pipe(**kw).frames[0]
        t_gera = round(time.time() - t1, 1)
        export_to_video(quadros, str(saida / f"{nome}.mp4"), fps=24)
        # P4 (logos animadas): quadros SEM PERDA para medir fidelidade (o MP4 da receita é lossy). Mesmo conteúdo, só guardado em PNG.
        import numpy as np
        with zipfile.ZipFile(saida / f"{nome}-quadros.zip", "w", zipfile.ZIP_STORED) as z:
            for k, q in enumerate(quadros):
                arr = (np.asarray(q) * 255).round().astype("uint8") if getattr(q, "dtype", None) is not None and q.dtype != "uint8" else np.asarray(q)
                b = io.BytesIO(); Image.fromarray(arr).save(b, format="PNG"); z.writestr(f"{k:03d}.png", b.getvalue())
        linha = {
            "nome": nome, "modelo": MODELO, "modo": modo, "largura": largura, "dtype": p.get("dtype", "bf16"), "lado": lado, "frames": frames,
            "passos": kw["num_inference_steps"], "ultimo_quadro": "last_image" in kw, "carga_s": t_carga,
            "geracao_s": t_gera, "vram_pico_gib": round(torch.cuda.max_memory_allocated() / 2**30, 2),
            "seed": int(p.get("seed", 7)), "cfg": float(p.get("cfg", 5.0)), "negativo_proprio": "negativo" in p,
        }
        linhas = [x for x in linhas if x["nome"] != nome] + [linha]
        resultado.write_text(json.dumps(linhas, ensure_ascii=False, indent=1), encoding="utf-8")
        print("RESULTADO " + json.dumps(linha), flush=True)
        cp.mark(nome, **{nome: linha})
        progresso(percent=100 * i // len(pecas), etapa=f"pronto {nome}", feito=[nome])
    print(f"WAN_OK pecas={len(pecas)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
