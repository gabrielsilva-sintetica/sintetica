"""Varredura das seções de cada planeta da galáxia, por código (sem IA). Pedido do Gabriel (31/10): "Tudo de todo
projeto tá nos repositórios". Lê o repositório de cada projeto de cliente e grava em painel.project_sections as seções
reais (Sistema de Parcerias da K2CON; Admin, App e WebApp, Site do IOCUS...), com o tamanho, a atividade, o deploy e o
porquê. A máquina viva da VPS chama de novo quando surge projeto ou pasta nova; a saída diz o que é novo.

Regras:
  * O mapa `secoes.json` (ao lado) dá nome, tipo e agrupamento; frentes sem código vêm do MD de contexto (`contexto`).
  * Pasta com manifesto (package.json, Cargo.toml, build.gradle, pyproject.toml, go.mod) em `apps/*`, `services/*` ou
    na raiz do repositório, que o mapa não cita nem ignora, vira seção nova sozinha (tipo pelo nome da pasta).
  * Seção de repositório que sumiu do mapa e das pastas vira `archived` (nada é apagado).
  * O ref lido é o mais novo entre HEAD e origin/HEAD (o clone local pode estar atrás do GitHub). `--buscar` faz fetch.

Uso: python scripts/galaxia/varrer_secoes.py [--projeto iocus] [--buscar] [--simular] [--raiz /srv/repos]
  --raiz: onde clonar o repositório quando a pasta do mapa não existe (VPS); usa GITHUB_READ_TOKEN se houver.
Saída (stdout): JSON {"secoes": [{project, slug, name, kind, action, ...}], "novas": [...], "arquivadas": [...]}.
Chaves: A2A_SUPABASE_URL e A2A_SUPABASE_KEY do ambiente ou de ~/.sintetica/painel-prod.env.
"""
import argparse
import datetime as dt
import json
import os
import pathlib
import re
import subprocess
import sys
import urllib.request

AQUI = pathlib.Path(__file__).resolve().parent
RAIZ_REPO = AQUI.parent.parent
MANIFESTOS = ('package.json', 'Cargo.toml', 'build.gradle', 'build.gradle.kts', 'pyproject.toml', 'go.mod')
DEPLOYS = {'vercel.json': 'vercel', 'fly.toml': 'fly', 'Dockerfile': 'docker', 'eas.json': 'expo', 'app.json': 'expo',
           'build.gradle': 'android', 'build.gradle.kts': 'android', 'twa-manifest.json': 'android', '.iss': 'instalador_windows'}
NOMES_DE_DEPLOY = {'vercel': 'Vercel', 'fly': 'Fly', 'docker': 'contêiner', 'expo': 'Expo', 'android': 'Android',
                   'instalador_windows': 'instalador Windows'}
TIPOS = {'admin': 'admin', 'api': 'api', 'backend': 'api', 'server': 'api', 'site': 'site', 'web': 'site', 'landing': 'site',
         'portal': 'portal', 'app': 'app', 'mobile': 'app', 'agent': 'agent', 'agente': 'agent', 'worker': 'agent'}


# ---------------------------------------------------------------- banco
def env():
    valores = dict(os.environ)
    caminho = pathlib.Path.home() / '.sintetica' / 'painel-prod.env'
    if caminho.exists():
        for linha in caminho.read_text(encoding='utf-8').splitlines():
            if '=' in linha and not linha.lstrip().startswith('#'):
                k, v = linha.split('=', 1)
                valores.setdefault(k.strip(), v.strip().strip('"'))
    return valores


def rpc(e, funcao, p):
    base, chave = e['A2A_SUPABASE_URL'], e['A2A_SUPABASE_KEY']
    req = urllib.request.Request(
        f'{base}/rest/v1/rpc/{funcao}', data=json.dumps({'p': p}).encode('utf-8'), method='POST',
        headers={'apikey': chave, 'Authorization': f'Bearer {chave}', 'Content-Profile': 'painel',
                 'Accept-Profile': 'painel', 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode('utf-8'))


# ---------------------------------------------------------------- git
def git(pasta, *args):
    r = subprocess.run(['git', '-C', str(pasta), *args], capture_output=True, text=True, encoding='utf-8')
    return r.stdout.strip() if r.returncode == 0 else ''


def ref_mais_novo(pasta):
    melhores = []
    for ref in ('HEAD', 'origin/HEAD'):
        quando = git(pasta, 'log', '-1', '--format=%ct', ref)
        if quando:
            melhores.append((int(quando), ref))
    return max(melhores)[1] if melhores else None


def abrir_repo(repo, raiz, buscar):
    pasta = pathlib.Path(repo.get('pasta', ''))
    if not (pasta / '.git').exists() and raiz:
        pasta = pathlib.Path(raiz) / re.sub(r'[^a-zA-Z0-9_-]', '-', repo['url'].rstrip('/').split('/')[-1])
        if not pasta.exists():
            url = repo['url']
            token = os.environ.get('GITHUB_READ_TOKEN') or env().get('GITHUB_READ_TOKEN')
            if token:
                url = url.replace('https://', f'https://x-access-token:{token}@')
            subprocess.run(['git', 'clone', '--quiet', '--filter=blob:none', url, str(pasta)], capture_output=True)
    if not (pasta / '.git').exists():
        return None, None
    if buscar:
        git(pasta, 'fetch', '--quiet', 'origin')
    return pasta, ref_mais_novo(pasta)


def medir(pasta, ref, caminhos):
    arquivos = git(pasta, 'ls-tree', '-r', '--name-only', ref, '--', *caminhos).splitlines()
    commits = git(pasta, 'rev-list', '--count', ref, '--', *caminhos)
    ultimo = git(pasta, 'log', '-1', '--format=%cI', ref, '--', *caminhos)
    desde = ''
    if ultimo:
        # janela de 30 dias até o último commit do repositório (o clone pode estar parado; o ritmo é o do projeto)
        desde = git(pasta, 'log', '-1', '--format=%cI', ref)
    recentes = 0
    if desde:
        inicio = (dt.datetime.fromisoformat(desde) - dt.timedelta(days=30)).isoformat()
        recentes = int(git(pasta, 'rev-list', '--count', f'--since={inicio}', ref, '--', *caminhos) or 0)
    alvos = sorted({alvo for a in arquivos for nome, alvo in DEPLOYS.items()
                    if a.rsplit('/', 1)[-1] == nome or (nome.startswith('.') and a.endswith(nome))})
    return {'files': len(arquivos), 'commits': int(commits or 0), 'commits_30d': recentes,
            'last_commit_at': ultimo or None, 'deploy': {'targets': alvos} if alvos else {}}


def candidatas(pasta, ref):
    """Pastas com manifesto em apps/*, services/* e na raiz (fora o próprio repositório)."""
    todos = git(pasta, 'ls-tree', '-r', '--name-only', ref).splitlines()
    achadas = set()
    for a in todos:
        partes = a.split('/')
        if partes[-1] not in MANIFESTOS:
            continue
        if len(partes) == 2:
            achadas.add(partes[0])
        elif len(partes) == 3 and partes[0] in ('apps', 'services'):
            achadas.add('/'.join(partes[:2]))
    return sorted(achadas)


def tipo_pelo_nome(nome):
    for parte in re.split(r'[-_/]', nome.lower())[::-1]:
        if parte in TIPOS:
            return TIPOS[parte]
    return 'module'


def slugify(t):
    import unicodedata
    t = unicodedata.normalize('NFD', t).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', t).strip('-')[:63]


def data_br(iso):
    return dt.datetime.fromisoformat(iso).strftime('%d/%m/%Y') if iso else 'sem commit'


def porque_do_repo(repo_nome, caminhos, m):
    deploy = ', '.join(NOMES_DE_DEPLOY[t] for t in m['deploy'].get('targets', []))
    return (f"{' + '.join(caminhos)} no repositório {repo_nome}: {m['commits']} commits, {m['files']} arquivos, "
            f"último commit em {data_br(m['last_commit_at'])}, {m['commits_30d']} commits nos 30 dias antes do último do "
            f"repositório" + (f'; publica em {deploy}' if deploy else '') + '.')


# ---------------------------------------------------------------- varredura
def varrer(mapa, projeto_so, raiz, buscar):
    agora = dt.datetime.now(dt.timezone.utc).isoformat()
    for slug_proj, conf in mapa['projetos'].items():
        if projeto_so and slug_proj != projeto_so:
            continue
        citadas = {c for s in conf.get('secoes', []) for c in s.get('pastas', [])}
        ignorar = set(conf.get('ignorar', []))
        repos = []
        for repo in conf.get('repos', []):
            pasta, ref = abrir_repo(repo, raiz, buscar)
            repos.append((repo, pasta, ref))
            if pasta is None:
                print(f'aviso: repositório de {slug_proj} não encontrado ({repo.get("pasta")}, {repo["url"]})', file=sys.stderr)
        for s in conf.get('secoes', []):
            item = {'project': slug_proj, 'slug': s['slug'], 'name': s['nome'], 'kind': s['tipo'],
                    'summary': s.get('resumo'), 'scanned_at': agora}
            if s.get('pastas'):
                repo, pasta, ref = next(((r, p, f) for r, p, f in repos if p is not None), (None, None, None))
                if pasta is None:
                    continue
                m = medir(pasta, ref, s['pastas'])
                if m['files'] == 0:
                    continue
                nome_repo = repo['url'].rstrip('/').split('github.com/')[-1]
                item.update(m, source_kind='repo', repo_url=repo['url'], repo_paths=s['pastas'],
                            status='active' if m['commits_30d'] else 'idle',
                            porque=porque_do_repo(nome_repo, s['pastas'], m), metadata={'ref': ref, 'origem': 'mapa'})
            else:
                item.update(source_kind='context', source_doc=s.get('contexto'), status=s.get('estado', 'planned'),
                            porque=f"Frente do cliente descrita em {s.get('contexto')}; "
                                   + ('em produção fora de repositório nosso.' if s.get('estado') == 'active'
                                      else 'ainda sem código no repositório.'),
                            metadata={'origem': 'contexto'})
            yield item
        for repo, pasta, ref in repos:
            if pasta is None:
                continue
            nome_repo = repo['url'].rstrip('/').split('github.com/')[-1]
            for c in candidatas(pasta, ref):
                if c in citadas or c in ignorar or c.split('/')[0] in ignorar - {'apps', 'services'}:
                    continue
                m = medir(pasta, ref, [c])
                nome = c.split('/')[-1]
                yield {'project': slug_proj, 'slug': slugify(nome), 'name': nome, 'kind': tipo_pelo_nome(nome),
                       'source_kind': 'repo', 'repo_url': repo['url'], 'repo_paths': [c], 'scanned_at': agora,
                       'status': 'active' if m['commits_30d'] else 'idle', **m,
                       'porque': porque_do_repo(nome_repo, [c], m) + ' Achada sozinha pela varredura (pasta com manifesto).',
                       'metadata': {'ref': ref, 'origem': 'pasta_nova'}}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--projeto')
    ap.add_argument('--buscar', action='store_true')
    ap.add_argument('--simular', action='store_true')
    ap.add_argument('--raiz')
    ap.add_argument('--mapa', default=str(AQUI / 'secoes.json'))
    a = ap.parse_args()
    mapa = json.loads(pathlib.Path(a.mapa).read_text(encoding='utf-8'))
    itens = list(varrer(mapa, a.projeto, a.raiz, a.buscar))
    saida = {'secoes': [], 'novas': [], 'arquivadas': []}
    if a.simular:
        saida['secoes'] = itens
        print(json.dumps(saida, ensure_ascii=False, indent=1))
        return
    e = env()
    for it in itens:
        r = rpc(e, 'upsert_project_section', it)
        linha = {k: it.get(k) for k in ('project', 'slug', 'name', 'kind', 'status', 'source_kind')} | {'action': r['action']}
        saida['secoes'].append(linha)
        if r['action'] == 'created':
            saida['novas'].append(linha)
    # seção de repositório que sumiu: arquivada (só nos projetos varridos e com repositório aberto)
    vistos = {(i['project'], i['slug']) for i in itens}
    projetos = [a.projeto] if a.projeto else list(mapa['projetos'])
    for proj in projetos:
        atuais = rpc(e, 'list_project_sections', {'project': proj})['items']
        for s in atuais:
            if s.get('source_kind') == 'repo' and (proj, s['slug']) not in vistos and any(
                    i['project'] == proj and i.get('source_kind') == 'repo' for i in itens):
                rpc(e, 'upsert_project_section', {'project': proj, 'slug': s['slug'], 'status': 'archived'})
                saida['arquivadas'].append({'project': proj, 'slug': s['slug']})
    print(json.dumps(saida, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
