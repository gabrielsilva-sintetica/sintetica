# Peças do /universo: originais do Gemini Pro (2048 px, fundo preto) -> WebP com ALFA de verdade, sem quadrado preto.
# Uso (da raiz do repositório):  python -X utf8 -I scripts/pecas/universo.py
# Método (o mesmo de mapa_spider.py): o fundo é preto e a luz é aditiva, então alfa = maior canal (com um piso que mata o
# ruído do JPEG) e cor = rgb / alfa. Compondo a peça por cima de qualquer fundo ela não deixa moldura.
# Entradas: C:\dev\_painel_assets_originais\universo\gemini\ ; saída: apps/painel/public/painel/universo/.
import os
import pathlib

import numpy as np
from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parents[2]
ORIG = pathlib.Path(os.environ.get('UNIVERSO_ORIGINAIS', r'C:\dev\_painel_assets_originais\universo\gemini'))
SAIDA = RAIZ / 'apps/painel/public/painel/universo'
SAIDA.mkdir(parents=True, exist_ok=True)


def com_alfa(im, piso=9, gama=0.85):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    m = a.max(axis=2)
    alfa = np.clip((m - piso) / (255.0 - piso), 0, 1) ** gama
    cor = a / np.maximum(m[..., None], 1) * 255.0
    out = np.dstack([np.clip(cor, 0, 255), alfa * 255.0]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


def salvar(im, nome, lado, q=82):
    if im.width != lado:
        im = im.resize((lado, round(im.height * lado / im.width)), Image.LANCZOS)
    destino = SAIDA / nome
    im.save(destino, quality=q, method=4, alpha_quality=100)
    print(f'{nome}: {im.size} -> {destino.stat().st_size} bytes')


# peça -> (arquivo original, lado final, piso do alfa)
PECAS = {
    'portal-anel.webp': ('portal-anel-original.jpg', 1024, 9),
    'nebulosa-passagem.webp': ('nebulosa-passagem-original.jpg', 1280, 7),
    'chegada-anel.webp': ('chegada-anel-original.jpg', 1024, 9),
    'corpo-portal.webp': ('corpo-portal-original.jpg', 1024, 9),
}

if __name__ == '__main__':
    for nome, (arq, lado, piso) in PECAS.items():
        origem = ORIG / arq
        if not origem.exists():
            print(f'{arq}: falta')
            continue
        salvar(com_alfa(Image.open(origem), piso=piso), nome, lado)
