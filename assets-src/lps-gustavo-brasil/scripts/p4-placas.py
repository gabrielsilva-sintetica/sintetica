#!/usr/bin/env python3
"""P4 (logos animadas): cria as 'placas de luz' que o Wan 2.2 anima quando a logo inteira não resiste à geração.

Quando a logo é dada ao modelo e ele refaz a forma (letras engordam, brilho vira neon, faróis viram bolha), o movimento de luz é
pedido numa placa SEM forma a preservar; a luz gerada é depois sobreposta só dentro da silhueta oficial (p4-compor.py --luz-de).
  placa-brilho.png   640x224, metal escuro escovado liso (para o brilho de lustro que atravessa as letras)
  placa-farois.png   480x352, preto com dois discos brancos do tamanho e na posição dos faróis do Gustavo (centros medidos
                     no quadro de entrada: (185.6,109.8) e (293.7,110.3), diâmetro ~17 px)
Semente fixa 5 (ruído do metal). Sem credencial, sem dado pessoal. Uso: python -I p4-placas.py <pasta-saida>
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

saida = Path(sys.argv[1])
saida.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(5)

# placa de metal escovado: degradê vertical suave + grão horizontal fino, sem forma nenhuma
W, H = 640, 224
base = np.linspace(0x2C, 0x40, H, dtype=np.float32)[:, None] * np.ones((1, W), np.float32)
grao = cv2.GaussianBlur(rng.normal(0, 5.0, (H, W)).astype(np.float32), (0, 0), sigmaX=24, sigmaY=0.7)
vinheta = 1 - 0.18 * (((np.arange(W) - W / 2) / (W / 2)) ** 2)[None, :]
placa = np.clip((base + grao) * vinheta, 0, 255).astype(np.uint8)
Image.fromarray(np.dstack([placa] * 3), "RGB").save(saida / "placa-brilho.png")

# placa dos faróis: dois discos brancos sobre preto, mesma posição e tamanho da logo no quadro 480x352
W2, H2 = 480, 352
farois = np.zeros((H2, W2), np.float32)
for cx, cy in [(185.6, 109.8), (293.7, 110.3)]:
    cv2.circle(farois, (round(cx * 16), round(cy * 16)), round(8.6 * 16), 1.0, thickness=-1, lineType=cv2.LINE_AA, shift=4)
rgb = (farois[..., None] * np.array([252, 252, 248], np.float32)).astype(np.uint8)
Image.fromarray(rgb, "RGB").save(saida / "placa-farois.png")
print("placas:", (saida / "placa-brilho.png"), (saida / "placa-farois.png"))
