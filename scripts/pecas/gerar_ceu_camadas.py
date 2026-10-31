# Céu da galáxia em três camadas emendáveis (2048 px, WebP transparente) gerado por código: poeira, nebulosa, partículas.
# Uso: python scripts/pecas/gerar_ceu_camadas.py  (grava em apps/painel/public/painel/galaxia/ceu/; hoje só a tela Comercial usa essas imagens; a galáxia usa o céu em vetor de features/agentes/frota/ceu.ts)
import math
import os
import random
import numpy as np
from PIL import Image

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'apps', 'painel', 'public', 'painel', 'galaxia', 'ceu')
os.makedirs(OUT_DIR, exist_ok=True)
SIZE = 2048

def make_ceu_fundo():
    print("Gerando ceu-fundo.webp (2048x2048, poeira fina e esparsa)...")
    # RGBA array
    arr = np.zeros((SIZE, SIZE, 4), dtype=np.uint8)
    random.seed(42)
    np.random.seed(42)

    # 1. Micro-poeira esparsa (1500 micro-estrelas)
    num_stars = 1400
    xs = np.random.randint(0, SIZE, num_stars)
    ys = np.random.randint(0, SIZE, num_stars)
    brightness = np.random.uniform(0.3, 0.95, num_stars)
    colors = [
        (244, 243, 240), # #F4F3F0
        (233, 213, 255), # #E9D5FF
        (177, 170, 228), # #B1AAE4
        (192, 132, 252), # #C084FC
    ]

    for x, y, b in zip(xs, ys, brightness):
        c = random.choice(colors)
        # 1-3 pixel splat with toroidal wrapping
        r_star = 1 if b < 0.75 else 2
        for dx in range(-r_star, r_star + 1):
            for dy in range(-r_star, r_star + 1):
                d = math.hypot(dx, dy)
                if d <= r_star:
                    factor = max(0.0, 1.0 - d / (r_star + 0.5)) * b
                    px = (x + dx) % SIZE
                    py = (y + dy) % SIZE
                    a_curr = arr[py, px, 3] / 255.0
                    a_new = min(1.0, factor)
                    a_out = a_curr + a_new * (1.0 - a_curr)
                    if a_out > 0:
                        for ch in range(3):
                            val = (arr[py, px, ch] * a_curr + c[ch] * a_new * (1.0 - a_curr)) / a_out
                            arr[py, px, ch] = int(round(val))
                        arr[py, px, 3] = int(round(a_out * 255))

    img = Image.fromarray(arr, 'RGBA')
    dest = os.path.join(OUT_DIR, "ceu-fundo.webp")
    img.save(dest, "WEBP", quality=90, method=6)
    print(f"-> {dest} salvo ({os.path.getsize(dest)} bytes)")

def make_ceu_nebulosa():
    print("Gerando ceu-nebulosa.webp (2048x2048, manchas largas violeta/lavanda <= 15% cobertura)...")
    np.random.seed(1337)
    
    # Gerar ruído harmônico suave perfeitamente periódico (toroidal) via soma de senos/cossenos
    grid_y, grid_x = np.mgrid[0:SIZE, 0:SIZE]
    noise = np.zeros((SIZE, SIZE), dtype=np.float32)
    
    # 6 oitavas harmônicas com frequências inteiras para periodicidade exata
    num_components = 16
    for k in range(1, num_components + 1):
        freq_x = np.random.randint(1, 5)
        freq_y = np.random.randint(1, 5)
        phase_x = np.random.uniform(0, 2 * math.pi)
        phase_y = np.random.uniform(0, 2 * math.pi)
        amp = 1.0 / (k ** 0.8)
        wave = np.sin(2 * math.pi * freq_x * grid_x / SIZE + phase_x) * \
               np.cos(2 * math.pi * freq_y * grid_y / SIZE + phase_y)
        noise += amp * wave
    
    # Normalizar para [0, 1]
    noise = (noise - noise.min()) / (noise.max() - noise.min())
    
    # Manter <= 15% de cobertura (percentil 85)
    threshold = np.percentile(noise, 85.0)
    density = np.clip((noise - threshold) / (1.0 - threshold + 1e-6), 0.0, 1.0)
    # Suavização de borda com curva sigmóide/cosseno
    density = 0.5 * (1.0 - np.cos(math.pi * density))
    density = np.power(density, 1.6)

    arr = np.zeros((SIZE, SIZE, 4), dtype=np.uint8)
    
    # Cores da marca:
    # #7C3AED = (124, 58, 237)
    # #C084FC = (192, 132, 252)
    # #E9D5FF = (233, 213, 255)
    c_deep = np.array([124, 58, 237], dtype=np.float32)
    c_mid = np.array([192, 132, 252], dtype=np.float32)
    c_light = np.array([233, 213, 255], dtype=np.float32)

    # Interpolação suave de cores
    mask = density > 0.005
    d = density[mask]
    
    # Onde denso: lavanda no centro, violeta na borda
    t = d[:, None]
    col = np.where(t < 0.5,
                   c_deep + (c_mid - c_deep) * (t * 2.0),
                   c_mid + (c_light - c_mid) * ((t - 0.5) * 2.0))
    
    # Alpha máximo de 45% para transparência celestial etérea sem saturar
    alpha = (d * 0.45 * 255.0).astype(np.uint8)
    
    arr[mask, 0:3] = np.clip(col, 0, 255).astype(np.uint8)
    arr[mask, 3] = alpha
    
    img = Image.fromarray(arr, 'RGBA')
    dest = os.path.join(OUT_DIR, "ceu-nebulosa.webp")
    img.save(dest, "WEBP", quality=85, method=6)
    print(f"-> {dest} salvo ({os.path.getsize(dest)} bytes)")

def make_ceu_perto():
    print("Gerando ceu-perto.webp (2048x2048, poucas partículas maiores com brilho)...")
    arr = np.zeros((SIZE, SIZE, 4), dtype=np.uint8)
    random.seed(999)
    np.random.seed(999)

    num_bright = 75
    xs = np.random.randint(0, SIZE, num_bright)
    ys = np.random.randint(0, SIZE, num_bright)
    radii = np.random.uniform(3.5, 7.5, num_bright)

    for x, y, r in zip(xs, ys, radii):
        box_r = int(math.ceil(r * 3.5))
        for dx in range(-box_r, box_r + 1):
            for dy in range(-box_r, box_r + 1):
                dist = math.hypot(dx, dy)
                # Núcleo brilhante com difração suave de 4 pontas
                cross = max(0.0, 1.0 - abs(dx) / (box_r * 1.5)) * max(0.0, 1.0 - abs(dy) / (r * 0.7)) + \
                        max(0.0, 1.0 - abs(dy) / (box_r * 1.5)) * max(0.0, 1.0 - abs(dx) / (r * 0.7))
                
                halo = math.exp(-0.5 * (dist / (r * 0.9)) ** 2)
                glow = halo * 0.85 + cross * 0.25
                if glow > 0.02:
                    px = (x + dx) % SIZE
                    py = (y + dy) % SIZE
                    
                    # Cor: núcleo #F4F3F0, borda #C084FC / #E9D5FF
                    t = min(1.0, dist / r)
                    cr = int(244 * (1.0 - t) + 192 * t)
                    cg = int(243 * (1.0 - t) + 132 * t)
                    cb = int(240 * (1.0 - t) + 252 * t)
                    ca = int(min(255.0, glow * 255.0))
                    
                    old_a = arr[py, px, 3] / 255.0
                    new_a = ca / 255.0
                    out_a = old_a + new_a * (1.0 - old_a)
                    if out_a > 0:
                        for ch, c_val in enumerate([cr, cg, cb]):
                            val = (arr[py, px, ch] * old_a + c_val * new_a * (1.0 - old_a)) / out_a
                            arr[py, px, ch] = int(round(val))
                        arr[py, px, 3] = int(round(out_a * 255))

    img = Image.fromarray(arr, 'RGBA')
    dest = os.path.join(OUT_DIR, "ceu-perto.webp")
    img.save(dest, "WEBP", quality=90, method=6)
    print(f"-> {dest} salvo ({os.path.getsize(dest)} bytes)")

if __name__ == '__main__':
    make_ceu_fundo()
    make_ceu_nebulosa()
    make_ceu_perto()
    print("Todas as camadas do céu foram geradas com sucesso!")
