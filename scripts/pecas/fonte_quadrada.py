# Original do GPT (fundo preto, resolução cheia) -> fonte quadrada para o Grok Imagine + imagem parada transparente +
# máscara do corpo para o vídeo, os três com o MESMO enquadramento (o loop e a imagem parada trocam sem pulo).
# Uso: python scripts/pecas/fonte_quadrada.py <original> <peca> [--disco cx,cy,r | --sem-disco cx,cy,r] [--lado-parada 560]
#   grava apps/painel/public/painel/galaxia/fontes/<peca>.jpg (1080 px), apps/painel/public/painel/galaxia/<peca>.webp
#   e <peca>-corpo.png ao lado do original (máscara para o 5º argumento do scripts/pecas/alfa.sh).
#   --disco: folha com várias peças; fica só o disco (ex.: a lua). --sem-disco: apaga o disco e fica o resto.
# Alfa = maior entre o corpo sólido (o objeto fechado, sem deixar estrela passar pelo casco) e o canal mais claro do
# pixel (o brilho se apaga suave); a cor é dividida pelo alfa só onde é brilho. Mesma conta do alfa.sh com máscara.
import argparse
from collections import deque
import pathlib

from PIL import Image, ImageChops, ImageDraw, ImageFilter

ap = argparse.ArgumentParser()
ap.add_argument('original')
ap.add_argument('peca')
ap.add_argument('--disco')
ap.add_argument('--sem-disco')
ap.add_argument('--lado-parada', type=int, default=560)
ap.add_argument('--lado-fonte', type=int, default=1080)
ap.add_argument('--ocupa', type=float, default=0.84)
ap.add_argument('--pasta', default='galaxia', help='subpasta de apps/painel/public/painel (galaxia, distilla...)')
a = ap.parse_args()
G = pathlib.Path(__file__).resolve().parents[2] / 'apps/painel/public/painel' / a.pasta
LIMIAR, MINIMO = 14, 3
CORPO = 5  # o fundo do original é preto puro (0 a 3); a sombra do casco fica acima disso

im = Image.open(a.original).convert('RGB')
if a.disco or a.sem_disco:
    cx, cy, r = (float(v) for v in (a.disco or a.sem_disco).split(','))
    disco = Image.new('L', im.size, 0)
    folga = 1.06 if a.disco else 1.04
    ImageDraw.Draw(disco).ellipse((cx - r * folga, cy - r * folga, cx + r * folga, cy + r * folga), fill=255)
    if a.sem_disco:
        disco = ImageChops.invert(disco)
    im = Image.composite(im, Image.new('RGB', im.size, (0, 0, 0)), disco.filter(ImageFilter.GaussianBlur(3)))



def sem_fragmentos(img, minimo=0.03):
    """Tira fragmentos soltos (lasca de peça vizinha, borda de outra peça, poeira) menores que 3% do objeto principal."""
    escala = 300 / max(img.size)
    p = img.convert('L').resize((round(img.width * escala), round(img.height * escala)))
    p = p.point(lambda v: 255 if v > CORPO else 0).filter(ImageFilter.MaxFilter(3))
    w2, h2 = p.size
    q = p.load()
    rotulo, tamanhos = {}, []
    for y in range(h2):
        for x in range(w2):
            if q[x, y] and (x, y) not in rotulo:
                fila, n = deque([(x, y)]), 0
                rotulo[(x, y)] = len(tamanhos)
                while fila:
                    cx_, cy_ = fila.popleft()
                    n += 1
                    for v in ((cx_ + 1, cy_), (cx_ - 1, cy_), (cx_, cy_ + 1), (cx_, cy_ - 1)):
                        if 0 <= v[0] < w2 and 0 <= v[1] < h2 and q[v] and v not in rotulo:
                            rotulo[v] = len(tamanhos)
                            fila.append(v)
                tamanhos.append(n)
    fica = {i for i, n in enumerate(tamanhos) if n >= minimo * max(tamanhos)}
    m = Image.new('L', (w2, h2), 0)
    mp = m.load()
    for (x, y), i in rotulo.items():
        if i in fica:
            mp[x, y] = 255
    m = m.filter(ImageFilter.MaxFilter(5)).resize(img.size, Image.BILINEAR)
    print(f'  fragmentos: {len(tamanhos)} achados, {len(tamanhos) - len(fica)} tirados')
    return Image.composite(img, Image.new('RGB', img.size, (0, 0, 0)), m)


im = sem_fragmentos(im)
cinza = im.convert('L')
w, h = im.size
px = cinza.load()
cols =[sum(1 for y in range(0, h, 2) if px[x, y] > LIMIAR) for x in range(w)]
rows = [sum(1 for x in range(0, w, 2) if px[x, y] > LIMIAR) for y in range(h)]
xs = [x for x, n in enumerate(cols) if n >= MINIMO]
ys = [y for y, n in enumerate(rows) if n >= MINIMO]
x0, x1, y0, y1 = xs[0], xs[-1] + 1, ys[0], ys[-1] + 1
lado = round(max(x1 - x0, y1 - y0) / a.ocupa)
quadro = Image.new('RGB', (lado, lado), (0, 0, 0))
quadro.paste(im.crop((x0, y0, x1, y1)), (round(lado / 2 - (x1 - x0) / 2), round(lado / 2 - (y1 - y0) / 2)))

fonte = quadro.resize((a.lado_fonte, a.lado_fonte), Image.LANCZOS)
(G / 'fontes').mkdir(parents=True, exist_ok=True)
fonte.save(G / 'fontes' / f'{a.peca}.jpg', quality=93)


def corpo(img, encolhe):
    """Objeto fechado: pixels acesos, furinhos escuros do casco fechados, borda recolhida e suavizada."""
    k = max(3, round(img.width / 150)) | 1
    m = img.convert('L').point(lambda v: 255 if v > CORPO else 0)
    m = m.filter(ImageFilter.MaxFilter(k)).filter(ImageFilter.MinFilter(k))
    e = max(1, round(img.width * encolhe)) * 2 + 1
    return m.filter(ImageFilter.MinFilter(min(e, 61))).filter(ImageFilter.GaussianBlur(max(1, img.width / 500)))


# máscara do vídeo: recolhida 1,5% (a peça pode respirar uns pixels no loop sem deixar sombra preta)
corpo(fonte, 0.015).save(pathlib.Path(a.original).with_name(f'{a.peca}-corpo.png'))

parada = quadro.resize((a.lado_parada, a.lado_parada), Image.LANCZOS)
solido = corpo(parada, 0.003).load()
r, g, b = (c.load() for c in parada.split())
saida = Image.new('RGBA', parada.size)
sp = saida.load()
for y in range(parada.height):
    for x in range(parada.width):
        alfa = max(solido[x, y], r[x, y], g[x, y], b[x, y])
        if alfa < 10:
            sp[x, y] = (0, 0, 0, 0)
        else:
            k = 255 / alfa
            sp[x, y] = (min(255, round(r[x, y] * k)), min(255, round(g[x, y] * k)), min(255, round(b[x, y] * k)), alfa)
saida.save(G / f'{a.peca}.webp', quality=90, method=6)
print(f'{a.peca}: objeto {x1 - x0}x{y1 - y0}; fonte {a.lado_fonte}px; parada {a.lado_parada}px '
      f'({(G / (a.peca + ".webp")).stat().st_size} bytes); corpo {a.peca}-corpo.png')
