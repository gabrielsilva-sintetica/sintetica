# Camada de nuvens finas vista de cima em loop (6 s, 24 fps, paleta lavanda #c084fc a ~20% de opacidade nos véus,
# fundo transparente, borda zero) para sobrepor à superfície do planeta (SuperficieDoPlaneta.tsx) com paralaxe 0,6.
# Uso (da raiz do repositório):
#   python3 scripts/pecas/nuvens_superficie.py [--previa] [--wan caminho/nuvens-wan.mp4]
# Gera:
#   - apps/painel/public/painel/galaxia/nuvens-superficie-loop.webm (via scripts/pecas/alfa.sh, VP9 yuva420p)
#   - apps/painel/public/painel/galaxia/nuvens-superficie.webp (512 px, RGBA com alfa nos cantos = 0)
#   - apps/painel/public/painel/galaxia/mini/nuvens-superficie.webp (256 px, RGBA)
import math
import pathlib
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image, ImageDraw

RAIZ = pathlib.Path(__file__).resolve().parents[2]
SAIDA = RAIZ / 'apps/painel/public/painel/galaxia'
ALFA_SH = RAIZ / 'scripts/pecas/alfa.sh'
LADO = 512
LADO_LOOP = 384
MINI = 256
FPS = 24
SEGUNDOS = 6
FRAMES = FPS * SEGUNDOS  # 144 quadros (6,0 s exatos; quadro 144 == quadro 0)


def envelope_radial(lado: int) -> np.ndarray:
    """Envelope circular que mantém o disco íntegro e zera o alfa antes da borda do quadrado (r >= 0,94),
    evitando qualquer borda visível ao girar sobre o círculo do planeta."""
    coords = np.linspace(-1.0, 1.0, lado, dtype=np.float32)
    yy, xx = np.meshgrid(coords, coords, indexing='ij')
    r = np.hypot(xx, yy)
    u = np.clip((r - 0.72) / (0.94 - 0.72), 0.0, 1.0)
    env = (1.0 - u * u * (3.0 - 2.0 * u)).astype(np.float32)
    env[r >= 0.94] = 0.0
    return env


def sintetizar_quadros(lado: int = LADO, frames: int = FRAMES) -> tuple[list[np.ndarray], np.ndarray]:
    """Gera `frames` quadros RGB em fundo preto #000000 (para o alfa.sh) e o quadro 0 em RGBA (para o WebP parado).
    Usa domain-warping em cascata (2 estágios) com harmônicos toroidais de frequência espacial e temporal inteiras,
    produzindo filamentos finos de cirrus e esteiras orbitais bem distribuídos pelo disco, sem esconder as cidades."""
    rng = np.random.default_rng(20261031)
    idx = np.arange(lado, dtype=np.float32) / float(lado)
    yy, xx = np.meshgrid(idx, idx, indexing='ij')
    tau = np.float32(2.0 * math.pi)
    env = envelope_radial(lado)

    # 1. Estágio 1 de deformação (vórtices e cisalhamento orbital)
    warp1 = []
    for _ in range(10):
        fx = int(rng.choice([-3, -2, -1, 1, 2, 3]))
        fy = int(rng.choice([-3, -2, -1, 1, 2, 3]))
        kt = int(rng.choice([-1, 1]))
        phx = float(rng.uniform(0, 2.0 * math.pi))
        phy = float(rng.uniform(0, 2.0 * math.pi))
        amp = float(0.065 / math.hypot(fx, fy))
        warp1.append((fx, fy, kt, phx, phy, amp))

    # 2. Estágio 2 de deformação fina (ondulações de alta altitude)
    warp2 = []
    for _ in range(12):
        fx = int(rng.choice([-6, -5, -4, -3, 3, 4, 5, 6]))
        fy = int(rng.choice([-6, -5, -4, -3, 3, 4, 5, 6]))
        kt = int(rng.choice([-1, 1]))
        phx = float(rng.uniform(0, 2.0 * math.pi))
        phy = float(rng.uniform(0, 2.0 * math.pi))
        amp = float(0.045 / math.hypot(fx, fy))
        warp2.append((fx, fy, kt, phx, phy, amp))

    # 3. Modos de filamentos (cirrus finos e faixas de jato distribuídas nos 4 quadrantes)
    modos_crista = []
    for k in range(32):
        escala = 2 + (k // 6) * 2
        fx = int(rng.integers(max(1, escala - 1), escala + 3)) * int(rng.choice([-1, 1]))
        fy = int(rng.integers(escala, escala * 2 + 3)) * int(rng.choice([-1, 1]))
        kt = -1 if k % 3 != 0 else 1
        ph = float(rng.uniform(0, 2.0 * math.pi))
        amp = float(1.0 / (math.hypot(fx * 0.8, fy * 0.6) ** 0.78))
        modos_crista.append((fx, fy, kt, ph, amp))

    # 4. Modulação por faixas (cria corredores limpos entre os véus para ver continentes e cidades)
    modos_faixa = []
    for _ in range(9):
        fx = int(rng.choice([-3, -2, 2, 3]))
        fy = int(rng.choice([-4, -3, -2, 2, 3, 4]))
        kt = -1
        ph = float(rng.uniform(0, 2.0 * math.pi))
        modos_faixa.append((fx, fy, kt, ph))

    # Paleta Vega: base #7C3AED (124, 58, 237), corpo #C084FC (192, 132, 252), crista #E9D5FF (233, 213, 255)
    c_base = np.array([124.0, 58.0, 237.0], dtype=np.float32)
    c_meio = np.array([192.0, 132.0, 252.0], dtype=np.float32)
    c_crista = np.array([233.0, 213.0, 255.0], dtype=np.float32)

    quadros_rgb: list[np.ndarray] = []
    quadro0_rgba: np.ndarray | None = None

    for f in range(frames):
        t = float(f) / float(frames)

        wx1 = np.zeros((lado, lado), dtype=np.float32)
        wy1 = np.zeros((lado, lado), dtype=np.float32)
        for fx, fy, kt, phx, phy, amp in warp1:
            arg = tau * (fx * xx + fy * yy + kt * t)
            wx1 += amp * np.sin(arg + phx)
            wy1 += amp * np.cos(arg + phy)

        qx = xx + wx1
        qy = yy + wy1

        wx2 = np.zeros((lado, lado), dtype=np.float32)
        wy2 = np.zeros((lado, lado), dtype=np.float32)
        for fx, fy, kt, phx, phy, amp in warp2:
            arg = tau * (fx * qx + fy * qy + kt * t)
            wx2 += amp * np.sin(arg + phx)
            wy2 += amp * np.cos(arg + phy)

        ux = qx + wx2
        uy = qy + wy2

        # Filamentos finos por cristas (ridged multifractal: 1 - |sin|)
        crista = np.zeros((lado, lado), dtype=np.float32)
        corpo = np.zeros((lado, lado), dtype=np.float32)
        for i, (fx, fy, kt, ph, amp) in enumerate(modos_crista):
            s = np.sin(tau * (fx * ux + fy * uy + kt * t) + ph)
            if i % 2 == 0:
                r_onda = 1.0 - np.abs(s)
                crista += amp * (r_onda * r_onda)
            else:
                corpo += amp * s

        faixas = np.zeros((lado, lado), dtype=np.float32)
        for fx, fy, kt, ph in modos_faixa:
            faixas += np.sin(tau * (fx * qx + fy * qy + kt * t) + ph)

        crista = (crista - crista.min()) / (crista.max() - crista.min() + 1e-6)
        corpo = (corpo - corpo.min()) / (corpo.max() - corpo.min() + 1e-6)
        faixas = (faixas - faixas.min()) / (faixas.max() - faixas.min() + 1e-6)

        # Combina véus finos + cristas de cirrus modulados pelas faixas (mantendo ~72% de céu limpo)
        campo = (0.62 * crista + 0.38 * corpo) * (0.35 + 0.65 * faixas)
        dentro = campo[env > 0.2]
        limiar = float(np.percentile(dentro, 68.0))
        topo = float(np.percentile(dentro, 99.6))
        densidade = np.clip((campo - limiar) / (topo - limiar + 1e-6), 0.0, 1.0)
        densidade = np.power(densidade, 1.15) * env

        # Opacidade no ativo: véus suaves (~20% a 55% no arquivo para nitidez no VP9 yuva420p; na tela a camada aplica 0,2)
        alfa_norm = np.clip(densidade * 0.56, 0.0, 0.56)
        t_cor = np.clip(densidade, 0.0, 1.0)[..., None]
        cor = np.where(
            t_cor < 0.55,
            c_base + (c_meio - c_base) * (t_cor / 0.55),
            c_meio + (c_crista - c_meio) * ((t_cor - 0.55) / 0.45),
        )

        # Quadro RGB pré-multiplicado sobre preto #000000 (o alfa.sh recupera MX como alfa e divide RGB por MX)
        rgb_pre = np.clip(np.round(cor * alfa_norm[..., None]), 0, 255).astype(np.uint8)
        quadros_rgb.append(rgb_pre)

        if f == 0:
            rgba = np.zeros((lado, lado, 4), dtype=np.uint8)
            visivel = alfa_norm > (10.0 / 255.0)
            rgba[visivel, :3] = np.clip(np.round(cor[visivel]), 0, 255).astype(np.uint8)
            rgba[visivel, 3] = np.clip(np.round(alfa_norm[visivel] * 255.0), 0, 255).astype(np.uint8)
            quadro0_rgba = rgba

    assert quadro0_rgba is not None
    return quadros_rgb, quadro0_rgba


def tratar_wan_mp4(caminho_wan: pathlib.Path, destino_webm: pathlib.Path) -> None:
    """Trata um MP4 externo do Wan 2.2 (ex.: nuvens-wan.mp4, 512 px, 3 s): aplica máscara radial circular,
    fecha o loop em 6 s por ping-pong suave e passa pelo alfa.sh."""
    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = pathlib.Path(tmp)
        env = (envelope_radial(LADO) * 255.0).astype(np.uint8)
        masc = tmp_dir / 'mascara-circular.png'
        Image.fromarray(env, mode='L').save(masc)
        fechado = tmp_dir / 'wan-6s.mp4'
        subprocess.run(
            [
                'ffmpeg', '-v', 'error', '-y', '-i', str(caminho_wan),
                '-filter_complex', '[0:v]split[a][b];[b]reverse[br];[a][br]concat=n=2:v=1:a=0,format=yuv420p',
                '-an', str(fechado),
            ],
            check=True,
        )
        subprocess.run(
            ['bash', str(ALFA_SH), str(fechado), str(destino_webm), str(LADO_LOOP), str(masc)],
            check=True,
        )


def main() -> None:
    SAIDA.mkdir(parents=True, exist_ok=True)
    (SAIDA / 'mini').mkdir(parents=True, exist_ok=True)

    if '--wan' in sys.argv:
        idx = sys.argv.index('--wan')
        caminho = pathlib.Path(sys.argv[idx + 1])
        if not caminho.exists():
            sys.exit(f'arquivo Wan não encontrado: {caminho}')
        destino_wan = SAIDA / 'nuvens-superficie-wan-loop.webm'
        tratar_wan_mp4(caminho, destino_wan)
        return

    quadros_rgb, quadro0_rgba = sintetizar_quadros(LADO, FRAMES)

    # 1. Salvar imagem parada (512 px) e mini (256 px) com alfa de verdade
    im_parada = Image.fromarray(quadro0_rgba, mode='RGBA')
    arq_webp = SAIDA / 'nuvens-superficie.webp'
    arq_mini = SAIDA / 'mini' / 'nuvens-superficie.webp'
    im_parada.save(arq_webp, 'WEBP', quality=86, method=6)
    im_parada.resize((MINI, MINI), Image.LANCZOS).save(arq_mini, 'WEBP', quality=84, method=6)
    cobertura = float((quadro0_rgba[:, :, 3] > 0).mean()) * 100.0
    print(f'{arq_webp.name}: {LADO} px -> {arq_webp.stat().st_size} bytes (canto alfa={quadro0_rgba[0, 0, 3]}, cobertura={cobertura:.1f}%)')
    print(f'mini/{arq_mini.name}: {MINI} px -> {arq_mini.stat().st_size} bytes')

    # 2. Gravar MP4 temporário em fundo #000000 e converter em WebM VP9 com alfa por scripts/pecas/alfa.sh
    with tempfile.TemporaryDirectory() as tmp:
        mp4_temp = pathlib.Path(tmp) / 'nuvens-bruto.mp4'
        cmd_mp4 = [
            'ffmpeg', '-v', 'error', '-y',
            '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{LADO}x{LADO}', '-r', str(FPS),
            '-i', 'pipe:0',
            '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv444p', '-an',
            str(mp4_temp),
        ]
        proc = subprocess.Popen(cmd_mp4, stdin=subprocess.PIPE)
        assert proc.stdin is not None
        for q in quadros_rgb:
            proc.stdin.write(q.tobytes())
        proc.stdin.close()
        if proc.wait() != 0:
            sys.exit('falha ao codificar MP4 temporário das nuvens')

        arq_webm = SAIDA / 'nuvens-superficie-loop.webm'
        subprocess.run(['bash', str(ALFA_SH), str(mp4_temp), str(arq_webm), str(LADO_LOOP)], check=True)

    # 3. Conferência opcional sobre fundo escuro/magenta e sobre a superfície K2CON (--previa)
    if '--previa' in sys.argv:
        escuro = Image.new('RGBA', (LADO, LADO), (12, 8, 22, 255))
        comp_escuro = Image.alpha_composite(escuro, im_parada)
        # Marca a borda do círculo para conferir ausência de quadrado
        draw = ImageDraw.Draw(comp_escuro)
        draw.ellipse((15, 15, LADO - 15, LADO - 15), outline=(192, 132, 252, 90), width=1)
        previa1 = pathlib.Path('/tmp/nuvens-superficie-previa.png')
        comp_escuro.save(previa1)

        sup_k2 = SAIDA / 'superficie-k2con.webp'
        if sup_k2.exists():
            base = Image.open(sup_k2).convert('RGBA').resize((LADO, LADO), Image.LANCZOS)
            # Nuvens sobre a superfície (opacidade efetiva ~20%)
            nuvens_20 = quadro0_rgba.copy()
            nuvens_20[:, :, 3] = (nuvens_20[:, :, 3].astype(np.float32) * 0.48).astype(np.uint8)
            sobre = Image.alpha_composite(base, Image.fromarray(nuvens_20, mode='RGBA'))
            m = Image.new('L', (LADO, LADO), 0)
            ImageDraw.Draw(m).ellipse((8, 8, LADO - 8, LADO - 8), fill=255)
            final = Image.new('RGB', (LADO, LADO), (3, 3, 8))
            final.paste(sobre.convert('RGB'), (0, 0), m)
            previa2 = pathlib.Path('/tmp/nuvens-sobre-k2con.png')
            final.save(previa2)
            print(f'prévias salvas em {previa1} e {previa2}')


if __name__ == '__main__':
    main()
