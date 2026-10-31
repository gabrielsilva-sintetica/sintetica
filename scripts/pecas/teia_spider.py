# Peças da teia do Spider (feitas pelos Workers da frota): baixa do bucket `spider-pecas` e trata para o painel.
# Uso (da raiz do repositório):
#   python scripts/pecas/teia_spider.py baixar            # bucket -> C:\dev\_painel_assets_originais\spider\teia\
#   python scripts/pecas/teia_spider.py tratar            # originais -> apps/painel/public/painel/spider/teia/
# Tratamento: nós em WebP 512 (o fundo preto some na tela: a teia desenha os nós em modo aditivo), fundo em WebP até 2752 px de
# largura, banner em WebP até 2048 px, loop em WebM VP9 (sem alfa: a tela mistura em "screen", o preto vira transparente).
import json
import os
import pathlib
import subprocess
import sys
import urllib.request

RAIZ = pathlib.Path(__file__).resolve().parents[2]
ORIGINAIS = pathlib.Path(os.environ.get('SPIDER_ORIGINAIS', r'C:\dev\_painel_assets_originais\spider\teia'))
SAIDA = RAIZ / 'apps/painel/public/painel/spider/teia'
BUCKET = 'spider-pecas'
NOS = ['no-sol', 'no-diretor', 'no-gerente', 'no-industria', 'no-worker']


def credencial(nome):
    if os.environ.get(nome):
        return os.environ[nome]
    for arq in [pathlib.Path.home() / '.a2a' / 'env', pathlib.Path.home() / '.sintetica' / 'painel-supabase-a2.env.local', pathlib.Path.home() / '.sintetica' / 'painel-prod.env']:
        if arq.exists():
            for linha in arq.read_text(encoding='utf-8').splitlines():
                if linha.startswith(nome + '='):
                    return linha.split('=', 1)[1].strip().strip('"\'')
    raise SystemExit(f'falta {nome}')


def pedir(url, chave, corpo=None):
    req = urllib.request.Request(url, data=json.dumps(corpo).encode() if corpo is not None else None, headers={'apikey': chave, 'Authorization': f'Bearer {chave}', 'Content-Type': 'application/json'})
    return urllib.request.urlopen(req, timeout=120)


def baixar():
    url, chave = credencial('A2A_SUPABASE_URL').rstrip('/'), credencial('A2A_SUPABASE_KEY')
    itens = json.load(pedir(f'{url}/storage/v1/object/list/{BUCKET}', chave, {'prefix': '', 'limit': 100}))
    ORIGINAIS.mkdir(parents=True, exist_ok=True)
    for it in itens:
        nome = it['name']
        if not it.get('id'):
            continue
        destino = ORIGINAIS / nome
        with pedir(f'{url}/storage/v1/object/{BUCKET}/{nome}', chave) as r, open(destino, 'wb') as f:
            f.write(r.read())
        print(f'{nome}: {destino.stat().st_size} bytes')
    if not itens:
        print('o bucket spider-pecas ainda está vazio')


def tratar():
    from PIL import Image
    SAIDA.mkdir(parents=True, exist_ok=True)

    def achar(base, exts=('.png', '.jpg', '.jpeg', '.webp')):
        for e in exts:
            p = ORIGINAIS / (base + e)
            if p.exists():
                return p
        return None

    for no in NOS:
        origem = achar(no)
        if not origem:
            print(f'{no}: falta')
            continue
        im = Image.open(origem).convert('RGB')
        im.thumbnail((512, 512), Image.LANCZOS)
        im.save(SAIDA / f'{no}.webp', quality=88, method=6)
        print(f'{no}: {im.size} -> {(SAIDA / (no + ".webp")).stat().st_size} bytes')
    for base, largura, qual in [('teia-fundo', 2752, 80), ('banner', 2048, 82)]:
        origem = achar(base)
        if not origem:
            print(f'{base}: falta')
            continue
        im = Image.open(origem).convert('RGB')
        if im.width > largura:
            im = im.resize((largura, round(im.height * largura / im.width)), Image.LANCZOS)
        im.save(SAIDA / f'{base}.webp', quality=qual, method=6)
        print(f'{base}: {im.size} -> {(SAIDA / (base + ".webp")).stat().st_size} bytes')
    video = ORIGINAIS / 'teia-loop.mp4'
    if video.exists():
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(video), '-an', '-vf', 'scale=1280:-2', '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '40', '-row-mt', '1', str(SAIDA / 'teia-loop.webm')], check=True)
        print(f'teia-loop: {(SAIDA / "teia-loop.webm").stat().st_size} bytes')
    else:
        print('teia-loop: falta')


if __name__ == '__main__':
    {'baixar': baixar, 'tratar': tratar}.get(sys.argv[1] if len(sys.argv) > 1 else '', lambda: print(__doc__))()
