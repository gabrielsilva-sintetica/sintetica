#!/usr/bin/env python3
"""Receita: imagem parada (fundo preto) -> loop de vídeo curto (MP4) com Wan 2.2 TI2V-5B, retomável por peça.

Roda sob o runner (job `agentes/colab/jobs/exemplos/wan-video.job.json`, GPU T4 high-mem). O setup.pip do job instala
ftfy, sentencepiece e imageio-ffmpeg ANTES do processo deste script, então o erro do ftfy (diffusers só o enxerga se
existir antes do import) não acontece aqui.

Entrada: --pecas <arquivo.json> com uma lista de peças:
  {"nome": "fundicao-bf16", "imagem": "/content/in/wan/fundicao.jpg", "prompt": "<PromptLens em linha única>",
   "lado": 480, "frames": 49, "passos": 25, "ultimo": true, "seed": 7, "dtype": "bf16"}
  lado: múltiplo de 32 (704 é o nativo do 5B); frames: 4k+1 (49 = 2 s a 24 fps); ultimo: usa a mesma imagem como
  último quadro (tenta fechar o loop); dtype: bf16 (padrão) ou fp16 (a T4 não tem bf16 nativo).
Saída: A2A_OUTPUT_DIR/<nome>.mp4 e resultado.json (tempo de carga e geração, VRAM de pico por peça).
Peso: o modelo fica no cache do Hugging Face da VM (~32 GB); o vídeo volta por `trazer --saida` e vai ao Drive.
Aceite: cada peça tem um MP4 com `frames` quadros e uma linha em resultado.json.
--seco: só mostra o plano (não baixa o modelo).
"""
import argparse
import json
import os
import sys
import time
from pathlib import Path

from a2a_colab import Checkpoint, pasta_de_saida, progresso

os.environ.setdefault("PYTORCH_CUDA_ALLOC_CONF", "expandable_segments:True")  # antes do import do torch

MODELO = "Wan-AI/Wan2.2-TI2V-5B-Diffusers"
NEGATIVO = (
    "camera motion, zoom, rotation, morphing, deformation, new objects, text, watermark, logo, "
    "blurry, overexposed, static, worst quality, jpeg artifacts, colored noise in the background"
)


def carregar(dtype_nome, cache):
    if dtype_nome in cache:
        return cache[dtype_nome]
    cache.clear()  # um pipeline por vez: libera RAM/VRAM do anterior
    import torch
    from diffusers import AutoencoderKLWan, WanImageToVideoPipeline

    dtype = torch.float16 if dtype_nome == "fp16" else torch.bfloat16
    t0 = time.time()
    vae = AutoencoderKLWan.from_pretrained(MODELO, subfolder="vae", torch_dtype=torch.float32)
    pipe = WanImageToVideoPipeline.from_pretrained(MODELO, vae=vae, torch_dtype=dtype)
    pipe.enable_model_cpu_offload()
    cache[dtype_nome] = (pipe, round(time.time() - t0, 1))
    return cache[dtype_nome]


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
    for i, p in enumerate(pecas, 1):
        nome = p["nome"]
        if cp.is_done(nome):
            continue
        progresso(percent=100 * (i - 1) // len(pecas), etapa=f"gerando {nome}", proximo=[nome])
        pipe, t_carga = carregar(p.get("dtype", "bf16"), cache)
        lado, frames = int(p.get("lado", 480)), int(p.get("frames", 49))
        img = Image.open(p["imagem"]).convert("RGB").resize((lado, lado), Image.LANCZOS)
        # T4 (15 GiB): o offload só tira o codificador de texto (11 GiB) da GPU quando o transformer entra, mas o VAE
        # codifica a imagem antes disso e estoura a memória. Codificar o prompt antes e liberar os modelos resolve.
        pe, npe = pipe.encode_prompt(prompt=p["prompt"], negative_prompt=p.get("negativo", NEGATIVO),
                                     do_classifier_free_guidance=True, max_sequence_length=512, device="cuda")
        pipe.maybe_free_model_hooks()
        torch.cuda.empty_cache()
        kw = dict(
            image=img, prompt_embeds=pe, negative_prompt_embeds=npe, height=lado, width=lado,
            num_frames=frames, num_inference_steps=int(p.get("passos", 25)), guidance_scale=float(p.get("cfg", 5.0)),
            generator=torch.Generator("cuda").manual_seed(int(p.get("seed", 7))),
        )
        if p.get("ultimo", True):
            kw["last_image"] = img
        torch.cuda.reset_peak_memory_stats()
        t1 = time.time()
        quadros = pipe(**kw).frames[0]
        t_gera = round(time.time() - t1, 1)
        export_to_video(quadros, str(saida / f"{nome}.mp4"), fps=24)
        linha = {
            "nome": nome, "modelo": MODELO, "dtype": p.get("dtype", "bf16"), "lado": lado, "frames": frames,
            "passos": kw["num_inference_steps"], "ultimo_quadro": "last_image" in kw, "carga_s": t_carga,
            "geracao_s": t_gera, "vram_pico_gib": round(torch.cuda.max_memory_allocated() / 2**30, 2),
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
