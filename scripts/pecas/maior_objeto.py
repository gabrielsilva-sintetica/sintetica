# Mantém só o maior objeto de uma peça (tira lascas de peças vizinhas que vieram no recorte da folha do GPT).
# Uso: python scripts/pecas/maior_objeto.py <entrada.webp|.jpg> [saida] [--mascara mascara.png --lado 560 --folga 24]
#   WebP/PNG com alfa: zera o alfa fora do maior objeto. JPG (fonte de fundo preto): pinta de preto fora dele.
#   --mascara grava a máscara (branco = objeto, com folga para o brilho) no lado pedido, para limpar o vídeo no alfa.sh.
import argparse
from collections import deque

from PIL import Image, ImageFilter

ap = argparse.ArgumentParser()
ap.add_argument('entrada')
ap.add_argument('saida', nargs='?')
ap.add_argument('--mascara')
ap.add_argument('--lado', type=int, default=560)
ap.add_argument('--folga', type=int, default=24)
a = ap.parse_args()

im = Image.open(a.entrada)
tem_alfa = im.mode in ('RGBA', 'LA') or 'transparency' in im.info
base = im.convert('RGBA').getchannel('A') if tem_alfa else im.convert('L')
w, h = base.size
px = base.load()
limiar = 15 if tem_alfa else 25

rotulo = [[0] * w for _ in range(h)]
tamanhos = {}
atual = 0
for y in range(h):
    for x in range(w):
        if px[x, y] > limiar and not rotulo[y][x]:
            atual += 1
            fila, n = deque([(x, y)]), 0
            rotulo[y][x] = atual
            while fila:
                cx, cy = fila.popleft()
                n += 1
                for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                    if 0 <= nx < w and 0 <= ny < h and not rotulo[ny][nx] and px[nx, ny] > limiar:
                        rotulo[ny][nx] = atual
                        fila.append((nx, ny))
            tamanhos[atual] = n
maior = max(tamanhos, key=tamanhos.get)

# objeto = maior componente + tudo que está dentro do contorno dele (furos e brilho fraco perto)
masc = Image.new('L', (w, h), 0)
mp = masc.load()
for y in range(h):
    for x in range(w):
        if rotulo[y][x] == maior:
            mp[x, y] = 255
raio = max(1, round(a.folga * w / a.lado)) | 1
masc_folga = masc.filter(ImageFilter.MaxFilter(min(raio, 63) | 1)) if raio > 1 else masc
removidos = sum(n for k, n in tamanhos.items() if k != maior)
print(f'{a.entrada}: {len(tamanhos)} objetos, mantido {tamanhos[maior]} px, removidos {removidos} px')

if a.saida:
    if tem_alfa:
        rgba = im.convert('RGBA')
        alfa = Image.composite(rgba.getchannel('A'), Image.new('L', (w, h), 0), masc_folga)
        rgba.putalpha(alfa)
        rgba.save(a.saida, quality=92) if a.saida.endswith('.webp') else rgba.save(a.saida)
    else:
        rgb = im.convert('RGB')
        Image.composite(rgb, Image.new('RGB', (w, h), (0, 0, 0)), masc_folga).save(a.saida, quality=95)
if a.mascara:
    masc_folga.resize((a.lado, a.lado), Image.LANCZOS).save(a.mascara)
