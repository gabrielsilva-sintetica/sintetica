# Gera as peças das partes do interior do negócio (L2 da carta comercial: proposta, contrato, contatos, reuniões,
# atividades, passo e whatsapp) em 1024x1024 e 512x512 RGBA WebP + fontes 1080x1080 RGB em fundo preto.
# Combina cascos blindados fotorrealistas da família das estações do porto (recoloridos para gunmetal escuro #11151c,
# violeta #7C3AED/#C084FC e verde-água #5EEAD4) com núcleos holográficos 3D de alta definição no centro de cada módulo.
import math
import pathlib
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

RAIZ = pathlib.Path(__file__).resolve().parents[2]
GALAXIA = RAIZ / 'apps/painel/public/painel/galaxia'
SAIDA = RAIZ / 'apps/painel/public/painel/comercial'
FONTES = SAIDA / 'fontes'
SAIDA.mkdir(parents=True, exist_ok=True)
FONTES.mkdir(parents=True, exist_ok=True)

N = 1024
VIOLETA = (192, 132, 252)   # #C084FC
ROXO = (124, 58, 237)       # #7C3AED
TEAL = (94, 234, 212)       # #5EEAD4
GELO = (238, 246, 255)      # núcleo quente/frio de alta definição


def poligono_reg(cx: float, cy: float, r: float, lados: int, rot_graus: float = 0.0, sch: float = 1.0):
    return [
        (
            cx + math.cos(math.radians(rot_graus + i * 360.0 / lados)) * r,
            cy + math.sin(math.radians(rot_graus + i * 360.0 / lados)) * r * sch,
        )
        for i in range(lados)
    ]


def carregar_casco_fotorrealista(nome_fonte: str, rot: float = 0.0, espelhar: bool = False, matiz_teal: float = 0.5) -> Image.Image:
    """Carrega um casco de estação do acervo, aplica rotação/espelhamento e recoloriza luzes para gunmetal + violeta + verde-água."""
    im = Image.open(GALAXIA / nome_fonte).convert('RGBA').resize((N, N), Image.LANCZOS)
    if espelhar:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    if abs(rot) > 0.1:
        im = im.rotate(rot, resample=Image.BICUBIC, expand=False)

    arr = np.asarray(im, dtype=np.float32)
    rgb = arr[..., :3]
    alfa = arr[..., 3:4] / 255.0

    # Remove qualquer resíduo de borda clara/branca no limite externo do alfa
    m_alfa = Image.fromarray(arr[..., 3].astype(np.uint8), 'L')
    m_erodida = m_alfa.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    alfa_limpo = (np.asarray(m_erodida, dtype=np.float32) / 255.0)[..., None]

    lum = (0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2])[..., None]
    sat = (rgb.max(axis=2) - rgb.min(axis=2))[..., None] / 255.0

    # Mapa espacial para alternar reflexos violeta e verde-água como nas estações do porto
    yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
    dx, dy = (xx - N * 0.5) / (N * 0.5), (yy - N * 0.5) / (N * 0.5)
    onda = (0.5 + 0.5 * np.sin(dx * 3.5 + dy * 2.5))[..., None]
    peso_teal = np.clip(onda * 0.7 + matiz_teal * 0.3, 0.0, 1.0)

    # Casco de metal grafite escuro (#11151c..#3a4250) com luz dura da esquerda
    luz_esq = np.clip(-dx * 0.55 - dy * 0.45 + 0.15, -0.25, 0.85)[..., None]
    metal_r = lum * 0.72 + luz_esq * 28.0
    metal_g = lum * 0.78 + luz_esq * 30.0
    metal_b = lum * 0.94 + luz_esq * 38.0
    metal = np.concatenate([metal_r, metal_g, metal_b], axis=2)

    # Onde há luz colorida/emissiva na peça original (sat alto ou lum alto), recoloriza para violeta + verde-água
    cor_emissiva = (
        peso_teal * np.array(TEAL, dtype=np.float32)
        + (1.0 - peso_teal) * np.array(VIOLETA, dtype=np.float32)
    )
    fator_emissivo = np.clip(sat * 1.45 + np.clip((lum - 165.0) / 90.0, 0.0, 1.0) * 0.65, 0.0, 1.0)
    novo_rgb = metal * (1.0 - fator_emissivo * 0.78) + cor_emissiva * (lum / 210.0) * (fator_emissivo * 0.95)
    novo_rgb = np.clip(novo_rgb, 0.0, 255.0)

    out = np.concatenate([novo_rgb, alfa_limpo * 255.0], axis=2).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


def recortar_silhueta(im: Image.Image, mascara_l: Image.Image) -> Image.Image:
    """Recorta o casco numa silhueta geométrica suave com borda chanfrada iluminada."""
    m_suave = mascara_l.filter(ImageFilter.GaussianBlur(2.0))
    arr = np.asarray(im, dtype=np.float32).copy()
    m_np = (np.asarray(m_suave, dtype=np.float32) / 255.0)[..., None]
    arr[..., 3:4] *= m_np

    # Adiciona aro metálico chanfrado na borda da silhueta
    borda = Image.new('L', (N, N), 0)
    # Diferença morfológica para achar a borda da máscara
    m_dil = mascara_l.filter(ImageFilter.MaxFilter(9))
    m_ero = mascara_l.filter(ImageFilter.MinFilter(9))
    aro_np = (np.asarray(m_dil, dtype=np.float32) - np.asarray(m_ero, dtype=np.float32)) / 255.0
    yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
    luz_aro = np.clip(-(xx - N * 0.5) - (yy - N * 0.5), -N * 0.5, N * 0.5) / (N * 0.5)
    brilho = np.clip(luz_aro * 0.5 + 0.5, 0.15, 1.0)
    arr[..., 0] = np.clip(arr[..., 0] + aro_np * brilho * 55.0, 0, 255)
    arr[..., 1] = np.clip(arr[..., 1] + aro_np * brilho * 65.0, 0, 255)
    arr[..., 2] = np.clip(arr[..., 2] + aro_np * (brilho * 75.0 + (1.0 - brilho) * 65.0), 0, 255)
    return Image.fromarray(arr.astype(np.uint8), 'RGBA')


def preparar_baia_central(im: Image.Image, cx: float, cy: float, rx: float, ry: float, lados: int = 0, rot: float = 0.0) -> Image.Image:
    """Cria uma baia blindada escura e nítida no centro da estação onde o núcleo holográfico 3D da parte brilha."""
    m_baia = Image.new('L', (N, N), 0)
    d = ImageDraw.Draw(m_baia)
    if lados >= 3:
        d.polygon(poligono_reg(cx, cy, rx, lados, rot, ry / rx), fill=255)
    else:
        d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=255)
    m_suave = m_baia.filter(ImageFilter.GaussianBlur(10.0))
    b_np = (np.asarray(m_suave, dtype=np.float32) / 255.0)[..., None]

    arr = np.asarray(im, dtype=np.float32).copy()
    # Escurece o interior da baia para #090b12 mantendo a textura fotorrealista ao fundo (22%) e alfa 100% sólido
    fundo_baia = np.array([10.0, 13.0, 22.0], dtype=np.float32)
    arr[..., :3] = arr[..., :3] * (1.0 - b_np * 0.80) + fundo_baia * (b_np * 0.80)
    arr[..., 3:4] = np.maximum(arr[..., 3:4], b_np * 255.0)

    # Aro metálico e chanfro interno da baia
    m_aro = Image.new('L', (N, N), 0)
    da = ImageDraw.Draw(m_aro)
    if lados >= 3:
        da.polygon(poligono_reg(cx, cy, rx, lados, rot, ry / rx), outline=255, width=10)
    else:
        da.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), outline=255, width=10)
    aro_np = (np.asarray(m_aro.filter(ImageFilter.GaussianBlur(1.2)), dtype=np.float32) / 255.0)[..., None]
    arr[..., :3] = np.clip(arr[..., :3] * (1.0 - aro_np * 0.5) + np.array([58.0, 68.0, 92.0]) * aro_np, 0, 255)
    return Image.fromarray(arr.astype(np.uint8), 'RGBA')


def adicionar_holograma_nitido(canvas: Image.Image, m_violeta: Image.Image, m_teal: Image.Image):
    """Compoe camadas holográficas com halo volumétrico suave E núcleo super-nítido (1024px)."""
    arr = np.asarray(canvas, dtype=np.float32).copy()

    for mascara, cor in ((m_violeta, VIOLETA), (m_teal, TEAL)):
        # 1. Halo largo de iluminação sobre o metal da estação
        g_largo = np.asarray(mascara.filter(ImageFilter.GaussianBlur(22.0)), dtype=np.float32) / 255.0
        # 2. Halo médio
        g_medio = np.asarray(mascara.filter(ImageFilter.GaussianBlur(6.0)), dtype=np.float32) / 255.0
        # 3. Núcleo nítido sem blur pesado
        g_nitido = np.asarray(mascara.filter(ImageFilter.GaussianBlur(0.8)), dtype=np.float32) / 255.0

        c_arr = np.array(cor, dtype=np.float32)
        c_nucleo = np.array(GELO, dtype=np.float32) * 0.65 + c_arr * 0.35

        luz = (
            g_largo[..., None] * c_arr * 0.85
            + g_medio[..., None] * c_arr * 1.15
            + g_nitido[..., None] * c_nucleo * 1.10
        )
        arr[..., :3] = np.clip(arr[..., :3] + luz, 0.0, 255.0)
        alfa_extra = np.clip((g_largo * 0.45 + g_medio * 0.85 + g_nitido) * 255.0, 0.0, 255.0)[..., None]
        arr[..., 3:4] = np.maximum(arr[..., 3:4], alfa_extra)

    # Limpa qualquer ruído nos 8 px da borda do quadro 1024x1024
    arr[:8, :, 3] = 0
    arr[-8:, :, 3] = 0
    arr[:, :8, 3] = 0
    arr[:, -8:, 3] = 0
    return Image.fromarray(arr.astype(np.uint8), 'RGBA')


def gerar_parte(tipo: str) -> Image.Image:
    cx, cy = N * 0.5, N * 0.5
    mv = Image.new('L', (N, N), 0)
    mt = Image.new('L', (N, N), 0)
    dv = ImageDraw.Draw(mv)
    dt = ImageDraw.Draw(mt)

    if tipo == 'proposta':
        # Módulo hexagonal blindado de proposta com garras laterais e holocubo de blueprint
        base = carregar_casco_fotorrealista('estacao-veluna.webp', rot=0.0, matiz_teal=0.45)
        base = preparar_baia_central(base, cx, cy, 240, 212, lados=6, rot=30)

        # Moldura hexagonal de energia + duas lâminas isométricas de proposta + selo prisma
        dv.polygon(poligono_reg(cx, cy, 222, 6, 30, 0.88), outline=255, width=6)
        dv.rounded_rectangle((cx - 96, cy - 138, cx + 114, cy + 92), radius=16, outline=255, width=7)
        pts_doc = [
            (cx - 116, cy - 116),
            (cx + 38, cy - 116),
            (cx + 92, cy - 62),
            (cx + 92, cy + 124),
            (cx - 116, cy + 124),
        ]
        dt.polygon(pts_doc, outline=255, width=9)
        dt.line([(cx + 38, cy - 116), (cx + 38, cy - 62), (cx + 92, cy - 62)], fill=255, width=7)
        # Barras técnicas da proposta e diamante de valor
        dt.line([(cx - 78, cy - 58), (cx + 10, cy - 58)], fill=255, width=9)
        dv.line([(cx - 78, cy - 18), (cx + 54, cy - 18)], fill=255, width=8)
        dt.line([(cx - 78, cy + 22), (cx + 34, cy + 22)], fill=255, width=8)
        dv.polygon([(cx, cy + 48), (cx + 28, cy + 76), (cx, cy + 104), (cx - 28, cy + 76)], outline=255, width=7)
        dt.ellipse((cx - 9, cy + 67, cx + 9, cy + 85), fill=255)
        return adicionar_holograma_nitido(base, mv, mt)

    if tipo == 'contrato':
        # Cofre octogonal blindado com anéis de pacto entrelaçados e selo cristalino
        base = carregar_casco_fotorrealista('servico-supabase.webp', rot=0.0, matiz_teal=0.6)
        base = preparar_baia_central(base, cx, cy + 14, 236, 216, lados=8, rot=22.5)

        cy_c = cy + 14
        dv.polygon(poligono_reg(cx, cy_c, 218, 8, 22.5, 0.92), outline=255, width=6)
        dv.ellipse((cx - 162, cy_c - 88, cx + 22, cy_c + 96), outline=255, width=10)
        dt.ellipse((cx - 22, cy_c - 88, cx + 162, cy_c + 96), outline=255, width=10)
        dt.polygon([(cx, cy_c - 62), (cx + 62, cy_c), (cx, cy_c + 62), (cx - 62, cy_c)], outline=255, width=8)
        dv.ellipse((cx - 18, cy_c - 18, cx + 18, cy_c + 18), fill=255)
        # Travas laterais energizadas
        for s in (-1, 1):
            dt.line([(cx + s * 168, cy_c), (cx + s * 212, cy_c)], fill=255, width=9)
        return adicionar_holograma_nitido(base, mv, mt)

    if tipo == 'contatos':
        # Anel de comando orbital com cúpulas interligadas e farol central do decisor
        base = carregar_casco_fotorrealista('estacao-servico-github.webp', rot=18.0, matiz_teal=0.52)
        base = preparar_baia_central(base, cx, cy - 6, 228, 198, lados=0)

        dv.ellipse((cx - 210, cy - 182, cx + 210, cy + 170), outline=255, width=6)
        nodos = []
        for a_deg in (-90, 30, 150):
            a = math.radians(a_deg)
            nx, ny = cx + math.cos(a) * 138, (cy - 6) + math.sin(a) * 120
            nodos.append((nx, ny))
            dv.line([(cx, cy - 6), (nx, ny)], fill=255, width=7)
        for i in range(3):
            dv.line([nodos[i], nodos[(i + 1) % 3]], fill=255, width=6)
        for idx, (nx, ny) in enumerate(nodos):
            alvo = dt if idx == 0 else dv
            alvo.ellipse((nx - 32, ny - 28, nx + 32, ny + 28), outline=255, width=8)
            alvo.ellipse((nx - 12, ny - 11, nx + 12, ny + 11), fill=255)
        dt.ellipse((cx - 48, cy - 50, cx + 48, cy + 38), outline=255, width=9)
        dt.ellipse((cx - 18, cy - 23, cx + 18, cy + 11), fill=255)
        return adicionar_holograma_nitido(base, mv, mt)

    if tipo == 'reunioes':
        # Rotunda de sincronia com anéis giroscópicos e mesa holográfica rodeada por 6 cápsulas
        base = carregar_casco_fotorrealista('porto-orbital.webp', rot=0.0, matiz_teal=0.48)
        base = preparar_baia_central(base, cx, cy - 10, 232, 182, lados=0)

        dv.ellipse((cx - 198, cy - 106, cx + 198, cy + 86), outline=255, width=8)
        dt.ellipse((cx - 112, cy - 164, cx + 112, cy + 144), outline=255, width=8)
        dt.ellipse((cx - 68, cy - 68, cx + 68, cy + 48), outline=255, width=9)
        dv.ellipse((cx - 22, cy - 29, cx + 22, cy + 9), fill=255)
        for i in range(6):
            a = math.radians(i * 60 + 30)
            px, py = cx + math.cos(a) * 148, (cy - 10) + math.sin(a) * 116
            alvo = dt if i % 2 == 0 else dv
            alvo.ellipse((px - 14, py - 12, px + 14, py + 12), fill=255)
        return adicionar_holograma_nitido(base, mv, mt)

    if tipo == 'atividades':
        # Reator de telemetria orbital com radiadores em cruz e onda de pulso 3D
        base = carregar_casco_fotorrealista('fundicao.webp', rot=0.0, matiz_teal=0.58)
        base = preparar_baia_central(base, cx, cy - 12, 212, 184, lados=8, rot=0)

        dv.ellipse((cx - 194, cy - 180, cx + 194, cy + 156), outline=255, width=6)
        dv.arc((cx - 164, cy - 154, cx + 164, cy + 130), start=200, end=340, fill=255, width=8)
        dv.arc((cx - 164, cy - 154, cx + 164, cy + 130), start=20, end=160, fill=255, width=8)
        pts_onda = [
            (cx - 152, cy - 4),
            (cx - 92, cy - 4),
            (cx - 52, cy - 108),
            (cx - 4, cy + 96),
            (cx + 48, cy - 82),
            (cx + 88, cy - 4),
            (cx + 152, cy - 4),
        ]
        dt.line(pts_onda, fill=255, width=12, joint='curve')
        for px, py in pts_onda[2:5]:
            dv.ellipse((px - 12, py - 12, px + 12, py + 12), fill=255)
        return adicionar_holograma_nitido(base, mv, mt)

    if tipo == 'passo':
        # Farol orbital direcional de próximo passo com pilones em U/chevron e vetor de salto
        base = carregar_casco_fotorrealista('estaleiro.webp', rot=180.0, espelhar=True, matiz_teal=0.62)
        base = preparar_baia_central(base, cx, cy, 215, 178, lados=6, rot=0)

        pts_marco = [
            (cx - 175, cy - 125),
            (cx + 25, cy - 145),
            (cx + 195, cy),
            (cx + 25, cy + 145),
            (cx - 175, cy + 125),
            (cx - 105, cy),
        ]
        dv.polygon(pts_marco, outline=255, width=6)
        chev1 = [(cx - 95, cy - 98), (cx + 35, cy), (cx - 95, cy + 98)]
        chev2 = [(cx - 5, cy - 108), (cx + 140, cy), (cx - 5, cy + 108)]
        dv.line(chev1, fill=255, width=13, joint='curve')
        dt.line(chev2, fill=255, width=15, joint='curve')
        dt.ellipse((cx - 126, cy - 24, cx - 78, cy + 24), fill=255)
        return adicionar_holograma_nitido(base, mv, mt)

    # whatsapp: Antena parabólica orbital de hipercomunicação com ondas concêntricas
    base = carregar_casco_fotorrealista('satelite.webp', rot=-12.0, matiz_teal=0.68)
    base = preparar_baia_central(base, cx + 28, cy + 6, 205, 195, lados=0)

    bx, by = cx + 28, cy + 6
    dv.ellipse((bx - 185, by - 176, bx + 185, by + 176), outline=255, width=6)
    for a_deg in (145, 265, 25):
        a = math.radians(a_deg)
        dv.line([(bx + math.cos(a) * 178, by + math.sin(a) * 170), (bx - 22, by + 22)], fill=255, width=6)
    dt.ellipse((bx - 52, by - 8, bx + 8, by + 52), fill=255)
    for idx, r_onda in enumerate((78, 126, 174)):
        alvo = dt if idx % 2 == 0 else dv
        alvo.arc(
            (bx - 22 - r_onda, by + 22 - r_onda * 0.92, bx - 22 + r_onda, by + 22 + r_onda * 0.92),
            start=282,
            end=38,
            fill=255,
            width=10,
        )
    return adicionar_holograma_nitido(base, mv, mt)


def salvar_derivados(tipo: str, img_1024: Image.Image):
    peca = f'parte-{tipo}'
    p_1024 = SAIDA / f'{peca}.webp'
    p_1024_exp = SAIDA / f'{peca}-1024.webp'
    img_1024.save(p_1024, 'WEBP', quality=92, method=6, alpha_quality=100)
    img_1024.save(p_1024_exp, 'WEBP', quality=92, method=6, alpha_quality=100)

    img_512 = img_1024.resize((512, 512), Image.LANCZOS)
    p_512 = SAIDA / f'{peca}-512.webp'
    img_512.save(p_512, 'WEBP', quality=92, method=6, alpha_quality=100)

    fundo_preto = Image.new('RGBA', img_1024.size, (0, 0, 0, 255))
    fundo_preto.alpha_composite(img_1024)
    fonte_1080 = fundo_preto.convert('RGB').resize((1080, 1080), Image.LANCZOS)
    p_fonte = FONTES / f'{peca}.jpg'
    fonte_1080.save(p_fonte, 'JPEG', quality=93)

    print(
        f'{peca}: 1024={p_1024.stat().st_size}B | 512={p_512.stat().st_size}B | fonte={p_fonte.stat().st_size}B'
    )


if __name__ == '__main__':
    for t in ('proposta', 'contrato', 'contatos', 'reunioes', 'atividades', 'passo', 'whatsapp'):
        im = gerar_parte(t)
        salvar_derivados(t, im)
