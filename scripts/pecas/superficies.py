# Superfícies de planeta (a visão orbital que se abre quando o planeta enche a tela): originais do Gemini Pro (2048 px) -> WebP.
# Uso (da raiz do repositório):  python -X utf8 -I scripts/pecas/superficies.py [--previa]
# Sem alfa: a tela recorta a imagem num círculo (clipPath), então não há moldura nem quadrado preto. Cada imagem vira
# superficie-N.webp (1536 px, qualidade 80), hd/superficie-N.webp (2048 px, para o zoom máximo) e mini/superficie-N.webp (256 px). Conferir sempre num círculo (--previa).
# Entrada: C:\dev\_painel_assets_originais\galaxia\superficies\superficie-N.jpg ; saída: apps/painel/public/painel/galaxia/
import os
import pathlib
import sys

import numpy as np
from PIL import Image, ImageDraw

RAIZ = pathlib.Path(__file__).resolve().parents[2]
ORIG = pathlib.Path(os.environ.get('GALAXIA_ORIGINAIS', r'C:\dev\_painel_assets_originais\galaxia')) / 'superficies'
SAIDA = RAIZ / 'apps/painel/public/painel/galaxia'
LADO, HD, MINI = 1536, 2048, 256
PERTO = 1024  # close-up em ladrilho (perto/superficie-<chave>.webp), de perto-<chave>.png nos originais


def sem_emenda(im):
    """Ladrilho sem emenda: a imagem por cima de si mesma deslocada meio lado; o peso da original cai a zero nas bordas,
    onde fica a deslocada (cuja emenda está no centro, coberta pela original)."""
    a = np.asarray(im, dtype=np.float32)
    h, w = a.shape[:2]
    b = np.roll(a, (h // 2, w // 2), axis=(0, 1))
    y = 1 - np.abs(np.linspace(-1, 1, h))[:, None]
    x = 1 - np.abs(np.linspace(-1, 1, w))[None, :]
    peso = np.clip(np.minimum(y, x) * 2.2, 0, 1)[..., None]
    peso = peso * peso * (3 - 2 * peso)
    return Image.fromarray((a * peso + b * (1 - peso)).astype(np.uint8))


def main():
    arqs = sorted(ORIG.glob('superficie-*.jpg'))
    if not arqs:
        sys.exit(f'sem originais em {ORIG}')
    (SAIDA / 'mini').mkdir(exist_ok=True)
    (SAIDA / 'hd').mkdir(exist_ok=True)
    for a in arqs:
        im = Image.open(a).convert('RGB')
        for lado, destino, q in ((LADO, SAIDA / f'{a.stem}.webp', 80), (HD, SAIDA / 'hd' / f'{a.stem}.webp', 78), (MINI, SAIDA / 'mini' / f'{a.stem}.webp', 80)):
            im.resize((lado, lado), Image.LANCZOS).save(destino, quality=q, method=6)
            print(f'{destino.name}: {lado} px -> {destino.stat().st_size} bytes')
        if '--previa' in sys.argv:  # a peça num círculo sobre fundo escuro, como a tela mostra
            p = im.resize((600, 600), Image.LANCZOS)
            m = Image.new('L', p.size, 0)
            ImageDraw.Draw(m).ellipse((10, 10, 590, 590), fill=255)
            fundo = Image.new('RGB', p.size, (3, 3, 8))
            fundo.paste(p, (0, 0), m)
            fundo.save(ORIG / f'{a.stem}-previa.png')

    (SAIDA / 'perto').mkdir(exist_ok=True)
    for a in sorted(ORIG.glob('perto-*.png')):
        if a.stem.endswith('-previa'):
            continue
        chave = a.stem[len('perto-'):]
        ladrilho = sem_emenda(Image.open(a).convert('RGB').resize((PERTO, PERTO), Image.LANCZOS))
        destino = SAIDA / 'perto' / f'superficie-{chave}.webp'
        ladrilho.save(destino, quality=80, method=6)
        print(f'perto/{destino.name}: {PERTO} px -> {destino.stat().st_size} bytes')
        if '--previa' in sys.argv:  # 2x2 ladrilhos, para ver se a emenda some
            m = Image.new('RGB', (PERTO, PERTO))
            pq = ladrilho.resize((PERTO // 2, PERTO // 2))
            for dx in (0, PERTO // 2):
                for dy in (0, PERTO // 2):
                    m.paste(pq, (dx, dy))
            m.save(ORIG / f'perto-{chave}-previa.png')


if __name__ == '__main__':
    main()
