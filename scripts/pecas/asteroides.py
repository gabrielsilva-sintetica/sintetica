# Peças do cinturão da galáxia: folha 3x3 de asteroides do Gemini Pro (2048 px, fundo preto) -> 9 WebP com ALFA de verdade.
# Uso (da raiz do repositório):  python -X utf8 -I scripts/pecas/asteroides.py
# Método: a rocha é escura, então o alfa por luminância a deixaria translúcida; aqui o alfa é a SILHUETA da peça (fundo
# preto puro: tudo que passa do piso, mais o que a rocha fecha: o fundo é achado por inundação a partir do canto, em 1/4
# da resolução e com fechamento, então buraco ou rachadura escura dentro da rocha fica opaco), recuada 1 px e suavizada (sem franja preta). Cada célula da grade vira uma peça, cortada na caixa dela.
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
FECHA = 9  # raio do fechamento das rachaduras (px da folha de 2048): rochas partidas, da última linha
FECHA_FINO = 3  # nas outras linhas (rochas inteiras e aglomerados) o vão entre pedras vizinhas precisa ficar aberto


def dilatar(m, r):
    """Dilatação quadrada de raio r com deslocamentos (numpy puro: o filtro de máximo do PIL é lento nesse tamanho)."""
    out = m.copy()
    for eixo in (0, 1):
        base = out.copy()
        for d in range(1, r + 1):
            for sinal in (1, -1):
                desl = np.roll(base, sinal * d, axis=eixo)
                out |= desl
    return out


def silhueta(celula, fecha=FECHA):
    """Silhueta da peça: a rocha (acima do piso) mais as rachaduras e os buracos escuros que ficam por dentro dela.
    O fundo de verdade é só o fundo LARGO ligado ao canto (a mais de `fecha` px da rocha, achado por inundação), devolvido
    ao tamanho original; rachadura fina que vai até a borda não é fundo largo, então fica opaca, e o vão entre duas
    pedras de um aglomerado, que é largo, continua transparente."""
    lum = np.asarray(celula.convert('RGB')).max(axis=2)
    rocha = lum > PISO
    largo = ~dilatar(rocha, fecha)  # pontos a mais de FECHA px de qualquer rocha
    img = Image.fromarray((largo * 255).astype(np.uint8)).copy()  # cópia: a imagem de fromarray não aceita floodfill
    ImageDraw.floodfill(img, (0, 0), 128)  # o fundo largo ligado ao canto vira 128
    fundo = dilatar(np.asarray(img) == 128, fecha)
    return Image.fromarray((rocha | ~fundo).astype(np.uint8) * 255)


def main():
    folha = Image.open(ENTRADA).convert('RGB')
    n = 3
    passo = folha.width // n
    SAIDA.mkdir(parents=True, exist_ok=True)
    k = 1
    for j in range(n):
        for i in range(n):
            cel = folha.crop((i * passo, j * passo, (i + 1) * passo, (j + 1) * passo))
            m = silhueta(cel, FECHA if j == n - 1 else FECHA_FINO)
            caixa = m.getbbox()
            if not caixa:
                continue
            marg = 6
            caixa = (max(0, caixa[0] - marg), max(0, caixa[1] - marg), min(passo, caixa[2] + marg), min(passo, caixa[3] + marg))
            m = m.crop(caixa).filter(ImageFilter.GaussianBlur(1.2))
            cor = cel.crop(caixa)
            # a cor das bordas vem das vizinhas de dentro (sem puxar o preto do fundo para a franja)
            cor_arr = np.asarray(cor).astype(np.float32)
            a = np.asarray(m).astype(np.float32) / 255.0
            dentro = np.asarray(m) > 250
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
