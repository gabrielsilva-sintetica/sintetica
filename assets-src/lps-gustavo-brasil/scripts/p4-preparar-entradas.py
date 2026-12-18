#!/usr/bin/env python3
"""P4 (logos animadas): prepara as entradas do Wan 2.2 TI2V-5B.

Para cada logo oficial: centra sobre um quadro PRETO (#000000) com lados múltiplos de 32 e guarda
  <nome>.png        RGB opaco = logo composta sobre preto (é o que o gerador recebe)
  <nome>-alfa.png   máscara alfa EXATA da logo no mesmo quadro (L, 8 bits)
  <nome>-logo.png   a logo oficial redimensionada para o quadro, RGBA (usada na composição final)
  <nome>.json       quadro, escala, posição, hash SHA-256 do arquivo oficial e dos arquivos gerados
Sem credencial, sem dado pessoal. Uso: python -I p4-preparar-entradas.py <repo-k2con> <pasta-saida>
"""
import hashlib
import json
import sys
from pathlib import Path

from PIL import Image

REPO = Path(sys.argv[1])
SAIDA = Path(sys.argv[2])
SAIDA.mkdir(parents=True, exist_ok=True)

# nome: (arquivo oficial relativo ao repo, largura do quadro, altura do quadro, largura da logo no quadro)
PECAS = {
    "ac-horizontal": ("packages/ui/src/marca/ativos/autocollection-logo-colorida-horizontal-fundo-escuro.webp", 640, 224, 560),
    "ac-assinatura": ("packages/ui/src/marca/ativos/autocollection-assinatura-by-k2con-bege-fundo-escuro.webp", 704, 128, 640),
    "gustavo": ("apps/lps/public/parceiros/gustavo-brasil/logo.webp", 480, 352, 374),
}


def sha256(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


for nome, (rel, W, H, lw) in PECAS.items():
    arq = REPO / rel
    logo = Image.open(arq).convert("RGBA")
    lh = round(logo.height * lw / logo.width)
    g = logo.resize((lw, lh), Image.LANCZOS)
    # alfa pré-multiplicado antes de reduzir/ampliar evita halo: converte para premult, redimensiona, volta
    x0, y0 = (W - lw) // 2, (H - lh) // 2
    quadro = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    quadro.paste(g, (x0, y0))
    sobre_preto = Image.new("RGB", (W, H), (0, 0, 0))
    sobre_preto.paste(quadro, mask=quadro.split()[3])
    sobre_preto.save(SAIDA / f"{nome}.png")
    quadro.split()[3].save(SAIDA / f"{nome}-alfa.png")
    quadro.save(SAIDA / f"{nome}-logo.png")
    meta = {
        "nome": nome, "oficial": rel, "oficial_sha256": sha256(arq), "oficial_bytes": arq.stat().st_size,
        "oficial_dim": [logo.width, logo.height], "quadro": [W, H], "logo_no_quadro": [lw, lh], "posicao": [x0, y0],
        "entrada_png_sha256": sha256(SAIDA / f"{nome}.png"), "alfa_png_sha256": sha256(SAIDA / f"{nome}-alfa.png"),
    }
    (SAIDA / f"{nome}.json").write_text(json.dumps(meta, indent=1, ensure_ascii=False), encoding="utf-8")
    print(nome, meta["quadro"], meta["logo_no_quadro"], meta["posicao"], meta["entrada_png_sha256"][:12])
