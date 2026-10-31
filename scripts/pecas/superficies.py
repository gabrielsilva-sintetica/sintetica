# Superfícies de planeta (a visão orbital que se abre quando o planeta enche a tela): originais do Gemini Pro (2048 px) -> WebP.
# Uso (da raiz do repositório):  python -X utf8 -I scripts/pecas/superficies.py
# Sem alfa: a tela recorta a imagem num círculo (clipPath), então não há moldura nem quadrado preto. Cada imagem vira
# superficie-N.webp (1536 px, qualidade 80), hd/superficie-N.webp (2048 px, para o zoom máximo) e mini/superficie-N.webp (256 px). Conferir sempre num círculo (--previa).
# Entrada: C:\dev\_painel_assets_originais\galaxia\superficies\superficie-N.jpg ; saída: apps/painel/public/painel/galaxia/
import os
import pathlib
import sys

from PIL import Image, ImageDraw

RAIZ = pathlib.Path(__file__).resolve().parents[2]
ORIG = pathlib.Path(os.environ.get('GALAXIA_ORIGINAIS', r'C:\dev\_painel_assets_originais\galaxia')) / 'superficies'
SAIDA = RAIZ / 'apps/painel/public/painel/galaxia'
LADO, HD, MINI = 1536, 2048, 256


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


if __name__ == '__main__':
    main()
