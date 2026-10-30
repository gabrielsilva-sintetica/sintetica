# Logo do projeto -> máscara branca em fundo transparente (512 px, centrada, folga de 8%) para a galáxia gravar no
# planeta do projeto (filtro de relevo do SVG em GalaxiaDaFrota.tsx). Uso:
#   python scripts/pecas/marca_do_projeto.py <slug> <arquivo> <modo> [recorte x0,y0,x1,y1 em fração]
#   modos: alfa (o desenho é o canal alfa), claro (desenho claro sobre fundo escuro), escuro (desenho escuro sobre claro)
#   grava apps/painel/public/painel/projetos/<slug>.png; o slug entra em LOGO_DO_PROJETO (features/agentes/frota/galaxia.ts).
#   slug "sintetica" sem arquivo desenha o monograma oficial (docs/marca/vega-monograma.svg).
import pathlib
import sys

from PIL import Image, ImageDraw, ImageOps

RAIZ = pathlib.Path(__file__).resolve().parents[2]
SAIDA = RAIZ / 'apps/painel/public/painel/projetos'
LADO = 512


def monograma() -> Image.Image:
    m = Image.new('L', (900, 900), 0)
    d = ImageDraw.Draw(m)
    for x1, y1, x2, y2 in [(403, 394, 850, 394), (573.2, 466.7, 374.8, 840.3), (680.1, 467.1, 879.9, 839.9), (627, 568, 627, 846)]:
        d.line([(x1 - 177, y1 - 170), (x2 - 177, y2 - 170)], fill=255, width=56)
        for x, y in ((x1 - 177, y1 - 170), (x2 - 177, y2 - 170)):
            d.ellipse((x - 28, y - 28, x + 28, y + 28), fill=255)
    return m


def mascara(arquivo: str, modo: str, recorte: str | None) -> Image.Image:
    im = Image.open(arquivo).convert('RGBA')
    if recorte:
        x0, y0, x1, y1 = (float(v) for v in recorte.split(','))
        im = im.crop((int(x0 * im.width), int(y0 * im.height), int(x1 * im.width), int(y1 * im.height)))
    if modo == 'alfa':
        return im.getchannel('A')
    cinza = ImageOps.grayscale(im.convert('RGB'))
    if modo == 'escuro':
        cinza = ImageOps.invert(cinza)
    fundo = sorted(cinza.getdata())[len(cinza.getdata()) // 10]  # o fundo é o tom mais comum entre os escuros
    return cinza.point(lambda v: 0 if v <= fundo + 18 else min(255, int((v - fundo - 18) * 2.2)))


def main() -> None:
    slug = sys.argv[1]
    m = monograma() if slug == 'sintetica' and len(sys.argv) < 3 else mascara(sys.argv[2], sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else None)
    caixa = m.point(lambda v: 255 if v > 40 else 0).getbbox()
    m = m.crop(caixa)
    escala = (LADO * 0.84) / max(m.size)
    m = m.resize((max(1, round(m.width * escala)), max(1, round(m.height * escala))), Image.LANCZOS)
    saida = Image.new('RGBA', (LADO, LADO), (255, 255, 255, 0))
    branco = Image.new('RGBA', m.size, (255, 255, 255, 255))
    branco.putalpha(m)
    saida.alpha_composite(branco, ((LADO - m.width) // 2, (LADO - m.height) // 2))
    SAIDA.mkdir(parents=True, exist_ok=True)
    saida.save(SAIDA / f'{slug}.png', optimize=True)
    print(f'{slug}: {m.size} -> {SAIDA / (slug + ".png")}')


if __name__ == '__main__':
    main()
