#!/usr/bin/env python3
"""Limpeza do fundo preto antes do alfa.sh (Wan 2.2 5B, Omni, Grok).

O Wan 2.2 5B deixa blocos de ruído colorido de baixa luminância no fundo preto (sobretudo nos últimos quadros).
Quando o vídeo vai direto ao `alfa.sh`, qualquer pixel com `max(R,G,B) >= 10` ganha alfa e tem a cor multiplicada
por `255 / alfa`, transformando ruído escuro em manchas coloridas visíveis sobre o céu da galáxia.

Este script zera para (0, 0, 0) os pixels com luminância Rec.709 (0.2126*R + 0.7152*G + 0.0722*B) <= limiar
FORA da máscara do corpo (`<peca>-corpo.png` gerado por `scripts/pecas/fonte_quadrada.py`), preservando 100%
dos pixels dentro do casco para nunca escurecer o metal escuro da peça.

Uso:
  python scripts/pecas/limpar_fundo.py <entrada.mp4|webm> <saida.mp4> [corpo.png|fonte.jpg|peca|-] [limiar=20]
  bash scripts/pecas/fundo_limpo.sh <entrada.mp4|webm> <saida.mp4> [corpo.png|fonte.jpg|peca|-] [limiar=20]
"""
import argparse
import json
import pathlib
import subprocess
import sys

import numpy as np
from PIL import Image, ImageFilter

RAIZ = pathlib.Path(__file__).resolve().parents[2]
CORPO_PISO = 5  # mesmo piso do fonte_quadrada.py: o fundo original é 0..3 e a sombra do casco fica acima disso
EXTS_IMAGEM = {'.png', '.jpg', '.jpeg', '.webp'}


def calcular_corpo(img: Image.Image, encolhe: float = 0.015) -> Image.Image:
    """Mesma máscara fechada do `scripts/pecas/fonte_quadrada.py` quando `<peca>-corpo.png` não foi passado pronto."""
    k = max(3, round(img.width / 150)) | 1
    m = img.convert('L').point(lambda v: 255 if v > CORPO_PISO else 0)
    m = m.filter(ImageFilter.MaxFilter(k)).filter(ImageFilter.MinFilter(k))
    e = max(1, round(img.width * encolhe)) * 2 + 1
    return m.filter(ImageFilter.MinFilter(min(e, 61))).filter(ImageFilter.GaussianBlur(max(1, img.width / 500)))


def eh_mascara_pronta(im: Image.Image, caminho: pathlib.Path) -> bool:
    """Identifica se o arquivo já é uma máscara `<peca>-corpo.png` (modo L com interior 255) ou uma foto da peça."""
    nome = caminho.stem.lower()
    if nome.endswith('-corpo') or nome.endswith('_corpo') or nome == 'corpo' or 'mascara' in nome:
        return True
    if im.mode != 'L':
        return False
    arr = np.asarray(im)
    ativos = arr[arr > 10]
    return bool(ativos.size and (ativos >= 240).mean() > 0.75)


def carregar_mascara(
    espec: str | None,
    largura: int,
    altura: int,
    primeiro_quadro: np.ndarray | None = None,
    encolhe: float = 0.015,
) -> Image.Image:
    """Carrega `<peca>-corpo.png` ou calcula a máscara a partir da fonte (`fontes/<peca>.jpg`) ou do 1º quadro."""
    if espec and espec != '-':
        p = pathlib.Path(espec)
        if not p.exists():
            # Aceita o slug da peça (ex.: "fundicao" ou "estacao-vega") buscando em public/painel/galaxia/fontes/
            for candidato in (
                RAIZ / 'apps/painel/public/painel/galaxia/fontes' / f'{espec}.jpg',
                RAIZ / 'apps/painel/public/painel/galaxia' / f'{espec}.webp',
            ):
                if candidato.exists():
                    p = candidato
                    break
        if not p.exists():
            raise FileNotFoundError(f'Máscara ou fonte não encontrada: {espec}')
        im = Image.open(p)
        masc = im.convert('L') if eh_mascara_pronta(im, p) else calcular_corpo(im.convert('RGB'), encolhe=encolhe)
    elif primeiro_quadro is not None:
        masc = calcular_corpo(Image.fromarray(primeiro_quadro, 'RGB'), encolhe=encolhe)
    else:
        raise ValueError('Informe <peca>-corpo.png, a imagem fonte ou um vídeo com pelo menos 1 quadro.')

    if masc.size != (largura, altura):
        masc = masc.resize((largura, altura), Image.LANCZOS)
    return masc


def limpar_quadro(
    rgb: np.ndarray,
    masc_arr: np.ndarray,
    limiar: float = 20.0,
    suavidade: float = 4.0,
) -> tuple[np.ndarray, int]:
    """Zera pixels com luminância <= limiar fora da máscara do corpo, sem escurecer o metal dentro do corpo."""
    f = rgb.astype(np.float32)
    lum = 0.2126 * f[..., 0] + 0.7152 * f[..., 1] + 0.0722 * f[..., 2]

    # Fora do corpo: <= limiar vira 0.0; entre limiar e limiar + suavidade sobe suave até 1.0 (preserva brilho/faísca)
    if suavidade > 0:
        fator_fundo = np.clip((lum - limiar) / suavidade, 0.0, 1.0)
    else:
        fator_fundo = np.where(lum <= limiar, 0.0, 1.0).astype(np.float32)

    # Dentro da máscara do corpo (masc_arr >= 8): fator = 1.0 (nunca escurece o metal escuro da peça).
    # Na borda suavizada da máscara (1..7): transição contínua para evitar degrau duro.
    peso_corpo = np.clip(masc_arr.astype(np.float32) / 8.0, 0.0, 1.0)
    fator = np.maximum(peso_corpo, fator_fundo)

    fora = masc_arr == 0
    zerados = int((fora & (lum > 0) & (lum <= limiar)).sum())
    limpo = np.rint(f * fator[..., None]).clip(0, 255).astype(np.uint8)
    return limpo, zerados


def info_video(caminho: pathlib.Path) -> tuple[int, int, str, bool]:
    cmd = [
        'ffprobe', '-v', 'error', '-select_streams', 'v:0',
        '-show_entries', 'stream=width,height,r_frame_rate,codec_name',
        '-show_entries', 'stream_tags=alpha_mode',
        '-of', 'json', str(caminho),
    ]
    dados = json.loads(subprocess.check_output(cmd, text=True))
    st = dados['streams'][0]
    w, h = int(st['width']), int(st['height'])
    fps = st.get('r_frame_rate', '24/1')
    tem_vp9_alfa = st.get('codec_name') == 'vp9' and st.get('tags', {}).get('alpha_mode') == '1'
    return w, h, fps, tem_vp9_alfa


def main() -> int:
    ap = argparse.ArgumentParser(description='Zera ruído colorido abaixo de um limiar de luminância fora de <peca>-corpo.png.')
    ap.add_argument('entrada', help='Vídeo (.mp4/.webm) ou imagem de entrada')
    ap.add_argument('saida', help='Vídeo (.mp4/.webm) ou imagem de saída com o fundo preto limpo')
    ap.add_argument('corpo', nargs='?', default='-', help='Máscara <peca>-corpo.png, imagem fonte, slug da peça ou -')
    ap.add_argument('limiar_pos', nargs='?', type=float, default=None, help='Limiar de luminância (0..255, padrão 20)')
    ap.add_argument('--limiar', type=float, default=20.0, help='Limiar de luminância Rec.709 fora do corpo (padrão 20)')
    ap.add_argument('--suavidade', type=float, default=4.0, help='Rampa suave acima do limiar para brilhos (padrão 4)')
    ap.add_argument('--encolhe', type=float, default=0.015, help='Recuo ao gerar máscara a partir da fonte (padrão 0.015)')
    ap.add_argument('--crf', type=int, default=14, help='CRF da saída H.264/VP9 (padrão 14, sem perda visível)')
    ap.add_argument('--salvar-corpo', help='Grava a máscara <peca>-corpo.png usada para passar ao alfa.sh')
    a = ap.parse_args()

    limiar = a.limiar_pos if a.limiar_pos is not None else a.limiar
    ent = pathlib.Path(a.entrada)
    sai = pathlib.Path(a.saida)
    sai.parent.mkdir(parents=True, exist_ok=True)

    if ent.suffix.lower() in EXTS_IMAGEM:
        im = Image.open(ent).convert('RGB')
        arr = np.asarray(im)
        masc = carregar_mascara(a.corpo, im.width, im.height, primeiro_quadro=arr, encolhe=a.encolhe)
        if a.salvar_corpo:
            pathlib.Path(a.salvar_corpo).parent.mkdir(parents=True, exist_ok=True)
            masc.save(a.salvar_corpo)
        masc_arr = np.asarray(masc)
        limpo, zerados = limpar_quadro(arr, masc_arr, limiar=limiar, suavidade=a.suavidade)
        Image.fromarray(limpo, 'RGB').save(sai, quality=95)
        print(f'{sai} {sai.stat().st_size} bytes, quadros=1, limiar={limiar:g}, zerados_fundo={zerados}')
        return 0

    w, h, fps, tem_vp9_alfa = info_video(ent)
    cmd_in = ['ffmpeg', '-v', 'error']
    if tem_vp9_alfa:
        cmd_in += ['-c:v', 'libvpx-vp9']
    cmd_in += ['-i', str(ent), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']

    raw = subprocess.check_output(cmd_in)
    bytes_por_quadro = w * h * 3
    n_quadros = len(raw) // bytes_por_quadro
    if n_quadros == 0:
        raise RuntimeError(f'Nenhum quadro lido de {ent}')
    quadros = np.frombuffer(raw[: n_quadros * bytes_por_quadro], dtype=np.uint8).reshape((n_quadros, h, w, 3))

    masc = carregar_mascara(a.corpo, w, h, primeiro_quadro=quadros[0], encolhe=a.encolhe)
    if a.salvar_corpo:
        pathlib.Path(a.salvar_corpo).parent.mkdir(parents=True, exist_ok=True)
        masc.save(a.salvar_corpo)
    masc_arr = np.asarray(masc)

    saida_quadros = np.empty_like(quadros)
    zerados_por_quadro = []
    for i in range(n_quadros):
        limpo, z = limpar_quadro(quadros[i], masc_arr, limiar=limiar, suavidade=a.suavidade)
        saida_quadros[i] = limpo
        zerados_por_quadro.append(z)

    if sai.suffix.lower() == '.webm':
        codec = ['-c:v', 'libvpx-vp9', '-crf', str(a.crf), '-b:v', '0', '-pix_fmt', 'yuv420p', '-row-mt', '1', '-an']
    else:
        codec = ['-c:v', 'libx264', '-crf', str(a.crf), '-preset', 'fast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an']

    cmd_out = [
        'ffmpeg', '-v', 'error', '-y',
        '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', fps,
        '-i', '-', *codec, str(sai),
    ]
    subprocess.run(cmd_out, input=saida_quadros.tobytes(), check=True)

    z_ini = zerados_por_quadro[0]
    z_fim = max(zerados_por_quadro[-min(5, n_quadros):])
    z_max = max(zerados_por_quadro)
    print(
        f'{sai} {sai.stat().st_size} bytes, quadros={n_quadros}, limiar={limiar:g}, '
        f'zerados_fundo(q0={z_ini}, fim={z_fim}, max={z_max})'
    )
    return 0


if __name__ == '__main__':
    sys.exit(main())
