#!/usr/bin/env python3
"""Gera os `<modelo>.pecas.json` da comparação de vídeos abertos a partir de UM prompt PromptLens (8 blocos, linha única).

Formato "still animado" do Prompt-Lens (`TREINO_PL4.0/PL_4.0_Applications/03_video/Still_animado.md`): um gesto só, que
volta ao ponto de partida, câmera travada, sem cortes; luz descrita pelo comportamento; AVOID com núcleo fixo + cauda do
assunto. O mesmo texto vale para os quatro modelos; só o bloco 3 muda entre texto-para-vídeo e imagem-para-vídeo.
Uso: python assets-src/videos-teste/abertos/gerar_pecas.py
"""
import json
from pathlib import Path

AQUI = Path(__file__).parent
IMG = "/content/in/abertos/fundicao.jpg"

B1_T2V = ("Cinematic locked-off 1:1 video plate in a premium photoreal sci-fi 3D render look, 24 fps, 2 seconds, seamless loop.")
B1_I2V = ("Cinematic locked-off 1:1 video plate animating the attached image, premium photoreal sci-fi 3D render look, 24 fps, 2 seconds, seamless loop.")
B2 = ("SUBJECT: one orbital GPU foundry in dark gunmetal, a glass cylinder at its center holding a ring of glowing amber light, "
      "three short chimney stacks with orange-lit tubes, four thick arms with violet light panels, two slim robotic arms folded behind the cylinder.")
B3_T2V = "COMPOSITION: foundry centered, filling 60% of the frame, high three-quarter angle, fixed locked camera, pure black background #000000."
B3_I2V = "COMPOSITION: foundry at the exact same position, size and angle as the image, fixed locked camera, pure black background #000000."
B4 = "SCENE: only the foundry."
B5 = ("LIGHT AND MOTION: one gesture only, the amber ring slowly swells from a dim glow to a bright glow and settles back to exactly the same dim glow, "
      "the stack lights and violet panels breathe with it, everything else perfectly still.")
B6 = "TREATMENT: brushed gunmetal and glass, palette #030305 #7C3AED #C084FC #E9D5FF #F59E0B, soft bloom on the lights only."
B7 = "REGISTER: calm industrial heartbeat, last frame identical to the first."
B8 = ("AVOID: camera movement, zoom, rotation, cuts, a second gesture, morphing, new objects, stars, colored noise in the black background, "
      "text, logo, watermark, cartoon look, plastic texture.")


def prompt(i2v):
    return " ".join([B1_I2V if i2v else B1_T2V, B2, B3_I2V if i2v else B3_T2V, B4, B5, B6, B7, B8])


def prompt_positivo(i2v):
    """Ablação (03/11): sem o bloco AVOID. Modelos destilados rodam sem guia negativa; nomear 'stars' no texto positivo pode
    chamar o que se quer evitar. O bloco 8 vira restrição POSITIVA dentro dos blocos 4 e 7."""
    cena = "SCENE: only the foundry on an empty pure black background, nothing else in frame."
    registro = "REGISTER: calm industrial heartbeat, last frame identical to the first, camera and structure completely still."
    return " ".join([B1_I2V if i2v else B1_T2V, B2, B3_I2V if i2v else B3_T2V, cena, B5, B6, registro])


T2V, I2V = prompt(False), prompt(True)
T2V_POS, I2V_POS = prompt_positivo(False), prompt_positivo(True)
pecas = {
    "hunyuan15": [
        dict(nome="hy-i2v-2s", imagem=IMG, prompt=I2V, frames=49, fps=24, passos=12, seed=7, dtype="fp16"),
        dict(nome="hy-t2v-2s", prompt=T2V, largura=848, altura=480, frames=49, fps=24, passos=50, seed=7, dtype="fp16"),
        dict(nome="hy-i2v-5s", imagem=IMG, prompt=I2V, frames=121, fps=24, passos=12, seed=7, dtype="fp16"),
    ],
    "mochi": [
        dict(nome="mochi-t2v-1s", prompt=T2V, largura=848, altura=480, frames=31, fps=30, passos=40, seed=7, dtype="fp16"),
        dict(nome="mochi-t2v-2s", prompt=T2V, largura=848, altura=480, frames=61, fps=30, passos=40, seed=7, dtype="fp16"),
    ],
    "ltx25": [
        dict(nome="ltx-t2v-2s", prompt=T2V, largura=832, altura=448, frames=49, fps=24, seed=7),
        dict(nome="ltx-i2v-2s", imagem=IMG, prompt=I2V, largura=512, altura=512, frames=49, fps=24, seed=7),
        dict(nome="ltx-t2v-5s-704", prompt=T2V, largura=1280, altura=704, frames=121, fps=24, seed=7),
    ],
    "wan22": [
        dict(nome="wan-t2v-2s", prompt=T2V, lado=480, largura=832, frames=49, passos=25, seed=7, dtype="fp16"),
        dict(nome="wan-i2v-2s", imagem=IMG, prompt=I2V, lado=512, frames=49, passos=25, ultimo=False, seed=7, dtype="fp16"),
    ],
}
# ablação do AVOID: mesma peça, mesma semente, só o prompt muda (ver VIDEOS_ABERTOS.md)
pecas_pos = {
    "hunyuan15-pos": [dict(nome="hy-i2v-2s-pos", imagem=IMG, prompt=I2V_POS, frames=49, fps=24, passos=12, seed=7, dtype="fp16")],
    "ltx25-pos": [dict(nome="ltx-t2v-2s-pos", prompt=T2V_POS, largura=832, altura=448, frames=49, fps=24, seed=7)],
}
pecas.update(pecas_pos)
for m, lista in pecas.items():
    (AQUI / f"{m}.pecas.json").write_text(json.dumps(lista, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print("palavras T2V:", len(T2V.split()), "I2V:", len(I2V.split()))
