#!/usr/bin/env python3
"""Receita: converte um lote de imagens para WebP (e AVIF, se disponível), com redução de largura e retomada.

Entrada: pasta (ou .tar/.tar.gz/.tgz/.zip, enviado como input do job) com PNG/JPG/TIFF/BMP.
Saída:   A2A_OUTPUT_DIR/<mesma estrutura>.webp|.avif + resumo.json (pesos antes/depois). Peso nunca vai ao Git.
Retomável: cada arquivo concluído entra no checkpoint (a2a_colab.Checkpoint).

Aceite: todos os arquivos de entrada têm saída; resumo.json lista tamanho antes/depois; nenhum arquivo da saída excede o original.
"""
import argparse
import json
import os
import shutil
import sys
import tarfile
import zipfile
from pathlib import Path

from a2a_colab import Checkpoint, pasta_de_saida, progresso

EXT = {".png", ".jpg", ".jpeg", ".tif", ".tiff", ".bmp"}


def extrair_se_arquivo(entrada, destino):
    p = Path(entrada)
    if p.is_dir():
        return p
    destino.mkdir(parents=True, exist_ok=True)
    if p.suffix == ".zip":
        with zipfile.ZipFile(p) as z:
            z.extractall(destino)
    else:
        with tarfile.open(p) as t:
            t.extractall(destino, filter="data")
    return destino


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--entrada", default="/content/in/imagens")
    ap.add_argument("--formatos", default="webp,avif")
    ap.add_argument("--qualidade", type=int, default=82)
    ap.add_argument("--largura-max", type=int, default=3840)
    a = ap.parse_args()

    from PIL import Image  # instalado pelo setup.pip do job
    formatos = [f.strip() for f in a.formatos.split(",") if f.strip()]
    if "avif" in formatos:
        try:
            import pillow_avif  # noqa: F401
        except ImportError:
            print("aviso: plugin AVIF ausente; gerando só WebP")
            formatos.remove("avif")

    saida = Path(pasta_de_saida())
    raiz = extrair_se_arquivo(a.entrada, Path(os.environ.get("A2A_CONTENT_DIR", "/content")) / "a2a" / "entrada")
    arquivos = sorted(p for p in raiz.rglob("*") if p.suffix.lower() in EXT)
    cp = Checkpoint()
    resumo = {"arquivos": [], "formatos": formatos}
    resumo_arq = saida / "resumo.json"
    if resumo_arq.exists():
        resumo = json.loads(resumo_arq.read_text(encoding="utf-8"))
    for i, arq in enumerate(arquivos, 1):
        rel = arq.relative_to(raiz).as_posix()
        if cp.is_done(rel):
            continue
        with Image.open(arq) as im:
            im.load()
            if im.width > a.largura_max:
                im = im.resize((a.largura_max, round(im.height * a.largura_max / im.width)))
            if im.mode not in ("RGB", "RGBA"):
                im = im.convert("RGBA" if "A" in im.getbands() else "RGB")
            item = {"origem": rel, "bytes_antes": arq.stat().st_size, "saidas": {}}
            for fmt in formatos:
                destino = (saida / rel).with_suffix("." + fmt)
                destino.parent.mkdir(parents=True, exist_ok=True)
                im.save(destino, fmt.upper(), quality=a.qualidade, **({"method": 6} if fmt == "webp" else {}))
                item["saidas"][fmt] = destino.stat().st_size
        resumo["arquivos"].append(item)
        cp.mark(rel)
        resumo_arq.write_text(json.dumps(resumo, ensure_ascii=False, indent=1), encoding="utf-8")
        progresso(percent=100 * i // len(arquivos), etapa=f"convertendo {rel}", feito=[rel])
    print(f"CONVERSAO_OK arquivos={len(arquivos)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
