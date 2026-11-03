#!/usr/bin/env python3
"""Receita: vídeo com modelos abertos (HunyuanVideo 1.5, Mochi 1, LTX 2.5) numa VM T4 do Colab, retomável por peça.

Roda sob o runner (jobs em `agentes/colab/jobs/exemplos/video-<modelo>.job.json`, GPU T4 high-mem). Receita do Wan 2.2,
que é a referência da comparação: `wan_video.py`. Estudo e números: `agentes/colab/receitas/VIDEOS_ABERTOS.md`.

Entrada: --modelo hunyuan15|mochi|ltx25 e --pecas <arquivo.json> com uma lista de peças:
  {"nome": "hy-t2v-480", "prompt": "<PromptLens em linha única>", "largura": 848, "altura": 480, "frames": 49,
   "fps": 24, "passos": 30, "seed": 7, "dtype": "fp16"}
  com "imagem": anima a imagem (i2v; Mochi não tem i2v). "negativo" opcional substitui o negativo padrão.
  Hunyuan i2v escolhe o tamanho pela imagem (alvo 480p); LTX pede largura e altura múltiplas de 64 e frames 8k+1;
  Mochi frames 6k+1; Hunyuan frames 4k+1.
  dtype (Hunyuan e Mochi): só do transformer; fp16 é o rápido na T4 (sem bf16 nativo). Se sair NaN em fp16, a peça
  é refeita em bf16 e as duas linhas ficam no resultado.
Saída: A2A_OUTPUT_DIR/<nome>.mp4 e resultado.json (carga, geração, VRAM de pico pelo torch e pelo nvidia-smi, RAM de
pico, erro quando não coube). Peso: modelos no cache do Hugging Face da VM (LTX em /content/pesos/ltx-2.5).
Aceite: cada peça tem um MP4 ou uma linha com o erro visto.
--seco: só mostra o plano (não baixa nada).
"""
import argparse
import gc
import json
import os
import subprocess
import sys
import threading
import time
import traceback
from pathlib import Path

from a2a_colab import Checkpoint, pasta_de_saida, progresso

os.environ.setdefault("PYTORCH_CUDA_ALLOC_CONF", "expandable_segments:True")  # antes do import do torch

HY_I2V = "hunyuanvideo-community/HunyuanVideo-1.5-Diffusers-480p_i2v_step_distilled"
HY_T2V = "hunyuanvideo-community/HunyuanVideo-1.5-Diffusers-480p_t2v_distilled"
MOCHI = "genmo/mochi-1-preview"
LTX_DIR = "/content/pesos/ltx-2.5"  # arquivos únicos de comfyicu/LTX-2.5 (cópia aberta de Lightricks/LTX-2.5)
LTX_PY = "/content/ltxenv/bin/python"  # venv com ltx-core/ltx-pipelines e transformers < 5.15 (ver VIDEOS_ABERTOS.md)
NEGATIVO = (
    "camera motion, zoom, rotation, morphing, deformation, new objects, text, watermark, logo, "
    "blurry, overexposed, static, worst quality, jpeg artifacts, colored noise in the background"
)


class Medidor:
    """Pico de VRAM (nvidia-smi, vale também para o LTX em subprocesso) e de RAM do sistema, amostrados a cada 1 s."""

    def __init__(self):
        self.vram_mib = 0
        self.ram_gib = 0.0
        self._parar = threading.Event()
        self._t = threading.Thread(target=self._loop, daemon=True)

    def _loop(self):
        while not self._parar.is_set():
            try:
                v = subprocess.run(["nvidia-smi", "--query-gpu=memory.used", "--format=csv,noheader,nounits"],
                                   capture_output=True, text=True, timeout=5).stdout.split()[0]
                self.vram_mib = max(self.vram_mib, int(v))
                with open("/proc/meminfo") as f:
                    m = {l.split(":")[0]: int(l.split()[1]) for l in f}
                self.ram_gib = max(self.ram_gib, (m["MemTotal"] - m["MemAvailable"]) / 2**20)
            except Exception:
                pass
            self._parar.wait(1)

    def __enter__(self):
        self._t.start()
        return self

    def __exit__(self, *a):
        self._parar.set()
        self._t.join(3)


def dtype_de(nome):
    import torch
    return torch.float16 if nome == "fp16" else torch.bfloat16


def offload(pipe, modelo):
    """Offload por blocos com stream: só um bloco do transformer na GPU por vez, a cópia do próximo corre junto.

    low_cpu_mem_usage: fixa (pin) cada bloco só na hora de subir. Sem isso o diffusers fixa tudo de uma vez e a VM
    morre por RAM (Hunyuan i2v: 17 GB normais + 28 GB fixados, sinal 9 em 03/11).
    O VAE fica FORA do offload e na GPU (2,5 GB no Hunyuan, 1,4 GB no Mochi): o decodificador em ladrilhos chama os
    submódulos direto, sem passar pelo gancho que sobe os pesos, e a convolução falhava com o peso na CPU
    ("Expected all tensors to be on the same device", 03/11).
    """
    import torch
    if modelo == "mochi":
        # o T5-XXL (9,5 GiB em bf16) fica na CPU e sobe à GPU só para codificar (ver gerar_diffusers); no offload por
        # blocos do pipeline inteiro ele estourou a T4 já na codificação do prompt (03/11).
        pipe.transformer.enable_group_offload(onload_device=torch.device("cuda"), offload_device=torch.device("cpu"),
                                              offload_type="block_level", num_blocks_per_group=1, use_stream=True,
                                              low_cpu_mem_usage=True)
    else:
        pipe.enable_group_offload(onload_device=torch.device("cuda"), offload_device=torch.device("cpu"),
                                  offload_type="block_level", num_blocks_per_group=1, use_stream=True,
                                  low_cpu_mem_usage=True, exclude_modules="vae")
    pipe.vae.to("cuda")
    if hasattr(pipe.vae, "enable_tiling"):
        pipe.vae.enable_tiling()


def carregar(modelo, modo, dtype_nome, cache):
    chave = (modelo, modo, dtype_nome)
    if chave in cache:
        return cache[chave]
    cache.clear()  # um pipeline por vez: dois não cabem nos 50 GiB de RAM
    gc.collect()
    import torch
    torch.cuda.empty_cache()
    t0 = time.time()
    dt = dtype_de(dtype_nome)
    if modelo == "hunyuan15":
        from diffusers import (ClassifierFreeGuidance, FlowMatchEulerDiscreteScheduler, HunyuanVideo15ImageToVideoPipeline,
                               HunyuanVideo15Pipeline, HunyuanVideo15Transformer3DModel)
        repo = HY_I2V if modo == "i2v" else HY_T2V
        tr = HunyuanVideo15Transformer3DModel.from_pretrained(repo, subfolder="transformer", dtype=dt)
        if modo == "i2v":
            pipe = HunyuanVideo15ImageToVideoPipeline.from_pretrained(HY_I2V, transformer=tr, dtype=torch.bfloat16)
        else:  # do repositório t2v só baixamos transformer, scheduler e guider; o resto é o mesmo do i2v
            pipe = HunyuanVideo15Pipeline.from_pretrained(
                HY_I2V, transformer=tr, dtype=torch.bfloat16,
                scheduler=FlowMatchEulerDiscreteScheduler.from_pretrained(HY_T2V, subfolder="scheduler"),
                guider=ClassifierFreeGuidance.from_pretrained(HY_T2V, subfolder="guider"))
    elif modelo == "mochi":
        from diffusers import MochiPipeline, MochiTransformer3DModel
        tr = MochiTransformer3DModel.from_pretrained(MOCHI, subfolder="transformer", variant="bf16", dtype=dt)
        pipe = MochiPipeline.from_pretrained(MOCHI, transformer=tr, variant="bf16", dtype=torch.bfloat16)
    else:
        raise ValueError(modelo)
    offload(pipe, modelo)
    cache[chave] = (pipe, round(time.time() - t0, 1))
    return cache[chave]


def decodificar(pipe, modelo, latentes, ladrilhos=(256, 128, 96, 64)):
    """Decodifica os latentes com o VAE em ladrilhos cada vez menores até caber.

    A difusão é a parte cara (minutos); um estouro de memória no VAE não pode jogá-la fora. Por isso o pipeline roda com
    output_type="latent" e a decodificação, que no Hunyuan 1.5 não tem ladrilho temporal e chegou a pedir 10 GiB numa
    convolução, é refeita aqui com ladrilho espacial menor. Devolve (quadros np [n,h,w,3], ladrilho usado, tentativas).
    """
    import torch
    vae = pipe.vae
    lat = latentes.to(vae.dtype)
    if modelo == "mochi":
        cfg = vae.config
        if getattr(cfg, "latents_mean", None) is not None and getattr(cfg, "latents_std", None) is not None:
            mean = torch.tensor(cfg.latents_mean).view(1, 12, 1, 1, 1).to(lat.device, lat.dtype)
            std = torch.tensor(cfg.latents_std).view(1, 12, 1, 1, 1).to(lat.device, lat.dtype)
            lat = lat * std / cfg.scaling_factor + mean
        else:
            lat = lat / cfg.scaling_factor
    else:
        lat = lat / vae.config.scaling_factor
    erros = []
    for t in ladrilhos:
        try:
            if modelo == "mochi":
                vae.enable_tiling(tile_sample_min_height=t, tile_sample_min_width=t,
                                  tile_sample_stride_height=int(t * 0.75), tile_sample_stride_width=int(t * 0.75))
            else:
                vae.enable_tiling(tile_sample_min_height=t, tile_sample_min_width=t,
                                  tile_latent_min_height=max(t // 16, 4), tile_latent_min_width=max(t // 16, 4))
            with torch.no_grad():
                video = vae.decode(lat.to("cuda"), return_dict=False)[0]
            return pipe.video_processor.postprocess_video(video, output_type="np")[0], t, erros
        except torch.OutOfMemoryError as e:
            erros.append(f"ladrilho {t}: {str(e)[:90]}")
            gc.collect()
            torch.cuda.empty_cache()
    raise RuntimeError("VAE sem memória em todos os ladrilhos: " + " | ".join(erros))


def gerar_diffusers(modelo, p, cache):
    import numpy as np
    import torch
    from PIL import Image

    modo = "i2v" if p.get("imagem") else "t2v"
    pipe, t_carga = carregar(modelo, modo, p.get("dtype", "fp16"), cache)
    g = torch.Generator("cpu").manual_seed(int(p.get("seed", 7)))
    neg = p.get("negativo", NEGATIVO)
    kw = dict(num_frames=int(p["frames"]), num_inference_steps=int(p["passos"]), generator=g, output_type="latent")
    tokens = None
    if modelo == "mochi":
        tokens = len(pipe.tokenizer(p["prompt"]).input_ids)  # o T5 do Mochi lê no máximo 256: o AVOID fica no fim
        pipe.text_encoder.to("cuda")
        # SEM no_grad os embeddings carregam o grafo de autograd e mantêm vivas na GPU as cópias do T5 (13,5 GiB presos,
        # medido em 03/11); o encode_prompt do diffusers não tem no_grad próprio, só o __call__ tem.
        with torch.no_grad():
            pe, pm, npe, npm = pipe.encode_prompt(p["prompt"], neg, do_classifier_free_guidance=True,
                                                  max_sequence_length=256, device=torch.device("cuda"),
                                                  dtype=pipe.transformer.dtype)
        pe, pm, npe, npm = pe.detach(), pm.detach(), npe.detach(), npm.detach()
        pipe.text_encoder.to("cpu")
        gc.collect()
        torch.cuda.empty_cache()
        kw.update(prompt_embeds=pe, prompt_attention_mask=pm, negative_prompt_embeds=npe,
                  negative_prompt_attention_mask=npm, height=int(p["altura"]), width=int(p["largura"]),
                  guidance_scale=float(p.get("cfg", 4.5)))
    else:
        kw.update(prompt=p["prompt"], negative_prompt=neg)
        if modo == "i2v":
            kw["image"] = Image.open(p["imagem"]).convert("RGB")
        else:
            kw.update(height=int(p["altura"]), width=int(p["largura"]))
    torch.cuda.reset_peak_memory_stats()
    t1 = time.time()
    latentes = pipe(**kw).frames
    t_difusao = round(time.time() - t1, 1)
    t2 = time.time()
    quadros, ladrilho, tentativas = decodificar(pipe, modelo, latentes)
    t_decod = round(time.time() - t2, 1)
    t_gera = round(time.time() - t1, 1)
    quadros = np.asarray(quadros)
    nan = bool(np.isnan(quadros).any()) or float(np.nan_to_num(quadros).max()) < 0.02
    return quadros, dict(tokens_prompt=tokens, modo=modo, carga_s=t_carga, geracao_s=t_gera, difusao_s=t_difusao, decodificacao_s=t_decod,
                         vae_ladrilho=ladrilho, vae_tentativas=tentativas,
                         vram_torch_gib=round(torch.cuda.max_memory_allocated() / 2**30, 2),
                         altura=int(quadros.shape[1]), largura=int(quadros.shape[2]), nan_ou_preto=nan)


def gerar_ltx(p, saida):
    """LTX 2.5 pelo código oficial (ltx_pipelines.distilled): transformer em fp8 guardado na RAM, streaming por camada."""
    destino = saida / f"{p['nome']}.mp4"
    cmd = [LTX_PY, "-m", "ltx_pipelines.distilled",
           "--transformer-path", f"{LTX_DIR}/diffusion_models/ltx-2.5-22b-distilled-transformer-bf16.safetensors",
           "--text-encoder-path", f"{LTX_DIR}/text_encoders/gemma4-12b-with-proj-ltx-2.5-bf16.safetensors",
           "--video-vae-path", f"{LTX_DIR}/vae/ltx-2.5-video-vae-conv-bf16.safetensors",
           "--audio-vae-path", f"{LTX_DIR}/vae/ltx-2.5-audio-vae-bf16.safetensors",
           "--spatial-upsampler-path",
           f"{LTX_DIR}/latent_upscale_models/ltx-2.5-latent-spatial-upscaler-x2-bf16-1.0.safetensors",
           "--width", str(p["largura"]), "--height", str(p["altura"]), "--num-frames", str(p["frames"]),
           "--frame-rate", str(p.get("fps", 24)), "--seed", str(p.get("seed", 7)),
           "--offload", p.get("offload", "cpu"), "--quantization", p.get("quantizacao", "fp8-cast"),
           "--output-path", str(destino), "--prompt", p["prompt"]]
    if p.get("imagem"):
        cmd += ["--image", p["imagem"], "0", str(p.get("forca_imagem", 1.0))]
    cmd += [str(x) for x in p.get("extra", [])]
    t1 = time.time()
    r = subprocess.run(cmd, capture_output=True, text=True)
    t_gera = round(time.time() - t1, 1)
    print(r.stdout[-4000:], r.stderr[-6000:], sep="\n", flush=True)
    if r.returncode != 0 or not destino.exists():
        raise RuntimeError(f"ltx_pipelines saiu com {r.returncode}: {r.stderr.strip()[-700:]}")
    return dict(modo="i2v" if p.get("imagem") else "t2v", carga_s=None, geracao_s=t_gera,
                largura=int(p["largura"]), altura=int(p["altura"]))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--modelo", required=True, choices=["hunyuan15", "mochi", "ltx25"])
    ap.add_argument("--pecas", required=True)
    ap.add_argument("--seco", action="store_true")
    a = ap.parse_args()

    pecas = json.loads(Path(a.pecas).read_text(encoding="utf-8"))
    if a.seco:
        print("PLANO:", a.modelo, [p["nome"] for p in pecas])
        return 0
    saida = Path(pasta_de_saida())
    resultado = saida / "resultado.json"
    linhas = json.loads(resultado.read_text(encoding="utf-8")) if resultado.exists() else []
    cp = Checkpoint()
    cache = {}
    fila = list(pecas)
    i = 0
    while fila:
        p = fila.pop(0)
        i += 1
        nome = p["nome"]
        if cp.is_done(nome):
            continue
        progresso(percent=100 * (i - 1) // max(len(pecas), 1), etapa=f"gerando {nome}", proximo=[nome])
        linha = {"nome": nome, "modelo": a.modelo, "frames": int(p["frames"]), "fps": int(p.get("fps", 24)),
                 "passos": p.get("passos"), "dtype": p.get("dtype") if a.modelo != "ltx25" else p.get("quantizacao", "fp8-cast")}
        with Medidor() as m:
            try:
                if a.modelo == "ltx25":
                    linha.update(gerar_ltx(p, saida))
                else:
                    from diffusers.utils import export_to_video
                    quadros, info = gerar_diffusers(a.modelo, p, cache)
                    linha.update(info)
                    export_to_video(list(quadros), str(saida / f"{nome}.mp4"), fps=int(p.get("fps", 24)))
                    if info["nan_ou_preto"] and p.get("dtype", "fp16") == "fp16":
                        fila.insert(0, dict(p, nome=nome + "-bf16", dtype="bf16"))  # refaz em bf16
            except Exception as e:  # falta de memória e afins: fica registrado e segue para a próxima peça
                traceback.print_exc()
                linha["erro"] = f"{type(e).__name__}: {str(e)[-700:]}"
                cache.clear()
                gc.collect()
                try:
                    import torch
                    torch.cuda.empty_cache()
                except Exception:
                    pass
        linha.update(vram_smi_gib=round(m.vram_mib / 1024, 2), ram_pico_gib=round(m.ram_gib, 1),
                     duracao_s=round(int(p["frames"]) / int(p.get("fps", 24)), 2))
        linhas = [x for x in linhas if x["nome"] != nome] + [linha]
        resultado.write_text(json.dumps(linhas, ensure_ascii=False, indent=1), encoding="utf-8")
        print("RESULTADO " + json.dumps(linha, ensure_ascii=False), flush=True)
        cp.mark(nome, **{nome: linha})
        progresso(percent=100 * i // max(len(pecas), 1), etapa=f"pronto {nome}", feito=[nome])
    print(f"VIDEO_ABERTO_OK modelo={a.modelo} pecas={len(linhas)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
