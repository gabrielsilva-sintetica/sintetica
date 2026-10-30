"""Máscara do símbolo da Veluna para gravar no planeta: o círculo em três partes que formam o V. Cada parte vira um nível
de alfa (o V escuro em cima é o mais forte) e uma fenda fina separa as partes, para o V aparecer na gravação."""
import numpy as np
from PIL import Image, ImageFilter

ORIG = r'C:/dev/_painel_assets_originais/projetos/veluna-original.png'
SAIDA = r'C:/dev/Sintetica-wt/clientes-crm/apps/painel/public/painel/projetos/veluna.png'

im = Image.open(ORIG).convert('RGB')
w, h = im.size
im = im.crop((int(0.24 * w), int(0.09 * h), int(0.76 * w), int(0.61 * h))).resize((512, 512), Image.LANCZOS)
a = np.asarray(im).astype(float)
REF = {  # cores do símbolo (amostradas do original)
    'v': np.array([67, 28, 110]),       # o V roxo escuro
    'esq': np.array([120, 76, 200]),    # a parte violeta à esquerda
    'dir': np.array([30, 200, 205]),    # a parte turquesa à direita
    'fundo': np.array([246, 243, 238]),
}
nomes = list(REF)
dist = np.stack([np.linalg.norm(a - REF[n], axis=2) for n in nomes])
rotulo = dist.argmin(axis=0)
NIVEL = {'v': 1.0, 'esq': 0.62, 'dir': 0.8, 'fundo': 0.0}
alfa = np.vectorize(lambda i: NIVEL[nomes[i]])(rotulo)
# fenda entre partes: pixel cujo vizinho (raio 4) tem outro rótulo de parte
borda = np.zeros_like(alfa, dtype=bool)
for dx, dy in [(4, 0), (0, 4), (3, 3), (3, -3)]:
    viz = np.roll(np.roll(rotulo, dx, axis=1), dy, axis=0)
    dif = (viz != rotulo) & (rotulo != nomes.index('fundo')) & (viz != nomes.index('fundo'))
    borda |= dif | np.roll(np.roll(dif, -dx, axis=1), -dy, axis=0)
alfa[borda] = 0.0
m = Image.fromarray((alfa * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
out = Image.new('RGBA', (512, 512), (255, 255, 255, 0))
out.putalpha(m)
out.save(SAIDA)
prev = Image.new('RGB', (512, 512), (40, 20, 60))
prev.paste((255, 255, 255), mask=m)
prev.resize((256, 256)).save('veluna-previa.png')
print('ok', {n: int((rotulo == i).sum()) for i, n in enumerate(nomes)})
