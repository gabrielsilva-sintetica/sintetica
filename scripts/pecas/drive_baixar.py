"""Baixa os arquivos de uma pasta do Drive do painel (par do drive_subir.py), só com a biblioteca padrão.

Uso: python scripts/pecas/drive_baixar.py <pasta-no-drive> <destino-local> [--mover-para <outra-pasta-no-drive>] [--nomes a.png,b.png]
  Baixa cada arquivo da pasta (sem subpastas) para <destino-local>; com --mover-para, move o arquivo no Drive depois
  de baixar (ex.: pecas-ampliacao/entrada -> pecas-ampliacao/feitas), para não processar duas vezes. --nomes limita aos
  arquivos listados (mover só o que já foi processado, sem levar o que chegou no meio).
Credenciais: as mesmas do drive_subir.py. Imprime uma linha por arquivo baixado; nenhum arquivo = nenhuma linha.
"""
import sys
import urllib.parse
import urllib.request
from pathlib import Path

from drive_subir import API, credenciais, pasta, pedir, token


def listar(tk, pai):
    q = f"'{pai}' in parents and trashed = false and mimeType != 'application/vnd.google-apps.folder'"
    url = API + "?" + urllib.parse.urlencode({"q": q, "fields": "files(id,name)", "pageSize": 1000})
    return pedir(url, cab={"Authorization": f"Bearer {tk}"}).get("files", [])


def main():
    args = sys.argv[1:]
    if len(args) < 2:
        print(__doc__)
        return 2
    opc = {}
    for chave in ("--mover-para", "--nomes"):
        if chave in args:
            i = args.index(chave)
            opc[chave] = args[i + 1]
            args = args[:i] + args[i + 2:]
    mover = opc.get("--mover-para")
    nomes = set(opc["--nomes"].split(",")) if "--nomes" in opc else None
    env = credenciais()
    tk = token(env)
    raiz = env["GOOGLE_DRIVE_ROOT_FOLDER_ID"]
    origem = pasta(tk, args[0], raiz)  # cria a pasta se ainda não existe (a combinada com quem sobe)
    destino = Path(args[1])
    destino.mkdir(parents=True, exist_ok=True)
    alvo = pasta(tk, mover, raiz) if mover else None
    for f in listar(tk, origem):
        if nomes is not None and f["name"] not in nomes:
            continue
        req = urllib.request.Request(f"{API}/{f['id']}?alt=media", headers={"Authorization": f"Bearer {tk}"})
        with urllib.request.urlopen(req, timeout=300) as r:
            (destino / f["name"]).write_bytes(r.read())
        if alvo:
            url = f"{API}/{f['id']}?" + urllib.parse.urlencode({"addParents": alvo, "removeParents": origem, "fields": "id"})
            pedir(url, b"{}", "PATCH", {"Authorization": f"Bearer {tk}", "Content-Type": "application/json"})
        print(f"{f['name']}\t{f['id']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
