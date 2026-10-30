"""Folha de referência da marca do Vega para mandar ao gerador de imagem (GPT, Gemini, Grok) junto com o pedido.

Desenha, com a geometria oficial (docs/marca/vega-monograma.svg e vega-mascara.svg), o monograma, a máscara, o corte
sozinho, as três marcas lado a lado em luz e a paleta, num fundo preto. Saída: docs/marca/brandbook-referencia.png.
Uso: python scripts/pecas/brandbook.py
"""
import pathlib
from PIL import Image, ImageDraw, ImageFilter, ImageFont

RAIZ = pathlib.Path(__file__).resolve().parents[2]
SAIDA = RAIZ / 'docs' / 'marca' / 'brandbook-referencia.png'

BRANCO = (244, 243, 240)
LILAS = (192, 132, 252)
VIOLETA = (124, 58, 237)
LAVANDA = (233, 213, 255)
CORTE = (177, 170, 228)
PRETO = (3, 3, 5)

MONOGRAMA = [((403, 394), (850, 394)), ((573.2, 466.7), (374.8, 840.3)), ((680.1, 467.1), (879.9, 839.9)), ((627, 568), (627, 846))]


def linha(d: ImageDraw.ImageDraw, a, b, cor, larg):
    d.line([a, b], fill=cor, width=int(larg))
    r = larg / 2
    for x, y in (a, b):
        d.ellipse([x - r, y - r, x + r, y + r], fill=cor)


def monograma(lado: int, cor=BRANCO, brilho=True) -> Image.Image:
    im = Image.new('RGBA', (lado, lado), (0, 0, 0, 0))
    esc = lado / 900
    pts = [(((x1 - 177) * esc, (y1 - 170) * esc), ((x2 - 177) * esc, (y2 - 170) * esc)) for (x1, y1), (x2, y2) in MONOGRAMA]
    if brilho:
        halo = Image.new('RGBA', im.size, (0, 0, 0, 0))
        dh = ImageDraw.Draw(halo)
        for a, b in pts:
            linha(dh, a, b, LILAS + (200,), 90 * esc)
        im = Image.alpha_composite(im, halo.filter(ImageFilter.GaussianBlur(lado * 0.03)))
    d = ImageDraw.Draw(im)
    for a, b in pts:
        linha(d, a, b, cor + (255,), 56 * esc)
    return im


def mascara(lado: int, so_corte=False) -> Image.Image:
    im = Image.new('RGBA', (lado, lado), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    e = lado / 120
    if not so_corte:
        # contorno: as 4 curvas de Bézier do path oficial, amostradas
        curvas = [((60, 18), (84, 18), (92, 42), (92, 60)), ((92, 60), (92, 82), (76, 98), (60, 102)),
                  ((60, 102), (44, 98), (28, 82), (28, 60)), ((28, 60), (28, 42), (36, 18), (60, 18))]
        pts = []
        for p0, p1, p2, p3 in curvas:
            for k in range(25):
                t = k / 24
                u = 1 - t
                x = u**3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t**3 * p3[0]
                y = u**3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t**3 * p3[1]
                pts.append((x * e, y * e))
        d.line(pts + [pts[0]], fill=BRANCO + (255,), width=int(7 * e), joint='curve')
        linha(d, (42 * e, 52 * e), (52 * e, 53 * e), BRANCO + (255,), 5.5 * e)
        linha(d, (68 * e, 53 * e), (78 * e, 52 * e), BRANCO + (255,), 5.5 * e)
    linha(d, (62 * e, 36 * e), (78 * e, 68 * e), CORTE + (255,), 7 * e)
    return im


def main():
    W, H = 1600, 1000
    folha = Image.new('RGBA', (W, H), PRETO + (255,))
    d = ImageDraw.Draw(folha)
    try:
        f_titulo = ImageFont.truetype('arialbd.ttf', 34)
        f = ImageFont.truetype('arial.ttf', 22)
    except OSError:
        f_titulo = f = ImageFont.load_default()
    d.text((60, 40), 'VEGA — referência de marca (use estas formas exatas)', font=f_titulo, fill=BRANCO)
    blocos = [
        ('1. Monograma (barra, duas pernas, haste)', monograma(380)),
        ('2. Máscara (contorno, olhos, corte lilás)', mascara(380)),
        ('3. O corte (traço diagonal lilás)', mascara(380, so_corte=True)),
    ]
    for i, (rot, im) in enumerate(blocos):
        x = 60 + i * 510
        folha.alpha_composite(im, (x + 40, 140))
        d.text((x, 560), rot, font=f, fill=LAVANDA)
    # paleta
    for i, (nome, cor) in enumerate([('preto #030305', PRETO), ('violeta #7C3AED', VIOLETA), ('lilás #C084FC', LILAS), ('lavanda #E9D5FF', LAVANDA), ('corte #B1AAE4', CORTE), ('branco #F4F3F0', BRANCO)]):
        x = 60 + i * 250
        d.rounded_rectangle([x, 680, x + 210, 800], radius=14, fill=cor, outline=(60, 60, 70))
        d.text((x, 815), nome, font=f, fill=BRANCO)
    d.text((60, 900), 'Estilo: ilustração 3D cinematográfica, luz violeta, fundo transparente, sem texto na peça gerada.', font=f, fill=(170, 170, 185))
    SAIDA.parent.mkdir(parents=True, exist_ok=True)
    folha.convert('RGB').save(SAIDA, 'PNG', optimize=True)
    print(SAIDA, SAIDA.stat().st_size)


if __name__ == '__main__':
    main()
