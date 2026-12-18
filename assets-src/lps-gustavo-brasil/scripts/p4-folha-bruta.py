#!/usr/bin/env python3
"""P4: folha de contato dos quadros BRUTOS de uma geração (zip de PNGs). Uso: python -I p4-folha-bruta.py <zip> <saida.png> [colunas=4] [passo=4]"""
import io
import sys
import zipfile

from PIL import Image

zp, saida = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4
passo = int(sys.argv[4]) if len(sys.argv) > 4 else 4
z = zipfile.ZipFile(zp)
ims = [Image.open(io.BytesIO(z.read(n))).convert("RGB") for n in sorted(z.namelist())]
idx = list(range(0, len(ims), passo))
if idx[-1] != len(ims) - 1:
    idx.append(len(ims) - 1)
W, H = ims[0].size
rows = (len(idx) + cols - 1) // cols
sh = Image.new("RGB", (cols * W, rows * H))
for j, t in enumerate(idx):
    sh.paste(ims[t], ((j % cols) * W, (j // cols) * H))
sh.save(saida)
print(saida, len(ims), (W, H), idx)
