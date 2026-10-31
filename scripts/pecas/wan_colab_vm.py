"""Roda DENTRO da VM do Colab (GPU T4): imagem parada de fundo preto -> loop de vídeo curto (MP4) com Wan 2.2 TI2V-5B.

Quem chama é `scripts/pecas/wan_colab.sh` (via `colab exec -f`); aqui só se lê o ambiente:
  WAN_IMG      imagem de entrada na VM (padrão /content/entrada.jpg)
  WAN_PROMPT   prompt PromptLens em linha única (inglês)
  WAN_OUT      MP4 de saída (padrão /content/saida.mp4)
  WAN_LADO     lado do quadro em px, múltiplo de 32 (padrão 480; 704 é o nativo do 5B)
  WAN_FRAMES   quadros, 4k+1 (padrão 49 = 2 s a 24 fps; 121 = 5 s)
  WAN_PASSOS   passos de difusão (padrão 25)
  WAN_ULTIMO   "1" usa a mesma imagem como último quadro (loop sem emenda); "0" só primeiro quadro
  WAN_SEED     semente (padrão 7)
Mede tempo e VRAM de pico e imprime uma linha JSON `RESULTADO {...}` para o log.
"""
import json
import os
import time

import torch
from diffusers import AutoencoderKLWan, WanImageToVideoPipeline
from diffusers.utils import export_to_video
from PIL import Image

E = os.environ.get
img_path = E("WAN_IMG", "/content/entrada.jpg")
saida = E("WAN_OUT", "/content/saida.mp4")
lado = int(E("WAN_LADO", "480"))
frames = int(E("WAN_FRAMES", "49"))
passos = int(E("WAN_PASSOS", "25"))
ultimo = E("WAN_ULTIMO", "1") == "1"
seed = int(E("WAN_SEED", "7"))
prompt = E(
    "WAN_PROMPT",
    "Looping plate of a sci-fi space station. SUBJECT: orbital ring station with violet lights. "
    "COMPOSITION: centered, fixed camera, same place and size, pure black background #000000. "
    "LIGHT: only the lights pulse softly. TREATMENT: #030305 #7C3AED #C084FC #E9D5FF. "
    "REGISTER: calm seamless loop, last frame identical to the first. "
    "AVOID: camera movement, rotation, zoom, morphing, new objects, text, logo, watermark.",
)
negativo = (
    "camera motion, zoom, rotation, morphing, deformation, new objects, text, watermark, logo, "
    "blurry, overexposed, static, worst quality, jpeg artifacts"
)

t0 = time.time()
modelo = "Wan-AI/Wan2.2-TI2V-5B-Diffusers"
vae = AutoencoderKLWan.from_pretrained(modelo, subfolder="vae", torch_dtype=torch.float32)
pipe = WanImageToVideoPipeline.from_pretrained(modelo, vae=vae, torch_dtype=torch.bfloat16)
pipe.enable_model_cpu_offload()
t_carga = time.time() - t0

img = Image.open(img_path).convert("RGB").resize((lado, lado), Image.LANCZOS)
torch.cuda.reset_peak_memory_stats()
t1 = time.time()
kw = dict(
    image=img, prompt=prompt, negative_prompt=negativo, height=lado, width=lado,
    num_frames=frames, num_inference_steps=passos, guidance_scale=5.0,
    generator=torch.Generator("cuda").manual_seed(seed),
)
if ultimo:
    kw["last_image"] = img
saida_pipe = pipe(**kw).frames[0]
t_gera = time.time() - t1
export_to_video(saida_pipe, saida, fps=24)
print("RESULTADO " + json.dumps({
    "modelo": modelo, "lado": lado, "frames": frames, "passos": passos, "ultimo_quadro": ultimo,
    "carga_s": round(t_carga, 1), "geracao_s": round(t_gera, 1),
    "vram_pico_gib": round(torch.cuda.max_memory_allocated() / 2**30, 2), "saida": saida,
}))
