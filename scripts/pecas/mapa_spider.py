# Peças do mapa do Spider: originais do Gemini Pro (2048 px, fundo preto) -> WebP com ALFA de verdade, sem quadrado preto.
# Uso (da raiz do repositório):  python -X utf8 -I scripts/pecas/mapa_spider.py
# Método: o fundo é preto puro e a luz é aditiva, então alfa = maior canal (com um piso que mata o ruído do JPEG) e
# cor = rgb / alfa. Compondo a peça por cima de um fundo escuro ela fica igual ao original, e por cima de qualquer coisa
# não deixa moldura. O corpo da aranha é opaco (metal escuro dentro não pode furar): máscara = cápsula do corpo ∩
# silhueta dilatada.
# Entradas: C:\dev\_painel_assets_originais\spider\{teia,mapa}\ ; saída: apps/painel/public/painel/spider/mapa/.
import os
import pathlib

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

RAIZ = pathlib.Path(__file__).resolve().parents[2]
ORIG = pathlib.Path(os.environ.get('SPIDER_ORIGINAIS_BASE', r'C:\dev\_painel_assets_originais\spider'))
SAIDA = RAIZ / 'apps/painel/public/painel/spider/mapa'
SAIDA.mkdir(parents=True, exist_ok=True)


def com_alfa(im, piso=9, gama=0.85):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    m = a.max(axis=2)
    alfa = np.clip((m - piso) / (255.0 - piso), 0, 1) ** gama
    cor = a / np.maximum(m[..., None], 1) * 255.0  # cor normalizada: o maior canal vai a 255 e o alfa leva a intensidade
    out = np.dstack([np.clip(cor, 0, 255), alfa * 255.0]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


def salvar(im, nome, lado=None, q=92):
    if lado and im.width != lado:
        im = im.resize((lado, round(im.height * lado / im.width)), Image.LANCZOS)
    destino = SAIDA / nome
    im.save(destino, quality=q, method=6, alpha_quality=100)
    print(f'{nome}: {im.size} -> {destino.stat().st_size} bytes')


def abrir(pasta, base):
    for e in ('.png', '.jpg', '.jpeg', '.webp'):
        p = ORIG / pasta / (base + e)
        if p.exists():
            return Image.open(p).convert('RGB')
    print(f'{base}: falta')
    return None


def corpo_da_aranha(im):
    F = im.width
    x0, x1, y0, y1 = int(.375 * F), int(.625 * F), int(.235 * F), int(.865 * F)
    c = im.crop((x0, y0, x1, y1))
    w, h = c.size
    capsula = Image.new('L', (w, h), 0)
    d = ImageDraw.Draw(capsula)
    hw = .108 * F
    d.rounded_rectangle((w / 2 - hw, int(.02 * h), w / 2 + hw, int(.98 * h)), radius=int(hw * .9), fill=255)
    lum = np.asarray(c).max(axis=2)
    silhueta = Image.fromarray(((lum > 22) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.MinFilter(7))
    mascara = Image.fromarray(np.minimum(np.asarray(capsula), np.asarray(silhueta))).filter(ImageFilter.GaussianBlur(F * .0028))
    c = c.copy()
    c.putalpha(mascara)
    return c


if __name__ == '__main__':
    for no in ('no-sol', 'no-diretor', 'no-gerente', 'no-industria', 'no-worker'):
        im = abrir('teia', no)
        if im:
            salvar(com_alfa(im), f'{no}.webp', 1024, q=88)
    for placa in ('placa-empresa', 'placa-projeto', 'placa-frota'):
        im = abrir('mapa', placa)
        if im:
            salvar(com_alfa(im, piso=7), f'{placa}.webp', 1280, q=78)
    topo = abrir('mapa', 'aranha-topo')
    if topo:
        salvar(com_alfa(topo, piso=12), 'aranha-topo.webp', 1024)
        salvar(corpo_da_aranha(topo), 'aranha-corpo.webp', 384)
