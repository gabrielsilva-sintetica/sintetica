# Máscara do corpo (5º argumento do scripts/pecas/alfa.sh) com o MESMO enquadramento da imagem original, sem recortar.
# Serve para loops que animam a imagem inteira (Wan i2v): o vídeo sai com o quadro da original, então a máscara também.
# Mesma conta do corpo() de fonte_quadrada.py: pixels acesos, furinhos do casco fechados, borda recolhida e suavizada.
# Uso: python scripts/pecas/corpo_mascara.py <original> <saida-corpo.png> [lado em px, padrão 704] [encolhe, padrão 0.015]
import sys

from PIL import Image, ImageFilter

CORPO = 5  # o fundo do original é preto puro (0 a 3); a sombra do casco fica acima disso
orig, saida = sys.argv[1], sys.argv[2]
lado = int(sys.argv[3]) if len(sys.argv) > 3 else 704
encolhe = float(sys.argv[4]) if len(sys.argv) > 4 else 0.015
img = Image.open(orig).convert('RGB').resize((lado, lado), Image.LANCZOS)
k = max(3, round(img.width / 150)) | 1
m = img.convert('L').point(lambda v: 255 if v > CORPO else 0)
m = m.filter(ImageFilter.MaxFilter(k)).filter(ImageFilter.MinFilter(k))
e = max(1, round(img.width * encolhe)) * 2 + 1
m = m.filter(ImageFilter.MinFilter(min(e, 61))).filter(ImageFilter.GaussianBlur(max(1, img.width / 500)))
m.save(saida)
print(f'{saida}: {lado}px')
