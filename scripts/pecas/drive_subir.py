"""Sobe arquivos de mídia (vídeos e imagens das peças) para uma pasta do Drive do painel, só com a biblioteca padrão.

Uso: python scripts/pecas/drive_subir.py <pasta-no-drive> <arquivo> [arquivo...]
  <pasta-no-drive> é criada dentro da raiz do painel (GOOGLE_DRIVE_ROOT_FOLDER_ID) se não existir; aceita "a/b".
Credenciais: GOOGLE_DRIVE_CLIENT_ID, GOOGLE_DRIVE_CLIENT_SECRET, GOOGLE_DRIVE_REFRESH_TOKEN, GOOGLE_DRIVE_ROOT_FOLDER_ID
  lidas do ambiente ou de ~/.sintetica/painel-drive-b6.env.local. Arquivo com o mesmo nome na pasta é substituído.
Imprime uma linha por arquivo: nome, id e link.
"""
import json
import mimetypes
import os
import sys
import urllib.parse
import urllib.request
import uuid
from pathlib import Path

API = "https://www.googleapis.com/drive/v3/files"


def credenciais():
    env = dict(os.environ)
    arq = Path.home() / ".sintetica" / "painel-drive-b6.env.local"
    if arq.exists():
        for linha in arq.read_text(encoding="utf-8").splitlines():
            if "=" in linha and not linha.lstrip().startswith("#"):
                k, v = linha.split("=", 1)
                env.setdefault(k.strip(), v.strip().strip('"'))
    return env


def pedir(url, dados=None, metodo=None, cab=None):
    req = urllib.request.Request(url, data=dados, method=metodo, headers=cab or {})
    with urllib.request.urlopen(req, timeout=300) as r:
        return json.loads(r.read() or b"{}")


def token(env):
    corpo = urllib.parse.urlencode({
        "client_id": env["GOOGLE_DRIVE_CLIENT_ID"], "client_secret": env["GOOGLE_DRIVE_CLIENT_SECRET"],
        "refresh_token": env["GOOGLE_DRIVE_REFRESH_TOKEN"], "grant_type": "refresh_token",
    }).encode()
    return pedir("https://oauth2.googleapis.com/token", corpo)["access_token"]


def achar(tk, nome, pai, pasta=False):
    q = f"name = '{nome}' and '{pai}' in parents and trashed = false"
    if pasta:
        q += " and mimeType = 'application/vnd.google-apps.folder'"
    r = pedir(API + "?" + urllib.parse.urlencode({"q": q, "fields": "files(id)"}), cab={"Authorization": f"Bearer {tk}"})
    return r["files"][0]["id"] if r.get("files") else None


def pasta(tk, caminho, raiz):
    pai = raiz
    for parte in [p for p in caminho.split("/") if p]:
        achado = achar(tk, parte, pai, pasta=True)
        if not achado:
            meta = {"name": parte, "mimeType": "application/vnd.google-apps.folder", "parents": [pai]}
            achado = pedir(API, json.dumps(meta).encode(), "POST",
                           {"Authorization": f"Bearer {tk}", "Content-Type": "application/json"})["id"]
        pai = achado
    return pai


def subir(tk, arq, pai):
    tipo = mimetypes.guess_type(arq.name)[0] or "application/octet-stream"
    existente = achar(tk, arq.name, pai)
    meta = {"name": arq.name} if existente else {"name": arq.name, "parents": [pai]}
    limite = uuid.uuid4().hex
    corpo = (f"--{limite}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n{json.dumps(meta)}\r\n"
             f"--{limite}\r\nContent-Type: {tipo}\r\n\r\n").encode() + arq.read_bytes() + f"\r\n--{limite}--".encode()
    base = "https://www.googleapis.com/upload/drive/v3/files"
    url = (f"{base}/{existente}" if existente else base) + "?uploadType=multipart&fields=id,webViewLink"
    return pedir(url, corpo, "PATCH" if existente else "POST",
                 {"Authorization": f"Bearer {tk}", "Content-Type": f"multipart/related; boundary={limite}"})


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        return 2
    env = credenciais()
    tk = token(env)
    destino = pasta(tk, sys.argv[1], env["GOOGLE_DRIVE_ROOT_FOLDER_ID"])
    for a in sys.argv[2:]:
        r = subir(tk, Path(a), destino)
        print(f"{Path(a).name}\t{r['id']}\t{r.get('webViewLink', '')}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
