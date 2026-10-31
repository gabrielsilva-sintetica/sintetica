# Pirâmide de ladrilhos de um corpo da galáxia (contrato: docs/integracoes/niveis-de-detalhe.md).
# Uso (da raiz do repositório):
#   python -X utf8 -I scripts/pecas/piramide.py cortar <imagem> --corpo pecas/estacao [--porque "..."] [--saida <pasta>] [--versao 2026-10-31a]
#   python -X utf8 -I scripts/pecas/piramide.py enxertar <imagem-4k> --corpo superficies/k2con --no 1/1/0 --pasta <pasta>
#   python -X utf8 -I scripts/pecas/piramide.py publicar <pasta>            (ladrilhos -> manifesto -> índice, bucket galaxia-lod)
#   python -X utf8 -I scripts/pecas/piramide.py catalogo [--publicar]        (corta as peças paradas do catálogo e as superfícies)
# A pasta de saída tem <corpo>/<versao>/<z>/<x>-<y>.webp e <corpo>/manifesto.json, o mesmo caminho do bucket.
import argparse
import datetime
import json
import math
import os
import pathlib
import re
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor

from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parents[2]
LADRILHO = 512
Z_TETO = 6
BUCKET = 'galaxia-lod'
PUBLICO = RAIZ / 'apps/painel/public'
SAIDA_PADRAO = pathlib.Path(os.environ.get('GALAXIA_ORIGINAIS', r'C:\dev\_painel_assets_originais\galaxia')) / 'lod'
CHAVE = re.compile(r'^(pecas|superficies|secoes|asteroides|aranhas)/[a-z0-9-]+$')  # aranhas: troncos do Spider (frente 6)


def versao_de_hoje():
    return datetime.date.today().isoformat() + 'a'


def quadrado(im: Image.Image):
    """Centra a imagem num quadrado transparente; devolve o quadrado e onde ficou o desenho (fração x0, y0, x1, y1)."""
    w, h = im.size
    if w == h:
        return im, [0, 0, 1, 1]
    lado = max(w, h)
    q = Image.new('RGBA', (lado, lado), (0, 0, 0, 0))
    x0, y0 = (lado - w) // 2, (lado - h) // 2
    q.paste(im, (x0, y0))
    return q, [round(x0 / lado, 4), round(y0 / lado, 4), round((x0 + w) / lado, 4), round((y0 + h) / lado, 4)]


def salvar(im: Image.Image, caminho: pathlib.Path, alfa: bool):
    caminho.parent.mkdir(parents=True, exist_ok=True)
    if alfa:
        im.save(caminho, 'WEBP', quality=82, alpha_quality=90, method=5)
    else:
        im.convert('RGB').save(caminho, 'WEBP', quality=82, method=5)


def cortar_nivel(im: Image.Image, z: int, pasta: pathlib.Path, alfa: bool, x0=0, y0=0):
    """Corta `im` (que já tem o lado do nível, ou de um nó dele) em ladrilhos; x0, y0 = primeiro ladrilho do nó."""
    n = im.size[0] // LADRILHO
    feitos = []
    for i in range(n):
        for j in range(n):
            t = im.crop((i * LADRILHO, j * LADRILHO, (i + 1) * LADRILHO, (j + 1) * LADRILHO))
            if alfa and t.getchannel('A').getextrema()[1] == 0:
                continue  # ladrilho todo transparente: não existe (o motor desenha nada ali)
            salvar(t, pasta / str(z) / f'{x0 + i}-{y0 + j}.webp', alfa)
            feitos.append(f'{x0 + i}-{y0 + j}')
    return feitos


def tem_alfa(im: Image.Image):
    return im.mode in ('RGBA', 'LA') and im.getchannel('A').getextrema()[0] < 255


def cortar(imagem: pathlib.Path, corpo: str, saida: pathlib.Path, versao: str, porque: str = '', origem=None):
    if not CHAVE.match(corpo):
        sys.exit(f'chave de corpo fora do contrato: {corpo}')
    im = Image.open(imagem)
    im = im.convert('RGBA') if im.mode in ('RGBA', 'LA', 'P') else im.convert('RGB')
    alfa = tem_alfa(im)
    if im.mode == 'RGBA' and not alfa:
        im = im.convert('RGB')
    im, conteudo = quadrado(im)
    # zMax: o nível que guarda toda a resolução da imagem (768 px vai ao nível de 1024, nunca perde para o de 512);
    # só desce quando a imagem passa menos de 7% do nível de baixo (550 px fica no de 512)
    zmax = max(0, min(Z_TETO, math.ceil(math.log2(im.size[0] / LADRILHO) - 0.1)))
    pasta = saida / corpo / versao
    niveis = {}
    for z in range(zmax + 1):
        lado = LADRILHO * 2 ** z
        nivel = im.resize((lado, lado), Image.LANCZOS)
        feitos = cortar_nivel(nivel, z, pasta, alfa)
        niveis[str(z)] = 'inteiro' if len(feitos) == 4 ** z else sorted(feitos)
    manifesto = {
        'corpo': corpo, 'versao': versao, 'ladrilho': LADRILHO, 'zMax': zmax, 'niveis': niveis, 'alfa': alfa,
        'conteudo': conteudo, 'porque': porque, 'origem': origem or {'arquivo': imagem.name, 'lado': im.size[0]},
        'atualizado': datetime.datetime.now().astimezone().isoformat(timespec='seconds'),
    }
    (saida / corpo / 'manifesto.json').write_text(json.dumps(manifesto, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'{corpo}: z0..{zmax}, {sum(4 ** int(z) if v == "inteiro" else len(v) for z, v in niveis.items())} ladrilhos')
    return manifesto


def enxertar(imagem: pathlib.Path, corpo: str, no: str, pasta_raiz: pathlib.Path):
    """Pedaço 4K de um nó (z/x/y) vira os níveis z+1..z+3 daquele nó; o manifesto passa a listá-los."""
    z, x, y = (int(v) for v in no.split('/'))
    caminho = pasta_raiz / corpo / 'manifesto.json'
    m = json.loads(caminho.read_text(encoding='utf-8'))
    im = Image.open(imagem)
    im = im.convert('RGBA') if m['alfa'] else im.convert('RGB')
    pasta = pasta_raiz / corpo / m['versao']
    for d in (1, 2, 3):
        zz = z + d
        if zz > Z_TETO:
            break
        lado = LADRILHO * 2 ** d
        feitos = cortar_nivel(im.resize((lado, lado), Image.LANCZOS), zz, pasta, m['alfa'], x * 2 ** d, y * 2 ** d)
        atual = m['niveis'].get(str(zz))
        if atual != 'inteiro':
            m['niveis'][str(zz)] = sorted(set(atual or []) | set(feitos))
            if len(m['niveis'][str(zz)]) == 4 ** zz:
                m['niveis'][str(zz)] = 'inteiro'
        m['zMax'] = max(m['zMax'], zz)
    m.setdefault('origem', {}).setdefault('pedacos4k', []).append([z, x, y])
    m['atualizado'] = datetime.datetime.now().astimezone().isoformat(timespec='seconds')
    caminho.write_text(json.dumps(m, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'{corpo}: nó {no} enxertado, zMax {m["zMax"]}')


def env():
    valores = {}
    for linha in (pathlib.Path.home() / '.sintetica' / 'painel-prod.env').read_text(encoding='utf-8').splitlines():
        if '=' in linha and not linha.lstrip().startswith('#'):
            k, v = linha.split('=', 1)
            valores[k.strip()] = v.strip().strip('"')
    return valores['A2A_SUPABASE_URL'].rstrip('/'), valores['A2A_SUPABASE_KEY']


def enviar(base, chave, destino: str, dados: bytes, tipo: str, cache: str):
    req = urllib.request.Request(f'{base}/storage/v1/object/{BUCKET}/{destino}', data=dados, method='POST',
                                 headers={'apikey': chave, 'Authorization': f'Bearer {chave}', 'Content-Type': tipo,
                                          'Cache-Control': cache, 'x-upsert': 'true'})
    for tentativa in range(4):
        try:
            urllib.request.urlopen(req, timeout=120).read()
            return
        except (urllib.error.URLError, TimeoutError):
            if tentativa == 3:
                raise


def garantir_bucket(base, chave):
    corpo = json.dumps({'id': BUCKET, 'name': BUCKET, 'public': True}).encode()
    req = urllib.request.Request(f'{base}/storage/v1/bucket', data=corpo, method='POST',
                                 headers={'apikey': chave, 'Authorization': f'Bearer {chave}', 'Content-Type': 'application/json'})
    try:
        urllib.request.urlopen(req, timeout=30).read()
        print('bucket criado:', BUCKET)
    except urllib.error.HTTPError as erro:
        if erro.code not in (400, 409):
            raise


def publicar(pasta_raiz: pathlib.Path):
    base, chave = env()
    garantir_bucket(base, chave)
    manifestos = sorted(pasta_raiz.glob('*/*/manifesto.json'))
    novos = {}
    for caminho in manifestos:
        m = json.loads(caminho.read_text(encoding='utf-8'))
        ladrilhos = sorted((caminho.parent / m['versao']).rglob('*.webp'))
        with ThreadPoolExecutor(8) as ex:
            list(ex.map(lambda a: enviar(base, chave, a.relative_to(pasta_raiz).as_posix(), a.read_bytes(), 'image/webp',
                                         'max-age=31536000, immutable'), ladrilhos))
        enviar(base, chave, f'{m["corpo"]}/manifesto.json', json.dumps(m, ensure_ascii=False).encode(), 'application/json', 'max-age=60')
        novos[m['corpo']] = m['versao']
        print(f'publicado {m["corpo"]} ({len(ladrilhos)} ladrilhos)')
    # índice por último: lê o que está no ar, acrescenta, grava
    try:
        with urllib.request.urlopen(f'{base}/storage/v1/object/public/{BUCKET}/indice.json?t={datetime.datetime.now().timestamp()}', timeout=30) as r:
            indice = json.loads(r.read())
    except urllib.error.HTTPError:
        indice = {'contrato': 1, 'corpos': {}}
    indice['corpos'].update(novos)
    indice['atualizado'] = datetime.datetime.now().astimezone().isoformat(timespec='seconds')
    enviar(base, chave, 'indice.json', json.dumps(indice, ensure_ascii=False).encode(), 'application/json', 'max-age=60')
    print(f'índice: {len(indice["corpos"])} corpos')


def catalogo(saida: pathlib.Path, versao: str):
    """As peças paradas do catálogo da galáxia (a imagem cheia) e as superfícies (a de 2048 px)."""
    texto = (RAIZ / 'apps/painel/components/pecas/catalogo.ts').read_text(encoding='utf-8')
    pastas = {'G': '/painel/galaxia', 'C': '/painel/comercial', 'SP': '/painel/spider'}
    feitos = set()
    for m in re.finditer(r"id: '([a-z0-9-]+)'.*?imagem: `\$\{(G|C|SP)\}/([^`]+)`", texto, re.S):
        pid, pasta, arq = m.groups()
        if pid in feitos:
            continue
        arquivo = PUBLICO / pastas[pasta].lstrip('/') / arq
        if arquivo.exists():
            feitos.add(pid)
            cortar(arquivo, f'pecas/{pid}', saida, versao, origem={'arquivo': arquivo.relative_to(RAIZ).as_posix(), 'por': 'motor-lod'})
    for arquivo in sorted((PUBLICO / 'painel/galaxia/hd').glob('superficie-*.webp')):
        chave = arquivo.stem.removeprefix('superficie-')
        cortar(arquivo, f'superficies/{chave}', saida, versao, porque='assets-src/galaxia/superficies.json',
               origem={'arquivo': arquivo.relative_to(RAIZ).as_posix(), 'por': 'motor-lod'})
    for arquivo in sorted((PUBLICO / 'painel/galaxia').glob('asteroide-*.webp')):
        cortar(arquivo, f'asteroides/{arquivo.stem.removeprefix("asteroide-")}', saida, versao,
               origem={'arquivo': arquivo.relative_to(RAIZ).as_posix(), 'por': 'motor-lod'})


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='cmd', required=True)
    c = sub.add_parser('cortar'); c.add_argument('imagem'); c.add_argument('--corpo', required=True)
    c.add_argument('--saida', default=str(SAIDA_PADRAO)); c.add_argument('--versao', default=versao_de_hoje()); c.add_argument('--porque', default='')
    e = sub.add_parser('enxertar'); e.add_argument('imagem'); e.add_argument('--corpo', required=True); e.add_argument('--no', required=True)
    e.add_argument('--pasta', default=str(SAIDA_PADRAO))
    p = sub.add_parser('publicar'); p.add_argument('pasta', nargs='?', default=str(SAIDA_PADRAO))
    k = sub.add_parser('catalogo'); k.add_argument('--saida', default=str(SAIDA_PADRAO)); k.add_argument('--versao', default=versao_de_hoje())
    k.add_argument('--publicar', action='store_true')
    a = ap.parse_args()
    if a.cmd == 'cortar':
        cortar(pathlib.Path(a.imagem), a.corpo, pathlib.Path(a.saida), a.versao, a.porque)
    elif a.cmd == 'enxertar':
        enxertar(pathlib.Path(a.imagem), a.corpo, a.no, pathlib.Path(a.pasta))
    elif a.cmd == 'publicar':
        publicar(pathlib.Path(a.pasta))
    else:
        catalogo(pathlib.Path(a.saida), a.versao)
        if a.publicar:
            publicar(pathlib.Path(a.saida))


if __name__ == '__main__':
    main()
