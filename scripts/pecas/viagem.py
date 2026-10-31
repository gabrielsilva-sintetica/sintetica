# Peças da viagem entre ambientes (túnel de dobra e moldura de cabine): originais do Gemini Pro (2048 px, fundo preto) -> WebP com ALFA de verdade.
# Uso (da raiz do repositório):  python -X utf8 -I scripts/pecas/viagem.py
# Mesmo método do mapa_spider.py: o fundo é preto puro e a luz é aditiva, então alfa = maior canal (com piso contra o ruído do JPEG)
# e cor = rgb / alfa; por cima de qualquer fundo não sobra quadrado preto.
# Entradas: C:\dev\_painel_assets_originais\viagem\{tunel,moldura}-original.jpg ; saída: apps/painel/public/painel/viagem/.
import os
import pathlib

import numpy as np
from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parents[2]
ORIG = pathlib.Path(os.environ.get('VIAGEM_ORIGINAIS', r'C:\dev\_painel_assets_originais\viagem'))
SAIDA = RAIZ / 'apps/painel/public/painel/viagem'
SAIDA.mkdir(parents=True, exist_ok=True)


def com_alfa(im, piso=9, gama=0.85):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    m = a.max(axis=2)
    alfa = np.clip((m - piso) / (255.0 - piso), 0, 1) ** gama
    cor = a / np.maximum(m[..., None], 1) * 255.0
    return Image.fromarray(np.dstack([np.clip(cor, 0, 255), alfa * 255.0]).astype(np.uint8), 'RGBA')


def peca(base, saida, lado=None, q=90):
    origem = ORIG / f'{base}-original.jpg'
    if not origem.exists():
        print(f'{base}: falta {origem}')
        return
    im = com_alfa(Image.open(origem))
    if lado and im.width != lado:
        im = im.resize((lado, round(im.height * lado / im.width)), Image.LANCZOS)
    destino = SAIDA / saida
    im.save(destino, quality=q, method=6, alpha_quality=100)
    print(f'{saida}: {im.size} -> {destino.stat().st_size} bytes')


if __name__ == '__main__':
    peca('tunel', 'tunel.webp')
    peca('moldura', 'moldura.webp', lado=2048)
