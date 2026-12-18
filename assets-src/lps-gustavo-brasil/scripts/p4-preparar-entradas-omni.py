#!/usr/bin/env python3
"""P4 (logos animadas), caminho Gemini Omni: coloca cada logo oficial no centro de um quadro 16:9 PRETO (1920x1080), porque o Omni só
aceita 16:9 e 9:16 (videos-gratis-e-wan.md §1.4). Gera, em <pasta-saida>/:
  omni-<nome>.png        RGB opaco (logo sobre preto) = o que se anexa no Gemini
  omni-<nome>-logo.png   a logo oficial RGBA no mesmo quadro (usada na composição)
  omni-<nome>.json       mesmo formato do p4-preparar-entradas.py (quadro, posição, hashes)
Sem credencial, sem dado pessoal. Uso: python -I p4-preparar-entradas-omni.py <repo-k2con> <pasta-saida>"""
import hashlib
import json
import sys
from pathlib import Path

from PIL import Image

REPO = Path(sys.argv[1])
SAIDA = Path(sys.argv[2])
SAIDA.mkdir(parents=True, exist_ok=True)
W, H = 1920, 1080
# nome: (arquivo oficial, largura da logo no quadro 16:9)
PECAS = {
    "ac-horizontal": ("packages/ui/src/marca/ativos/autocollection-logo-colorida-horizontal-fundo-escuro.webp", 1100),
    "ac-assinatura": ("packages/ui/src/marca/ativos/autocollection-assinatura-by-k2con-bege-fundo-escuro.webp", 1500),
    "gustavo": ("apps/lps/public/parceiros/gustavo-brasil/logo.webp", 880),
}
sha = lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()
for nome, (rel, lw) in PECAS.items():
    arq = REPO / rel
    logo = Image.open(arq).convert("RGBA")
    lh = round(logo.height * lw / logo.width)
    g = logo.resize((lw, lh), Image.LANCZOS)
    x0, y0 = (W - lw) // 2, (H - lh) // 2
    q = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    q.paste(g, (x0, y0))
    pb = Image.new("RGB", (W, H), (0, 0, 0))
    pb.paste(q, mask=q.split()[3])
    pb.save(SAIDA / f"omni-{nome}.png", optimize=True)
    q.save(SAIDA / f"omni-{nome}-logo.png")
    meta = {"nome": f"omni-{nome}", "oficial": rel, "oficial_sha256": sha(arq), "oficial_dim": [logo.width, logo.height],
            "quadro": [W, H], "logo_no_quadro": [lw, lh], "posicao": [x0, y0],
            "entrada_png_sha256": sha(SAIDA / f"omni-{nome}.png"), "entrada_png_bytes": (SAIDA / f"omni-{nome}.png").stat().st_size}
    (SAIDA / f"omni-{nome}.json").write_text(json.dumps(meta, indent=1, ensure_ascii=False), encoding="utf-8")
    print(nome, [lw, lh], [x0, y0], meta["entrada_png_bytes"], "bytes")
