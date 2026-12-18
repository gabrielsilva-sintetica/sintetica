#!/usr/bin/env python3
"""P4 (logos animadas): compõe, mede e exporta a logo animada a partir dos quadros do Wan 2.2.

Entrada : <nome>-quadros.zip (PNG sem perda, fundo preto) + <entrada>/<nome>-logo.png (logo oficial RGBA no mesmo quadro).
Todos os modos trabalham em RGB pré-multiplicado sobre preto (float 0..1); O = logo oficial, a0 = alfa oficial.

  --modo cobertura  ("desenho", o pedido final do Gabriel): os quadros gerados mostram a logo sendo APAGADA (a direita some
        primeiro). Em ordem inversa viram a logo sendo ESCRITA da esquerda para a direita. O gerador só decide ONDE a logo já
        apareceu: c(x,y,t) = razão de brilho (desfocada) entre o quadro gerado e o quadro cheio, sem nunca recuar (máximo
        acumulado) e endurecida por smoothstep. O que se vê é R = O·c: os PIXELS são os oficiais; nada é redesenhado.
        Último quadro = logo oficial exata. (Opcional --ponta: brilho discreto só na frente da revelação.)
  --modo direto     R = M·lerp(O, G_t, w) + (1−M)·w·L(G_t)         (usa os quadros gerados dentro da silhueta)
  --modo luz        R = M·(O + w·g·max(0, G_t − G_ref)) + (1−M)·w·L(G_t)   (só soma luz)
  --luz-de <zip>    modo luz com a luz vinda de OUTRA geração ('placa de luz'), reamostrada para o quadro da logo.
  L(G) = G·smoothstep(max(R,G,B), lo, hi): corta ruído escuro do fundo. Alfa A = max(a_oficial, max(R,G,B)) fora/dentro.
Medidas por quadro: (cobertura) fração revelada, centroide x da massa revelada, diferença nos pixels totalmente revelados
  (deve ser 0); (direto/luz) SSIM, PSNR e 'estrutura' (termo de correlação do SSIM) na região da silhueta +1 px.
Exporta PNG por quadro, folha de contato, medidas.json e WebP animado (loop=1) no tamanho exibido × 2.
Sem credencial, sem dado pessoal.
"""
import argparse
import hashlib
import io
import json
import zipfile
from pathlib import Path

import cv2
import numpy as np
from PIL import Image


def sha256(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def luma(a):  # a: HxWx3 float 0..1
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def mapas_ssim(x, y):
    """Mapas de SSIM e de estrutura (correlação) em luma, janela gaussiana 11 / sigma 1,5 (Wang et al.)."""
    C1, C2 = 0.01 ** 2, 0.03 ** 2
    C3 = C2 / 2
    g = lambda z: cv2.GaussianBlur(z, (11, 11), 1.5, borderType=cv2.BORDER_REFLECT)
    mx, my = g(x), g(y)
    sxx, syy, sxy = g(x * x) - mx * mx, g(y * y) - my * my, g(x * y) - mx * my
    ssim = ((2 * mx * my + C1) * (2 * sxy + C2)) / ((mx * mx + my * my + C1) * (sxx + syy + C2))
    estr = (sxy + C3) / (np.sqrt(np.maximum(sxx, 0) * np.maximum(syy, 0)) + C3)
    return ssim, estr


def passo(x, a, b):
    t = np.clip((x - a) / max(b - a, 1e-6), 0, 1)
    return t * t * (3 - 2 * t)


def envelope(n, rin, rout):
    w = np.ones(n)
    for i in range(n):
        if i < rin:
            w[i] = passo(i / rin, 0, 1)
        j = n - 1 - i
        if j < rout:
            w[i] = min(w[i], passo(j / rout, 0, 1))
    w[0] = w[-1] = 0.0
    return w


def ler_quadros(zip_path):
    out = []
    with zipfile.ZipFile(zip_path) as z:
        for nome in sorted(z.namelist()):
            out.append(np.asarray(Image.open(io.BytesIO(z.read(nome))).convert("RGB"), dtype=np.float32) / 255.0)
    return out


def premult_resize(rgb_pre, a, size):
    """Redimensiona RGB pré-multiplicado e alfa (INTER_AREA)."""
    w, h = size
    return cv2.resize(rgb_pre, (w, h), interpolation=cv2.INTER_AREA), cv2.resize(a, (w, h), interpolation=cv2.INTER_AREA)


def para_rgba8(p, al):
    A = np.clip(al, 0, 1)
    reto = np.where(A[..., None] > 1e-4, p / np.maximum(A[..., None], 1e-4), 0)
    return (np.dstack([np.clip(reto, 0, 1), A]) * 255).round().astype(np.uint8)


def coberturas(seq, M, a0, sigma, lo, hi, frente=None):
    """seq: quadros na ordem de DESENHO (vazio → cheio). Devolve a cobertura c (0..1) por quadro, sem recuar.
    frente=(vao, margem): trava da escrita esquerda→direita. A "frente" é o fim da corrida contínua de colunas reveladas que começa
    perto da borda esquerda da logo (vãos de até `vao`·largura_da_logo contam como contínuos); a revelação só vale até
    `frente + margem·largura_da_logo`, e a frente nunca recua. Serve para ignorar restos da logo que o gerador deixa longe da
    ponta da escrita nos primeiros quadros; no último quadro não há trava (logo oficial inteira)."""
    dentro = (M[..., 0] > 0.01).astype(np.float32)
    gl = lambda z: cv2.GaussianBlur(z, (0, 0), sigma)
    base = gl(luma(seq[-1]) * dentro) + 0.015
    cols = np.where((a0 > 0.02).any(axis=0))[0]
    xl, xr = float(cols.min()), float(cols.max() + 1)
    lw = xr - xl
    xs = np.arange(a0.shape[1], dtype=np.float32)
    fr = xl
    out, prev = [], None
    for G in seq:
        c = np.clip((gl(luma(G) * dentro) + 0.015) / base, 0, 1)
        c = c if prev is None else np.maximum(c, prev)
        prev = c
        cp = passo(c, lo, hi).astype(np.float32)
        if frente is not None:
            vao, marg = frente
            ocup = np.where((a0 * cp).sum(axis=0) > 0.5)[0]
            if len(ocup) and ocup[0] <= xl + 0.15 * lw:
                quebras = np.where(np.diff(ocup) > vao * lw)[0]
                fim_corrida = ocup[quebras[0]] if len(quebras) else ocup[-1]
                fr = max(fr, float(fim_corrida))
            g = np.clip((fr + marg * lw - xs) / max(0.02 * lw, 1.0), 0, 1).astype(np.float32)
            cp = cp * g[None, :]
        out.append(cp)
    out[-1] = np.ones_like(out[-1])
    return out


def coberturas_frente(seq, a0, lim, suave, minpx, rampa=0, croma=0.0):
    """Cobertura por FRENTE (varredura E→D), para quando o layout do gerador não bate com o da logo oficial (então a razão de
    brilho por pixel não vale): em cada quadro alinhado (ordem de DESENHO), a frente é a coluna mais à direita, dentro da caixa
    da logo oficial, com ≥ `minpx` pixels de tinta (luma > lim); nunca recua. Revela os pixels OFICIAIS à esquerda da frente,
    com borda suave de `suave`·largura da logo. A forma exibida continua sendo 100% a oficial; do gerador só vem o ritmo."""
    cols = np.where((a0 > 0.02).any(axis=0))[0]
    xl, xr = int(cols.min()), int(cols.max() + 1)
    lw = xr - xl
    xs = np.arange(a0.shape[1], dtype=np.float32)
    ini = float(xl) - suave * lw
    fr, frentes = ini, []
    for G in seq:
        if croma > 0:  # tinta = cor saturada (amarelo/vermelho): ignora pincel/caneta cinza que o gerador desenha à frente da pintura
            tinta = (((G.max(axis=2) - G.min(axis=2)) > croma) & (G.max(axis=2) > lim))[:, xl:xr].sum(axis=0)
        else:
            tinta = (luma(G) > lim)[:, xl:xr].sum(axis=0)
        idx = np.where(tinta >= minpx)[0]
        if len(idx):
            fr = max(fr, float(xl + idx.max()))
        frentes.append(fr)
    if rampa > 0:  # o vídeo já começa com o começo da logo pronto: antes dele, a frente sobe de zero até lá em `rampa` quadros
        alvo = frentes[min(rampa, len(frentes) - 1)]
        for t in range(min(rampa, len(frentes))):
            frentes[t] = ini + (alvo - ini) * t / rampa
    out = []
    for fr in frentes:
        g = np.clip((fr - xs) / max(suave * lw, 1.0) + 0.5, 0, 1).astype(np.float32)
        g = g * g * (3 - 2 * g)
        out.append(np.repeat(g[None, :], a0.shape[0], axis=0))
    out[-1] = np.ones_like(out[-1])
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cob-fonte", choices=["brilho", "frente"], default="brilho", help="cobertura: 'brilho' (razão por pixel; layout do gerador = oficial) ou 'frente' (varredura E→D; ritmo do gerador)")
    ap.add_argument("--frente-lim", type=float, default=0.30, help="cob-fonte frente: luma mínima de 'tinta'")
    ap.add_argument("--frente-suave", type=float, default=0.03, help="cob-fonte frente: borda suave (fração da largura da logo)")
    ap.add_argument("--frente-rampa", type=int, default=0, help="cob-fonte frente: quadros iniciais em que a frente sobe de zero até a posição medida")
    ap.add_argument("--frente-croma", type=float, default=0.0, help="cob-fonte frente: se > 0, tinta = pixel com (max−min dos canais) > este valor (ignora cinzas, como o pincel)")
    ap.add_argument("--frente-minpx", type=int, default=3, help="cob-fonte frente: pixels de tinta mínimos na coluna")
    ap.add_argument("--nome", required=True)
    ap.add_argument("--quadros", required=True, help="zip com os quadros PNG do Wan")
    ap.add_argument("--entrada", required=True, help="pasta com <nome>-logo.png e <nome>.json (p4-preparar-entradas)")
    ap.add_argument("--saida", required=True)
    ap.add_argument("--modo", choices=["direto", "luz", "cobertura"], default="direto")
    ap.add_argument("--luz-de", default=None, help="zip de outra geração (placa de luz) usado como fonte de luz no modo 'luz'")
    ap.add_argument("--ganho", type=float, default=1.0, help="ganho da luz no modo 'luz'")
    ap.add_argument("--dil", type=int, default=2, help="dilatação da silhueta em px do quadro de geração")
    ap.add_argument("--lo", type=float, default=0.14, help="limiar baixo da luz fora da silhueta (0..1)")
    ap.add_argument("--hi", type=float, default=0.32, help="limiar alto da luz fora da silhueta (0..1)")
    ap.add_argument("--rampa-in", type=int, default=6)
    ap.add_argument("--rampa-out", type=int, default=8)
    ap.add_argument("--sigma-cob", type=float, default=6.0, help="cobertura: desfoque (px) da razão de brilho")
    ap.add_argument("--cob-lo", type=float, default=0.25)
    ap.add_argument("--cob-hi", type=float, default=0.80)
    ap.add_argument("--ponta", type=float, default=0.0, help="cobertura: ganho do brilho na frente da revelação (0 = desligado)")
    ap.add_argument("--frente-vao", type=float, default=0.0, help="cobertura: trava da escrita E→D; vão máx. (fração da largura da logo) que ainda conta como contínuo; 0 = desligada; ex.: 0.08")
    ap.add_argument("--frente-margem", type=float, default=0.10, help="cobertura: folga à frente da escrita, em fração da largura da logo")
    ap.add_argument("--sem-reverter", action="store_true", help="cobertura: os quadros já estão na ordem de desenho")
    ap.add_argument("--ordem", choices=["direto", "pingpong"], default="direto")
    ap.add_argument("--primeiro", type=int, default=0, help="usa só os quadros a partir deste índice (ordem do zip)")
    ap.add_argument("--ultimo", type=int, default=-1, help="usa só até este índice (inclusive); -1 = todos")
    ap.add_argument("--export", nargs=2, type=int, required=True, metavar=("L", "A"), help="tamanho exportado (px)")
    ap.add_argument("--espera-ms", type=int, default=400, help="o primeiro quadro fica parado este tempo")
    ap.add_argument("--fps", type=float, default=24.0)
    ap.add_argument("--qualidade", type=int, default=80)
    ap.add_argument("--lossless", action="store_true")
    ap.add_argument("--sem-webp", action="store_true")
    a = ap.parse_args()

    ent, sai = Path(a.entrada), Path(a.saida)
    (sai / "quadros").mkdir(parents=True, exist_ok=True)
    meta = json.loads((ent / f"{a.nome}.json").read_text(encoding="utf-8"))
    W, H = meta["quadro"]
    lw, lh = meta["logo_no_quadro"]
    x0, y0 = meta["posicao"]

    logo = np.asarray(Image.open(ent / f"{a.nome}-logo.png").convert("RGBA"), dtype=np.float32) / 255.0
    a0 = logo[..., 3]
    O = logo[..., :3] * a0[..., None]  # pré-multiplicado, sobre preto

    Gs = ler_quadros(a.quadros)
    fim = len(Gs) if a.ultimo < 0 else a.ultimo + 1
    Gs = Gs[a.primeiro:fim]
    if a.ordem == "pingpong":
        Gs = Gs + Gs[-2:0:-1]
    Gref = Gs[0]
    fonte_luz = None
    if a.luz_de:  # placa de luz: outra geração, reamostrada para o quadro da logo
        fonte_luz = [cv2.resize(q, (W, H), interpolation=cv2.INTER_LINEAR) for q in ler_quadros(a.luz_de)][a.primeiro:fim]
        Gref = fonte_luz[0]
        Gs = fonte_luz

    sil = (a0 > 0.02).astype(np.uint8)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * a.dil + 1, 2 * a.dil + 1))
    Mduro = cv2.dilate(sil, k).astype(np.float32)
    M = np.maximum(cv2.GaussianBlur(Mduro, (0, 0), max(a.dil / 2, 0.6)), sil.astype(np.float32))[..., None]
    regiao = cv2.dilate(sil, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))).astype(bool)

    cobs = None
    if a.modo == "cobertura":
        seq = Gs if a.sem_reverter else Gs[::-1]
        if a.cob_fonte == "frente":
            cobs = coberturas_frente(seq, a0, a.frente_lim, a.frente_suave, a.frente_minpx, a.frente_rampa, a.frente_croma)
        else:
            cobs = coberturas(seq, M, a0, a.sigma_cob, a.cob_lo, a.cob_hi, (a.frente_vao, a.frente_margem) if a.frente_vao > 0 else None)
        Gs = seq
    n = len(Gs)
    w = envelope(n, a.rampa_in, a.rampa_out)
    Ol = luma(O)
    linhas, rgbas, pres = [], [], []
    xs = np.arange(W, dtype=np.float32)[None, :]
    for t, G in enumerate(Gs):
        if a.modo == "cobertura":
            c = cobs[t]
            R = O * c[..., None]
            A = a0 * c
            if a.ponta > 0 and t < n - 1:  # brilho discreto só na frente da revelação
                frente = cv2.GaussianBlur(4 * c * (1 - c), (0, 0), 2.0) * cv2.dilate(sil, k).astype(np.float32)
                R = np.clip(R + a.ponta * frente[..., None] * np.array([1.0, 0.93, 0.78], np.float32), 0, 1)
                A = np.clip(np.maximum(A, R.max(axis=2)), 0, 1)
            if t == n - 1:
                R, A = O.copy(), a0.copy()
            massa = a0 * c
            tot = max(float(a0.sum()), 1e-6)
            reg = regiao & (c > 0.999)
            dif = float(np.abs(R - O)[reg].max()) if reg.any() else 0.0
            cx = float((massa * xs).sum() / massa.sum()) if massa.sum() > 1e-6 else -1.0
            linhas.append({"t": t, "revelada": round(float(massa.sum() / tot), 4), "centroide_x": round(cx, 1),
                           "dif_max_nos_pixels_revelados": round(dif, 6), "ssim": 1.0 if dif == 0 else round(1 - dif, 4),
                           "estrutura": 1.0 if dif == 0 else round(1 - dif, 4),
                           "psnr_db": 99.0 if dif == 0 else round(-20 * float(np.log10(max(dif, 1e-6))), 2),
                           "luz_max_fora": 0.0, "difere_do_oficial": bool(np.abs(R - O).max() > 0)})
        else:
            mx = G.max(axis=2, keepdims=True)
            L = G * passo(mx, a.lo, a.hi)
            if a.modo == "direto":
                dentro = (1 - w[t]) * O + w[t] * G
            else:
                ganho_luz = np.maximum(G - Gref, 0) if fonte_luz is None else np.maximum(luma(G) - luma(Gref), 0)[..., None]
                dentro = O + w[t] * a.ganho * ganho_luz * (a0[..., None] if fonte_luz is not None else 1.0)
            R = np.clip(M * dentro + (1 - M) * w[t] * (L if fonte_luz is None else 0), 0, 1)
            A = np.clip(np.maximum(a0, R.max(axis=2)), 0, 1)
            if w[t] == 0.0:  # peso 0 = a logo oficial, sem arredondamento nem alfa extra
                R, A = O.copy(), a0.copy()
            s_map, e_map = mapas_ssim(Ol, luma(R))
            mse = float(((R - O) ** 2)[regiao].mean())
            psnr = 99.0 if mse < 1e-12 else float(10 * np.log10(1 / mse))
            fora = float(R.max(axis=2)[~regiao].max()) if (~regiao).any() else 0.0
            linhas.append({"t": t, "w": round(float(w[t]), 4), "ssim": round(float(s_map[regiao].mean()), 4),
                           "estrutura": round(float(e_map[regiao].mean()), 4), "psnr_db": round(psnr, 2),
                           "luz_max_fora": round(fora, 3), "difere_do_oficial": bool(np.abs(R - O).max() > 0)})
        pres.append((R, A))
        rgba = para_rgba8(R, A)
        rgbas.append(rgba)
        Image.fromarray(rgba, "RGBA").save(sai / "quadros" / f"{t:03d}.png")

    # exportação: recorta a caixa da logo e reduz ao tamanho exibido × 2 (pré-multiplicado, INTER_AREA)
    EL, EA = a.export
    exp = []
    for (R, A) in pres:
        p, al = premult_resize(R[y0:y0 + lh, x0:x0 + lw], A[y0:y0 + lh, x0:x0 + lw], (EL, EA))
        exp.append(para_rgba8(p, al))
    p0, al0 = premult_resize(O[y0:y0 + lh, x0:x0 + lw], a0[y0:y0 + lh, x0:x0 + lw], (EL, EA))
    ref_exp = para_rgba8(p0, al0)
    Image.fromarray(ref_exp, "RGBA").save(sai / "referencia-oficial-exportada.png")
    ig_ini = bool((exp[0] == ref_exp).all())
    ig_fim = bool((exp[-1] == ref_exp).all())

    # folha de contato (sobre grafite), até 12 quadros, 4 por linha
    idx = list(range(0, n, max(1, n // 12)))
    if idx[-1] != n - 1:
        idx.append(n - 1)
    colunas = 4
    linhas_f = (len(idx) + colunas - 1) // colunas
    folha = Image.new("RGB", (colunas * W, linhas_f * H), (0, 0, 0))
    for j, t in enumerate(idx):
        im = Image.fromarray(rgbas[t], "RGBA")
        fundo = Image.new("RGB", (W, H), (0x1B, 0x1B, 0x1D))
        fundo.paste(im, mask=im.split()[3])
        folha.paste(fundo, ((j % colunas) * W, (j // colunas) * H))
    folha.save(sai / "folha-contato.png")

    res = {
        "nome": a.nome, "modo": a.modo, "quadros": n, "ordem": a.ordem, "indices_origem": [a.primeiro, fim - 1],
        "params": {"ganho": a.ganho, "dil": a.dil, "lo": a.lo, "hi": a.hi, "rampa_in": a.rampa_in, "rampa_out": a.rampa_out,
                   "sigma_cob": a.sigma_cob, "cob_lo": a.cob_lo, "cob_hi": a.cob_hi, "cob_fonte": a.cob_fonte, "frente_lim": a.frente_lim, "frente_suave": a.frente_suave, "frente_minpx": a.frente_minpx, "frente_rampa": a.frente_rampa, "frente_croma": a.frente_croma, "frente_vao": a.frente_vao, "frente_margem": a.frente_margem, "ponta": a.ponta, "luz_de": bool(a.luz_de)},
        "entrada_logo_sha256": sha256(ent / f"{a.nome}-logo.png"), "quadros_zip_sha256": sha256(a.quadros),
        "primeiro_igual_oficial": ig_ini, "ultimo_igual_oficial": ig_fim,
        "ssim_min": min(l["ssim"] for l in linhas), "estrutura_min": min(l["estrutura"] for l in linhas),
        "psnr_min_db": min(l["psnr_db"] for l in linhas),
    }
    if a.modo == "cobertura":
        rv = [l["revelada"] for l in linhas]
        cxs = [l["centroide_x"] for l in linhas if l["revelada"] >= 0.02]
        res["revelacao"] = {
            "monotonica": all(rv[i + 1] >= rv[i] - 1e-6 for i in range(len(rv) - 1)),
            "quadros_parcialmente_revelados": sum(1 for r in rv if 0.02 < r < 0.98),
            "revelada_primeiro_quadro": rv[0], "revelada_ultimo_quadro": rv[-1],
            "centroide_x_nos_parciais": [l["centroide_x"] for l in linhas if 0.02 < l["revelada"] < 0.98],
            "centroide_nao_decresce": bool(len(cxs) > 2 and all(cxs[i + 1] >= cxs[i] - 3 for i in range(len(cxs) - 1)) and cxs[-1] > cxs[0]),
        }
    res["por_quadro"] = linhas
    (sai / "medidas.json").write_text(json.dumps(res, indent=1, ensure_ascii=False), encoding="utf-8")

    if not a.sem_webp:
        dur_base = 1000.0 / a.fps
        durs, acc = [], 0.0
        for i in range(n):  # distribui 41,67 ms em inteiros (41/42) sem acumular erro
            acc += dur_base
            durs.append(int(round(acc)) - sum(durs))
        durs[0] += a.espera_ms
        imgs = [Image.fromarray(x, "RGBA") for x in exp]
        destino = sai / f"{a.nome}.webp"
        kw = dict(save_all=True, append_images=imgs[1:], duration=durs, loop=1, method=6, exact=True)
        if a.lossless:
            kw.update(lossless=True, quality=100, minimize_size=True)
        else:
            kw.update(lossless=False, quality=a.qualidade, minimize_size=True)
        imgs[0].save(destino, "WEBP", **kw)
        # relê o WebP e mede o que o navegador vai mostrar (último quadro contra a logo oficial exportada)
        dec = Image.open(destino)
        quad = []
        for i in range(getattr(dec, "n_frames", 1)):
            dec.seek(i)
            quad.append(np.asarray(dec.convert("RGBA"), dtype=np.float32) / 255.0)

        def sobre_preto(q):
            return q[..., :3] * q[..., 3:4]

        refp = sobre_preto(ref_exp.astype(np.float32) / 255.0)

        def psnr(x, y):
            m = float(((x - y) ** 2).mean())
            return 99.0 if m < 1e-12 else float(10 * np.log10(1 / m))

        res["webp"] = {"arquivo": str(destino), "bytes": destino.stat().st_size, "sha256": sha256(destino), "dim": [EL, EA],
                       "quadros": len(quad), "loop": dec.info.get("loop"), "duracao_total_ms": int(sum(durs)),
                       "lossless": bool(a.lossless), "qualidade": None if a.lossless else a.qualidade,
                       "psnr_primeiro_vs_oficial_db": round(psnr(sobre_preto(quad[0]), refp), 2),
                       "psnr_ultimo_vs_oficial_db": round(psnr(sobre_preto(quad[-1]), refp), 2),
                       "ultimo_bit_a_bit": bool((np.round(quad[-1] * 255) == ref_exp).all())}
        (sai / "medidas.json").write_text(json.dumps(res, indent=1, ensure_ascii=False), encoding="utf-8")
    print(json.dumps({k_: v for k_, v in res.items() if k_ not in ("por_quadro",)}, ensure_ascii=False)[:3000])


if __name__ == "__main__":
    main()
