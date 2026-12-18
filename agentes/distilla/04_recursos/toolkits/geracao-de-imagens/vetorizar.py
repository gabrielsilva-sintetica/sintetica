#!/usr/bin/env python3
"""vetorizar.py — raster chapado (PNG/JPG) -> SVG com o vtracer, para ilustração plana gerada pelo Nano Banana.

Uso (num venv ou na VM do Colab): pip install vtracer==0.6.15
    python -I vetorizar.py entrada.png saida.svg [--cores 8] [--detalhe 4]
--cores: quantos tons manter (menos = SVG menor e mais "chapado"); --detalhe: filtro de manchas em px (maior = menos ruído).
Peça a imagem já pensando nisto: "flat vector style, solid colors, no gradients, no texture, plain background".
Depois: SVGO com versão fixa, <title> no SVG, contraste das cores conferido.
"""
import argparse, os, re

import vtracer

p = argparse.ArgumentParser()
p.add_argument("entrada")
p.add_argument("saida")
p.add_argument("--cores", type=int, default=8)
p.add_argument("--detalhe", type=int, default=4)
a = p.parse_args()

# color_precision = bits por canal (6 bits por canal ≈ 8 níveis visíveis numa ilustração plana)
precisao = max(1, min(8, a.cores.bit_length() + 3))
vtracer.convert_image_to_svg_py(a.entrada, a.saida, colormode="color", hierarchical="stacked", mode="spline",
                                filter_speckle=a.detalhe, color_precision=precisao, layer_difference=24,
                                corner_threshold=60, length_threshold=4.0, splice_threshold=45, path_precision=2)
svg = open(a.saida, encoding="utf-8").read()
caminhos = len(re.findall(r"<path", svg))
print(f"OK {a.saida} · {os.path.getsize(a.entrada) // 1024} KB -> {os.path.getsize(a.saida) // 1024} KB · {caminhos} caminhos")
