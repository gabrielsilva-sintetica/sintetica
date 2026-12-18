#!/usr/bin/env python3
"""P4 (logos animadas), rodada C: escreve pecas-c.json e o job logos-c (3ª tentativa na logo + placas de luz).
Prompts em linha única (PromptLens), seeds fixas e registradas. Sem credencial. Uso: python -I p4-gerar-pecas-c.py"""
import json
from pathlib import Path

RAIZ = Path("C:/dev/Sintetica/assets-src/lps-gustavo-brasil/p4-logos-animadas")
ENT = "C:/dev/_painel_assets_originais/lps-gustavo-brasil/p4-logos-animadas/entrada/"
EXTRA = (", vertical beams of light, pillars of light, flames, candles, sparks, light leaks, orange glow in the background, "
         "green streaks, glowing blobs in the background")
NEG_AC = ("camera motion, zoom, pan, rotation, morphing, deformation, changed letter shapes, new letters, missing letters, redrawn lettering, "
          "altered outlines, blur, new objects, cars, people, faces, background texture, colored noise, blue tint, green tint, purple tint, "
          "recolored lettering, whole-image flicker, overexposed, static video, worst quality, jpeg artifacts, neon glow, glowing outlines, "
          "bloom, overall brightening, glossy 3D look, embossed")
NEG_FAROIS = ("camera motion, zoom, pan, rotation, morphing, deformation, changed shapes, redrawn emblem, altered grille, altered lettering, "
              "new letters, missing letters, blur, new objects, cars, people, faces, background texture, colored noise, blue tint, green tint, "
              "purple tint, recolored emblem, whole-image flicker, static video, worst quality, jpeg artifacts, huge glow, oversized glowing "
              "blobs, headlights growing, white blobs covering the grille, overexposed")
NEG_ASS = ("camera motion, zoom, pan, rotation, morphing, deformation, changed shapes, flipped checkers, altered lettering, new letters, "
           "missing letters, blur, new objects, cars, people, faces, background texture, colored noise, blue tint, green tint, purple tint, "
           "recolored strip, whole-image flicker, overexposed, static video, worst quality, jpeg artifacts, neon glow, bloom, melting")
NEG_PLACA = ("camera motion, zoom, pan, rotation, text, lettering, objects, patterns, shapes, multiple streaks, colored light, colored tint, "
             "whole-surface flicker, flames, candles, sparks, vertical beams, blur, worst quality, jpeg artifacts")
NEG_PLACA_FAROIS = ("camera motion, zoom, pan, rotation, text, lettering, extra objects, car, people, colored light, blue tint, green tint, "
                    "purple tint, headlights growing larger, huge white blobs, whole-frame flash, flames, candles, blur, worst quality, jpeg artifacts")


def peca(nome, imagem, lado, largura, seed, prompt, negativo):
    return {"nome": nome, "imagem": f"/content/in/wan/{imagem}", "dtype": "fp16", "lado": lado, "largura": largura, "frames": 49,
            "passos": 25, "ultimo": True, "seed": seed, "prompt": prompt, "negativo": negativo}


pecas = [
    peca("gustavo-farois-s32b", "gustavo.png", 352, 480, 32,
         "Looping animated plate of the attached vintage car grille emblem, the two small round headlights twinkle once. "
         "SUBJECT: the exact same emblem with its two small round white headlights above the chrome grille, yellow fenders, red script lettering on the yellow arch, the thin dark ray lines above and the black rounded label below, nothing added or removed. "
         "COMPOSITION: emblem centered at the exact same position, size and shape as the image, fixed locked camera, pure black background #000000 filling the whole frame, 480x352 frame. "
         "LIGHT: only a tiny bright star-shaped glint twinkles at the center of each small headlight, like sunlight catching the glass, with a faint soft halo no larger than the headlight itself, the glint appears, peaks and fades away; the headlights keep exactly their small round size, the grille, yellow body, red lettering and black label stay perfectly still. "
         "TREATMENT: flat retro print look, palette #FDC905 yellow #D10801 red #FCFCF8 white #030202 black, the glint is warm white only. "
         "REGISTER: calm and nostalgic, 2 seconds. "
         "AVOID: camera movement, zoom, rotation, morphing, changing the emblem shape or lettering, enlarging the headlights, new objects, colored noise or blocks in the black background, cartoon look.",
         NEG_FAROIS + EXTRA),
    peca("ac-horizontal-s73c", "ac-horizontal.png", 224, 640, 73,
         "Looping animated plate of the attached retro 'AutoCollection' wordmark, an almost still flat print with one very faint passing reflection. "
         "SUBJECT: the exact same wordmark with its fat cream script letters, dark brown inner outline, orange outer outline and the small 'K2CON' mark under the right end, nothing added or removed. "
         "COMPOSITION: wordmark centered at the exact same position, size and shape as the image, fixed locked camera, pure black background #000000 filling the whole frame, 640x224 wide frame. "
         "LIGHT: only one thin diagonal pale reflection streak, much narrower than a letter, slowly glides across the cream letters from left to right and then disappears; the letters stay flat matte printed cream with their brown and orange outlines, no glow, no neon, no brightening of the whole wordmark. "
         "TREATMENT: flat retro print look, palette #F5DDB5 cream #F3750A orange #351908 brown #BC330F rust #000000 black, no other colors. "
         "REGISTER: calm and premium, 2 seconds. "
         "AVOID: camera movement, zoom, rotation, morphing, changing letter shapes, new or missing letters, glow around the wordmark, colored noise or blocks in the black background, blue or green tint, cartoon look.",
         NEG_AC + EXTRA),
    peca("ac-assinatura-s53b", "ac-assinatura.png", 128, 704, 53,
         "Looping animated plate of the attached thin retro signature strip, an almost still flat print with one very faint passing reflection. "
         "SUBJECT: the exact same strip with a row of cream and black checkered squares like a racing flag on the left, the small cream script 'AutoCollection' in the middle, then the word 'BY' and 'K2CON' on the right, nothing added or removed. "
         "COMPOSITION: strip centered at the exact same position, size and shape as the image, fixed locked camera, pure black background #000000 filling the whole frame, very wide 704x128 frame. "
         "LIGHT: only one thin diagonal pale reflection streak slowly glides across the whole strip from left to right and disappears; the squares and letters stay perfectly still, flat matte printed cream on black. "
         "TREATMENT: flat retro print look, palette #F6DDB6 cream and #000000 black only. "
         "REGISTER: calm and discreet, 2 seconds. "
         "AVOID: camera movement, zoom, rotation, morphing, flipping squares, changing letter shapes, new objects, colored noise or blocks in the black background, blue or green tint, cartoon look.",
         NEG_ASS + EXTRA),
    peca("placa-brilho-s81a", "placa-brilho.png", 224, 640, 81,
         "Looping animated plate of a flat dark brushed-chrome metal plate with one soft diagonal white reflection streak gliding across it once. "
         "SUBJECT: a plain dark gray brushed metal surface with fine horizontal grain and nothing else on it. "
         "COMPOSITION: the surface fills the whole frame edge to edge, fixed locked camera, flat front view, 640x224 wide frame. "
         "LIGHT: only light moves, a single thin soft-edged diagonal specular streak of bright white light sweeps smoothly from the far left to the far right like a sunlit reflection on polished chrome, starting off-frame and ending off-frame, the rest of the surface stays evenly dark. "
         "TREATMENT: neutral gray metal #2C2C2C to #404040, white light only, no color. "
         "REGISTER: calm and premium, 2 seconds, the last frame equals the first. "
         "AVOID: camera movement, zoom, text, objects, patterns, more than one streak, colored light, flicker of the whole surface.",
         NEG_PLACA),
    peca("placa-farois-s91a", "placa-farois.png", 352, 480, 91,
         "Looping animated plate of two small round white car headlights on a black background that switch on and glow once. "
         "SUBJECT: two small identical round white headlight discs side by side on pure black, nothing else in the frame. "
         "COMPOSITION: the two discs stay at exactly the same position and size as in the image, fixed locked camera, pure black background #000000 filling the whole frame, 480x352 frame. "
         "LIGHT: only light moves, each headlight blooms with a soft warm white halo, a small four-point star flare shines at each center and a few thin soft rays of white-yellow light fan out upward and outward into the black, they hold briefly, then everything dims back to the original quiet look. "
         "TREATMENT: warm white light on pure black, palette #FCFCF8 white #FDC905 yellow #000000 black. "
         "REGISTER: calm and nostalgic, 2 seconds, the last frame equals the first. "
         "AVOID: camera movement, zoom, rotation, the headlights growing or moving, extra objects, colored noise or blocks in the black background, blue or green tint.",
         NEG_PLACA_FAROIS),
]
(RAIZ / "pecas-c.json").write_text(json.dumps(pecas, ensure_ascii=False, indent=1), encoding="utf-8")

job = json.loads((RAIZ / "jobs/logos-b.job.json").read_text(encoding="utf-8"))
job["inputs"] = [{"local": "C:/dev/Sintetica/assets-src/lps-gustavo-brasil/scripts/wan_video_quadros.py", "dest": "/content/in/wan/wan_video_quadros.py"}]
for n in ["ac-horizontal", "ac-assinatura", "gustavo", "placa-brilho", "placa-farois"]:
    job["inputs"].append({"local": ENT + n + ".png", "dest": f"/content/in/wan/{n}.png"})
job["inputs"].append({"local": "C:/dev/Sintetica/assets-src/lps-gustavo-brasil/p4-logos-animadas/pecas-c.json", "dest": "/content/in/wan/pecas.json"})
job["log"]["path"] = "logs/colab/lps-gustavo-logos-anim-c"
(RAIZ / "jobs/logos-c.job.json").write_text(json.dumps(job, ensure_ascii=False, indent=2), encoding="utf-8")
print([p["nome"] for p in pecas])
