#!/usr/bin/env python3
"""P4 (logos animadas), rodada D — pedido do Gabriel (05/11): "simulando desenho, escrevendo da esquerda pra direita a logo".

O Wan 2.2 5B não sabe partir de um quadro vazio e chegar na logo (o `last_image` não é usado pelo 5B; WAN.md, armadilha 5), mas sabe
fazer uma coisa sumir. Então o gerador APAGA a logo da direita para a esquerda (quadro 0 = logo cheia = entrada, último ≈ preto);
na composição (p4-compor.py --modo cobertura) o tempo é invertido e só o 'onde já apareceu' é aproveitado, como máscara sobre os
pixels oficiais. Prompts em linha única, inglês, método PromptLens (assunto · composição · movimento · tratamento · registro · evitar).
Variante A = apagador de borda reta e macia; variante B = ponta de caneta que "desfaz" o traço (mais "desenho").
Sem credencial. Uso: python -I p4-gerar-pecas-d.py"""
import json
from pathlib import Path

RAIZ = Path("C:/dev/Sintetica/assets-src/lps-gustavo-brasil/p4-logos-animadas")
ENT = "C:/dev/_painel_assets_originais/lps-gustavo-brasil/p4-logos-animadas/entrada/"

NEG_COMUM = ("camera motion, zoom, pan, rotation, morphing, deformation, changed letter shapes, new letters, missing letters, redrawn lettering, "
             "altered outlines, blur, new objects, cars, people, faces, fingers, background texture, colored noise, blue tint, green tint, "
             "purple tint, recolored lettering, flicker, overexposed, glow, neon, sparks, light beams, whole image fading at once, "
             "uniform fade, static video, worst quality, jpeg artifacts")


def peca(nome, imagem, lado, largura, seed, prompt, negativo=NEG_COMUM):
    # ultimo=False: o quadro final é preto, não a entrada; passos 25 e cfg 5 da receita
    return {"nome": nome, "imagem": f"/content/in/wan/{imagem}", "dtype": "fp16", "lado": lado, "largura": largura, "frames": 49,
            "passos": 25, "ultimo": False, "seed": seed, "prompt": prompt, "negativo": negativo}


AC_SUJ = ("the exact same wordmark with its fat cream script letters, dark brown inner outline, orange outer outline and the small 'K2CON' mark "
          "under the right end")
AC_TRAT = ("flat retro print look, palette #F5DDB5 cream #F3750A orange #351908 brown #BC330F rust #000000 black, no other colors")
GB_SUJ = ("the exact same emblem with its yellow fenders, two round white headlights, vertical chrome grille bars, the yellow arch with red script "
          "lettering, the thin dark ray lines above and the black rounded label with its small caption")
GB_TRAT = "flat retro print look, palette #FDC905 yellow #D10801 red #FCFCF8 white #030202 black, no other colors"
AS_SUJ = ("the exact same strip with a row of cream and black checkered squares like a racing flag on the left, the small cream script "
          "'AutoCollection' in the middle, then the word 'BY' and 'K2CON' on the right")

pecas = [
    peca("ac-horizontal-apaga-s101", "ac-horizontal.png", 224, 640, 101,
         f"Looping animated plate of the attached retro 'AutoCollection' wordmark being wiped away from right to left like an erased drawing. "
         f"SUBJECT: {AC_SUJ}. "
         "COMPOSITION: wordmark centered at the exact same position, size and shape as the image, fixed locked camera, pure black background #000000 filling the whole frame, 640x224 wide frame. "
         "MOTION: from the first frame a soft vertical edge travels steadily from the right end of the wordmark to the left end at constant speed, everything behind the edge has vanished completely into pure black and everything ahead of it stays exactly as in the image; the wordmark never moves, grows or changes shape; no glow, no sparks, no hand. By the last frame the whole frame is pure black. "
         f"TREATMENT: {AC_TRAT}. REGISTER: calm and premium, 2 seconds. "
         "AVOID: camera movement, zoom, rotation, morphing, changing letter shapes, new objects, glow, colored noise or blocks in the black background, blue or green tint."),
    peca("ac-horizontal-apaga-s102", "ac-horizontal.png", 224, 640, 102,
         f"Looping animated plate of the attached retro 'AutoCollection' wordmark being un-drawn by a fine pen tip that retraces the lettering backwards from the right end to the left end. "
         f"SUBJECT: {AC_SUJ}. "
         "COMPOSITION: wordmark centered at the exact same position, size and shape as the image, fixed locked camera, pure black background #000000 filling the whole frame, 640x224 wide frame. "
         "MOTION: a tiny pen tip moves steadily from the right end of the wordmark to the left end, stroke by stroke, and the cream fill and the outlines vanish into pure black right behind it, while everything ahead of the pen tip stays exactly as in the image; the letters never move or change shape. By the last frame the whole frame is pure black. "
         f"TREATMENT: {AC_TRAT}. REGISTER: calm and handcrafted, like a sign painter, 2 seconds. "
         "AVOID: camera movement, zoom, rotation, morphing, changing letter shapes, a hand or fingers, glow, colored noise or blocks in the black background, blue or green tint."),
    peca("gustavo-apaga-s103", "gustavo.png", 352, 480, 103,
         "Looping animated plate of the attached vintage car grille emblem being wiped away from right to left like an erased drawing. "
         f"SUBJECT: {GB_SUJ}. "
         "COMPOSITION: emblem centered at the exact same position, size and shape as the image, fixed locked camera, pure black background #000000 filling the whole frame, 480x352 frame. "
         "MOTION: from the first frame a soft vertical edge travels steadily from the right side of the emblem to the left side at constant speed, everything behind the edge has vanished completely into pure black and everything ahead of it stays exactly as in the image; the emblem never moves, grows or changes shape; no glow, no sparks, no hand. By the last frame the whole frame is pure black. "
         f"TREATMENT: {GB_TRAT}. REGISTER: calm and nostalgic, 2 seconds. "
         "AVOID: camera movement, zoom, rotation, morphing, changing the emblem shape or lettering, glow, colored noise or blocks in the black background, blue or green tint."),
    peca("gustavo-apaga-s104", "gustavo.png", 352, 480, 104,
         "Looping animated plate of the attached vintage car grille emblem being un-drawn by a fine pen tip that retraces the emblem backwards from the right side to the left side. "
         f"SUBJECT: {GB_SUJ}. "
         "COMPOSITION: emblem centered at the exact same position, size and shape as the image, fixed locked camera, pure black background #000000 filling the whole frame, 480x352 frame. "
         "MOTION: a tiny pen tip moves steadily from the right side of the emblem to the left side, stroke by stroke, and the yellow fill, the red lettering and the outlines vanish into pure black right behind it, while everything ahead of the pen tip stays exactly as in the image; nothing moves or changes shape. By the last frame the whole frame is pure black. "
         f"TREATMENT: {GB_TRAT}. REGISTER: calm and handcrafted, like a sign painter, 2 seconds. "
         "AVOID: camera movement, zoom, rotation, morphing, changing the emblem shape or lettering, a hand or fingers, glow, colored noise or blocks in the black background, blue or green tint."),
    peca("ac-assinatura-apaga-s105", "ac-assinatura.png", 128, 704, 105,
         "Looping animated plate of the attached thin retro signature strip being wiped away from right to left like an erased drawing. "
         f"SUBJECT: {AS_SUJ}, nothing added or removed. "
         "COMPOSITION: strip centered at the exact same position, size and shape as the image, fixed locked camera, pure black background #000000 filling the whole frame, very wide 704x128 frame. "
         "MOTION: from the first frame a soft vertical edge travels steadily from the right end of the strip to the left end at constant speed, everything behind the edge has vanished completely into pure black and everything ahead of it stays exactly as in the image; nothing moves or changes shape; no glow, no sparks. By the last frame the whole frame is pure black. "
         "TREATMENT: flat retro print look, palette #F6DDB6 cream and #000000 black only. REGISTER: calm and discreet, 2 seconds. "
         "AVOID: camera movement, zoom, rotation, morphing, flipping squares, changing letter shapes, glow, colored noise or blocks in the black background, blue or green tint."),
]
(RAIZ / "pecas-d.json").write_text(json.dumps(pecas, ensure_ascii=False, indent=1), encoding="utf-8")

job = json.loads((RAIZ / "jobs/logos-c.job.json").read_text(encoding="utf-8"))
job["inputs"] = [{"local": "C:/dev/Sintetica/assets-src/lps-gustavo-brasil/scripts/wan_video_quadros.py", "dest": "/content/in/wan/wan_video_quadros.py"}]
for n in ["ac-horizontal", "ac-assinatura", "gustavo"]:
    job["inputs"].append({"local": ENT + n + ".png", "dest": f"/content/in/wan/{n}.png"})
job["inputs"].append({"local": "C:/dev/Sintetica/assets-src/lps-gustavo-brasil/p4-logos-animadas/pecas-d.json", "dest": "/content/in/wan/pecas.json"})
job["log"]["path"] = "logs/colab/lps-gustavo-logos-anim-d"
(RAIZ / "jobs/logos-d.job.json").write_text(json.dumps(job, ensure_ascii=False, indent=2), encoding="utf-8")
print([p["nome"] for p in pecas])
