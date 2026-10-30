"""Baixa a imagem original de um link compartilhado do ChatGPT (chatgpt.com/s/m_... ou /share/...), sem navegador.

Por que existe: o caminho preferido do Gabriel é compartilhar a geração e baixar por script, sem confirmação de
download na máquina dele. A página pública traz várias URLs `public_content/enc/<base64>`; a original é a que aponta
direto para `file_...` (as outras são `sediment://...#md`, `#unfurl` e `#thumbnail`, versões reduzidas).

Uso:  python -I scripts/pecas/baixar_link_compartilhado.py <link> <destino.(png|webp|jpg)>
Saída: caminho, bytes e dimensões (lidas do arquivo). Código 2 se não achar a original.
"""
import base64
import json
import re
import sys
import urllib.request

UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/150 Safari/537.36"}


def baixar(url: str) -> bytes:
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        return r.read()


def dimensoes(dados: bytes) -> tuple[int, int] | None:
    if dados[:8] == b"\x89PNG\r\n\x1a\n":
        return int.from_bytes(dados[16:20], "big"), int.from_bytes(dados[20:24], "big")
    if dados[:4] == b"RIFF" and dados[8:12] == b"WEBP":
        if dados[12:16] == b"VP8X":
            return 1 + int.from_bytes(dados[24:27], "little"), 1 + int.from_bytes(dados[27:30], "little")
    if dados[:2] == b"\xff\xd8":
        i = 2
        while i < len(dados) - 9:
            if dados[i] != 0xFF:
                i += 1
                continue
            marca, tam = dados[i + 1], int.from_bytes(dados[i + 2:i + 4], "big")
            if 0xC0 <= marca <= 0xCF and marca not in (0xC4, 0xC8, 0xCC):
                return int.from_bytes(dados[i + 7:i + 9], "big"), int.from_bytes(dados[i + 5:i + 7], "big")
            i += 2 + tam
    return None


def original(html: str) -> str | None:
    for url in dict.fromkeys(re.findall(r"https://chatgpt\.com/backend-api/estuary/public_content/enc/[A-Za-z0-9_=-]+", html)):
        b64 = url.rsplit("/", 1)[1]
        try:
            meta = json.loads(base64.urlsafe_b64decode(b64 + "=" * (-len(b64) % 4)))
        except ValueError:
            continue
        if ":file_" in meta.get("id", "") and "sediment://" not in meta.get("id", ""):
            return url
    return None


def main() -> int:
    if len(sys.argv) != 3:
        print(__doc__)
        return 2
    link, destino = sys.argv[1], sys.argv[2]
    html = baixar(link).decode("utf-8", "replace")
    url = original(html)
    if not url:
        print("não achei a imagem original na página compartilhada", file=sys.stderr)
        return 2
    dados = baixar(url)
    with open(destino, "wb") as f:
        f.write(dados)
    print(json.dumps({"destino": destino, "bytes": len(dados), "dimensoes": dimensoes(dados)}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
