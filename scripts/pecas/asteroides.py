# Peças do cinturão da galáxia: folha 3x3 de asteroides do Gemini Pro (2048 px, fundo preto) -> 9 WebP com ALFA de verdade.
# Uso (da raiz do repositório):  python -X utf8 -I scripts/pecas/asteroides.py
# Método: a rocha é escura, então o alfa por luminância a deixaria translúcida; aqui o alfa é a SILHUETA da peça (fundo
# preto puro: tudo que passa do piso; o fundo é achado por inundação a partir do canto, então buraco dentro da rocha fica
# opaco), recuada 1 px e suavizada (sem franja preta). Cada célula da grade vira uma peça, cortada na caixa dela.
# Entrada: C:\dev\_painel_assets_originais\galaxia\asteroides-folha.jpg ; saída: apps/painel/public/painel/galaxia/asteroide-1..9.webp e mini/
import os
import pathlib

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

RAIZ = pathlib.Path(__file__).resolve().parents[2]
ENTRADA = pathlib.Path(os.environ.get('GALAXIA_ORIGINAIS', r'C:\dev\_painel_assets_originais\galaxia')) / 'asteroides-folha.jpg'
SAIDA = RAIZ / 'apps/painel/public/painel/galaxia'
LADO = 512  # maior lado de cada peça
MINI = 256  # maior lado da versão pequena
PISO = 16  # acima disso o pixel é rocha


def silhueta(celula):
    lum = np.asarray(celula.convert('RGB')).max(axis=2)
    m = Image.fromarray(((lum > PISO) * 255).astype(np.uint8))
    m = m.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))  # fecha furinhos do ruído
    flood = m.copy()
    ImageDraw.floodfill(flood, (0, 0), 128)  # o fundo vira 128; o que não é 128 é peça (com os buracos dentro)
    interior = (np.asarray(flood) != 128)
    return Image.fromarray((interior * 255).astype(np.uint8))


def main():
    folha = Image.open(ENTRADA).convert('RGB')
    n = 3
    passo = folha.width // n
    SAIDA.mkdir(parents=True, exist_ok=True)
    k = 1
    for j in range(n):
        for i in range(n):
            cel = folha.crop((i * passo, j * passo, (i + 1) * passo, (j + 1) * passo))
            m = silhueta(cel)
            caixa = m.getbbox()
            if not caixa:
                continue
            marg = 6
            caixa = (max(0, caixa[0] - marg), max(0, caixa[1] - marg), min(passo, caixa[2] + marg), min(passo, caixa[3] + marg))
            m = m.crop(caixa).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.1))
            cor = cel.crop(caixa)
            # a cor das bordas vem das vizinhas de dentro (sem puxar o preto do fundo para a franja)
            cor_arr = np.asarray(cor).astype(np.float32)
            a = np.asarray(m).astype(np.float32) / 255.0
            dentro = np.asarray(m.point(lambda v: 255 if v > 200 else 0).filter(ImageFilter.MinFilter(7))) > 0
            if dentro.any():
                media = cor_arr[dentro].mean(axis=0)
                cor_arr = np.where(a[..., None] < 0.98, np.maximum(cor_arr, media * 0.35), cor_arr)
            out = np.dstack([np.clip(cor_arr, 0, 255), a * 255.0]).astype(np.uint8)
            im = Image.fromarray(out, 'RGBA')
            esc = LADO / max(im.size)
            im = im.resize((max(1, round(im.width * esc)), max(1, round(im.height * esc))), Image.LANCZOS)
            destino = SAIDA / f'asteroide-{k}.webp'
            im.save(destino, quality=90, method=6, alpha_quality=100)
            print(f'asteroide-{k}.webp: {im.size} -> {destino.stat().st_size} bytes')
            # a versão pequena (256 px) que a galáxia usa de longe, como em todas as peças dela
            esc = MINI / max(im.size)
            mini = im.resize((max(1, round(im.width * esc)), max(1, round(im.height * esc))), Image.LANCZOS)
            (SAIDA / 'mini').mkdir(exist_ok=True)
            mini.save(SAIDA / 'mini' / f'asteroide-{k}.webp', quality=88, method=6, alpha_quality=100)
            k += 1


if __name__ == '__main__':
    main()
