# Peça da pílula da trilha (ControleDaTrilha no cabeçalho): original do Gemini (upscaled, fundo preto) -> 512x128 (e 1024x256 @2x) com ALFA real.
# Uso (da raiz do repositório):  python -X utf8 -I scripts/pecas/pilula_trilha.py [caminho_original]
# Método (mesma família de viagem.py e universo.py): fundo externo 100% transparente (alfa = 0 fora da silhueta da cápsula),
# vidro fumê translúcido no interior e luz aditiva na borda especular HUD + 5 barras internas do equalizador (alfa = maior canal
# com piso contra ruído de JPEG e cor normalizada rgb / alfa, permitindo tingimento por --cor-da-area no CSS).
# Entradas: C:\dev\_painel_assets_originais\som\pilula\pilula-gemini-upscale.jpg (ou assets-src/som/pilula-original.jpg)
# Saída: apps/painel/public/painel/som/pilula/{pilula.webp,pilula.png,pilula-2x.webp}.
import os
import pathlib
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

RAIZ = pathlib.Path(__file__).resolve().parents[2]
ORIG_PADRAO = pathlib.Path(os.environ.get('SOM_PILULA_ORIGINAIS', r'C:\dev\_painel_assets_originais\som\pilula'))
SAIDA = RAIZ / 'apps/painel/public/painel/som/pilula'
SAIDA.mkdir(parents=True, exist_ok=True)


def localizar_original() -> pathlib.Path | None:
    if len(sys.argv) > 1:
        p = pathlib.Path(sys.argv[1])
        if p.exists():
            return p
    candidatos = [
        ORIG_PADRAO / 'pilula-gemini-upscale.jpg',
        ORIG_PADRAO / 'pilula-original.jpg',
        RAIZ / 'assets-src/som/pilula-gemini-upscale.jpg',
        RAIZ / 'assets-src/som/pilula-original.jpg',
    ]
    for c in candidatos:
        if c.exists():
            return c
    return None


def reenquadrar_4x1(im: Image.Image) -> Image.Image:
    """Recorta a cápsula e expande apenas o tubo central de vidro para a proporção exata 4:1 (512x128),
    preservando as calotas semicirculares e as 5 barras do equalizador sem distorção."""
    a = np.asarray(im.convert('RGB'))
    m = a.max(axis=2)
    ys, xs = np.where(m > 15)
    x0, x1 = int(xs.min()), int(xs.max())
    y0, y1 = int(ys.min()), int(ys.max())
    # Margem de segurança de 4px para não cortar o brilho especular da borda
    pad = 4
    x0 = max(0, x0 - pad)
    x1 = min(im.width - 1, x1 + pad)
    y0 = max(0, y0 - pad)
    y1 = min(im.height - 1, y1 + pad)

    recorte = im.crop((x0, y0, x1 + 1, y1 + 1))
    w, h = recorte.size
    alvo_w = h * 4
    if w >= alvo_w:
        return recorte.resize((alvo_w, h), Image.LANCZOS)

    # Calota esquerda (0..22% da largura), câmara central de vidro (22%..60%), câmara das 5 barras + calota direita (60%..100%)
    corte_esq = int(round(w * 0.22))
    corte_dir = int(round(w * 0.60))
    esq = recorte.crop((0, 0, corte_esq, h))
    meio = recorte.crop((corte_esq, 0, corte_dir, h))
    dir_barras = recorte.crop((corte_dir, 0, w, h))

    novo_meio_w = alvo_w - esq.width - dir_barras.width
    meio_expandido = meio.resize((novo_meio_w, h), Image.LANCZOS)

    montado = Image.new('RGB', (alvo_w, h), (0, 0, 0))
    montado.paste(esq, (0, 0))
    montado.paste(meio_expandido, (esq.width, 0))
    montado.paste(dir_barras, (esq.width + novo_meio_w, 0))
    return montado


def com_alfa_pilula(im: Image.Image, piso: float = 8.0, gama: float = 0.85) -> Image.Image:
    """Extrai o alfa real: 0 fora da silhueta da cápsula, vidro fumê translúcido no interior
    e opacidade plena na borda especular HUD e nas 5 barras internas do equalizador."""
    rgb = np.asarray(im.convert('RGB')).astype(np.float32)
    h, w, _ = rgb.shape
    m = rgb.max(axis=2)

    # Silhueta exata da cápsula (stadium pill) combinada com a detecção de borda real da peça
    escala = 2
    mascara_im = Image.new('L', (w * escala, h * escala), 0)
    draw = ImageDraw.Draw(mascara_im)
    margem_x = int(round(w * 0.004 * escala))
    margem_y = int(round(h * 0.018 * escala))
    raio = (h * escala - 2 * margem_y) // 2
    draw.rounded_rectangle(
        (margem_x, margem_y, w * escala - 1 - margem_x, h * escala - 1 - margem_y),
        radius=raio,
        fill=255,
    )
    mascara_im = mascara_im.resize((w, h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.0))
    silhueta = np.asarray(mascara_im).astype(np.float32) / 255.0

    # Intensidade luminosa (borda especular, microcircuitos HUD e 5 barras do equalizador)
    luz = np.clip((m - piso) / (255.0 - piso), 0.0, 1.0) ** gama

    # No interior da cápsula o vidro fumê tem alfa base 0.74 (garante leitura AA e profundidade de vidro escuro)
    # e sobe até 1.0 nos reflexos da borda e nas 5 barras; fora da silhueta o alfa cai a 0 puro.
    alfa_interno = 0.74 + 0.26 * luz
    alfa_total = np.clip(silhueta * alfa_interno, 0.0, 1.0)

    # Despré-multiplica apenas na borda externa da silhueta para não deixar halo escuro nos cantos arredondados
    cor_base = rgb / np.maximum(silhueta[..., None], 0.15)
    cor_base = np.clip(cor_base, 0.0, 255.0)

    # Neutraliza suavemente o matiz das barras/reflexos para cristalino-prata, deixando --cor-da-area dar o tom no CSS
    lum = (0.299 * cor_base[..., 0] + 0.587 * cor_base[..., 1] + 0.114 * cor_base[..., 2])[..., None]
    fator_neutro = (luz ** 0.8)[..., None] * 0.65
    cor_final = cor_base * (1.0 - fator_neutro) + lum * fator_neutro

    out = np.dstack([np.clip(cor_final, 0, 255), np.clip(alfa_total * 255.0, 0, 255)]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


def com_alfa_luz(im: Image.Image, piso: float = 10.0, gama: float = 0.85) -> Image.Image:
    """Camada puramente aditiva (borda especular HUD + circuitos + 5 barras internas) para tingimento por --cor-da-area."""
    rgb = np.asarray(im.convert('RGB')).astype(np.float32)
    m = rgb.max(axis=2)
    alfa = np.clip((m - piso) / (255.0 - piso), 0.0, 1.0) ** gama
    branco = np.full_like(rgb, 255.0)
    out = np.dstack([branco, np.clip(alfa * 255.0, 0, 255)]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


def gerar() -> None:
    origem = localizar_original()
    if not origem:
        print('pilula: arquivo original não encontrado')
        sys.exit(1)

    bruto = Image.open(origem)
    enquadrado = reenquadrar_4x1(bruto)
    rgba_alta = com_alfa_pilula(enquadrado)
    luz_alta = com_alfa_luz(enquadrado)

    # 512x128 oficial (pedido TRI item 3) + PNG RGBA + 1024x256 (@2x retina) + máscara aditiva de luz (512x128)
    im_512 = rgba_alta.resize((512, 128), Image.LANCZOS)
    im_1024 = rgba_alta.resize((1024, 256), Image.LANCZOS)
    im_luz = luz_alta.resize((512, 128), Image.LANCZOS)

    webp_512 = SAIDA / 'pilula.webp'
    png_512 = SAIDA / 'pilula.png'
    webp_1024 = SAIDA / 'pilula-2x.webp'
    webp_luz = SAIDA / 'pilula-luz.webp'

    im_512.save(webp_512, quality=92, method=6, alpha_quality=100)
    im_512.save(png_512, optimize=True)
    im_1024.save(webp_1024, quality=90, method=6, alpha_quality=100)
    im_luz.save(webp_luz, quality=90, method=6, alpha_quality=100)

    print(f'pilula.webp: {im_512.size} {im_512.mode} -> {webp_512.stat().st_size} bytes')
    print(f'pilula.png: {im_512.size} {im_512.mode} -> {png_512.stat().st_size} bytes')
    print(f'pilula-2x.webp: {im_1024.size} {im_1024.mode} -> {webp_1024.stat().st_size} bytes')
    print(f'pilula-luz.webp: {im_luz.size} {im_luz.mode} -> {webp_luz.stat().st_size} bytes')


if __name__ == '__main__':
    gerar()
