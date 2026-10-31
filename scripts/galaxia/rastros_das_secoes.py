"""Rastro de quem trabalhou em cada seção de cada planeta, pelos commits do repositório (por código, sem IA).

Pedido do Gabriel (31/10): "ainda não vejo os workers, o que tá sendo mudado, as naves da Distilla que estiveram ali
logo antes porque fiz mudanças de frontend hoje ... Precisa fazer sentido de verdade". As mudanças de hoje nos projetos
dos clientes (o Admin do IOCUS, a Áurea) foram feitas por chats do Claude Code direto no Git: não passam pela fila da VPS
nem pelo ingest_event, então a frota não sabia delas. Aqui cada commit das últimas 48 h (de todas as branches do GitHub)
vira uma passagem na seção cujas pastas ele tocou, e a lista vai para `project_sections.metadata.rastro`, que a galáxia
lê junto com o `recent_runs` (execuções da frota marcadas na seção).

Critérios (o porquê está em apps/painel/features/agentes/frota/POSICOES.md, "Rastro na seção"):
  * seção = a de `repo_paths` que contém o arquivo (um commit pode passar por várias seções);
  * passagem = commits seguidos da mesma branch na mesma seção, com no máximo 90 min entre um e outro;
  * gesto pelos arquivos (o mesmo critério do executor da VPS): só aparência = pintar; só MD = repensar; resto = reconstruir;
  * quem: commit com coautoria do Claude é de um chat do Claude Code; se mexe em tela (tsx, jsx, css, svg, imagem) numa
    seção de front-end (admin, app, site, portal), é obra da Distilla, o subagente e método de front-end que esses chats
    seguem; o resto do chat é um worker; commit sem coautoria é de uma pessoa;
  * telas = rotas do Next/Expo tiradas do caminho (`app/(grupo)/parties/crm/page.tsx` -> `/parties/crm`).

Uso: python scripts/galaxia/rastros_das_secoes.py [--projeto iocus] [--horas 48] [--simular] [--raiz ~/.sintetica/maquina-viva/repos]
Na VPS roda pelo timer `rastros-das-secoes.timer` (scripts/galaxia/deploy/), a cada 5 min.
"""
import argparse
import datetime as dt
import json
import pathlib
import re
import sys
import urllib.request

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from varrer_secoes import AQUI, abrir_repo, env, git  # noqa: E402


def rpc(e, funcao, p, tentativas=3):
    """RPC do Supabase com folga: o banco levou de 17 a 40 s por chamada em 31/10; tenta de novo antes de desistir."""
    req = lambda: urllib.request.Request(
        f"{e['A2A_SUPABASE_URL'].rstrip('/')}/rest/v1/rpc/{funcao}", data=json.dumps({'p': p}).encode('utf-8'),
        method='POST', headers={'apikey': e['A2A_SUPABASE_KEY'], 'Authorization': f"Bearer {e['A2A_SUPABASE_KEY']}",
                                'Content-Profile': 'painel', 'Accept-Profile': 'painel', 'Content-Type': 'application/json'})
    for i in range(tentativas):
        try:
            with urllib.request.urlopen(req(), timeout=120) as r:
                return json.loads(r.read().decode('utf-8'))
        except Exception as erro:  # tempo esgotado ou 5xx
            if i == tentativas - 1:
                raise
            print(f'aviso: {funcao} falhou ({erro}); tentando de novo', file=sys.stderr)


FRONT = {'admin', 'app', 'site', 'portal'}
DE_PINTURA = re.compile(r'\.(css|scss|sass|less|svg|png|webp|jpe?g|gif|ico)$|(^|/)(tailwind\.config|theme|tema|tokens?|estilos?|styles?)[^/]*$', re.I)
DE_TELA = re.compile(r'\.(tsx|jsx|vue|html|css|scss|svg|png|webp|jpe?g)$', re.I)
DE_TESTE = re.compile(r'(^|/)(tests?|__tests__|e2e|bancada)/|\.(test|spec)\.', re.I)
NAO_E_ROTA = {'src', 'components', 'lib', 'hooks', 'utils', 'features', 'ui', 'assets', 'public', 'node_modules'}
INTERVALO =dt.timedelta(minutes=90)
SEP = '\x1f'


def gesto(arquivos):
    if all(f.lower().endswith('.md') for f in arquivos):
        return 'repensar'
    if all(DE_PINTURA.search(f) for f in arquivos):
        return 'pintar'
    return 'reconstruir'


def tela(caminho):
    """Rota do Next (app/ ou pages/) ou do Expo Router a partir do caminho do arquivo; None se não for tela."""
    partes = caminho.split('/')
    nome = partes[-1]
    if not re.search(r'\.(tsx|jsx)$', nome) or DE_TESTE.search(caminho):
        return None
    for i in range(len(partes) - 2, -1, -1):
        if partes[i] in ('app', 'pages'):
            segs = [s for s in partes[i + 1:-1] if not (s.startswith('(') and s.endswith(')')) and not s.startswith('_')]
            if NAO_E_ROTA & set(segs):
                return None  # a pasta `app/` era a raiz de um projeto (o App do IOCUS), não o roteador
            base = re.sub(r'\.(tsx|jsx)$', '', nome)
            # tela do Expo ou do pages/ (arquivo em minúscula); page/layout/index e componentes (Maiúscula) são da pasta
            if base[:1].islower() and base not in ('page', 'layout', 'index', 'loading', 'error', 'not-found') and not base.startswith('_'):
                segs.append(base)
            return '/' + '/'.join(segs)
    return None


def commits(pasta, horas):
    """Commits das últimas `horas` em todas as branches do remoto, sem merges, com a branch por onde chegou."""
    saida = git(pasta, 'log', '--remotes', '--source', '--no-merges', f'--since={horas} hours ago', '--name-only',
                f'--format=\x1e%H{SEP}%cI{SEP}%an{SEP}%S{SEP}%s{SEP}%(trailers:key=Co-Authored-By,valueonly,separator=;)')
    for bloco in saida.split('\x1e'):
        linhas = [l for l in bloco.strip('\n').split('\n')]
        if not linhas or SEP not in linhas[0]:
            continue
        sha, quando, autor, fonte, assunto, coautor = (linhas[0].split(SEP) + [''] * 6)[:6]
        branch = re.sub(r'^(refs/remotes/)?origin/', '', fonte)
        branch = 'main' if branch == 'HEAD' else branch
        yield {'sha': sha, 'quando': dt.datetime.fromisoformat(quando), 'autor': autor, 'branch': branch,
               'assunto': assunto.strip(), 'claude': any(k in (coautor + ' ' + autor).lower() for k in ('claude', 'anthropic')),
               'arquivos': [l for l in linhas[1:] if l.strip()]}


def quem(claude, autor, arquivos, tipo):
    if not claude:
        return {'quem': autor or 'pessoa', 'especialista': None, 'camada': 'agente', 'ferramenta': 'pessoa'}
    if tipo in FRONT and any(DE_TELA.search(f) and not DE_TESTE.search(f) for f in arquivos):
        return {'quem': 'Distilla', 'especialista': 'distilla', 'camada': 'gerente', 'ferramenta': 'claude_code'}
    return {'quem': 'Claude Code', 'especialista': None, 'camada': 'worker', 'ferramenta': 'claude_code'}


def passagens_da_secao(lista, secao):
    """Agrupa os commits da seção em passagens: mesma branch (um chat por branch), até 90 min de folga; mais nova primeiro."""
    grupos = []
    for cm, arqs in sorted(lista, key=lambda x: x[0]['quando']):
        g = next((x for x in reversed(grupos) if x['branch'] == cm['branch'] and cm['quando'] - x['_fim'] <= INTERVALO), None)
        if g is None:
            g = {'branch': cm['branch'], '_inicio': cm['quando'], '_fim': cm['quando'], '_c': []}
            grupos.append(g)
        g['_fim'] = cm['quando']
        g['_c'].append((cm, arqs))
    saida = []
    for g in sorted(grupos, key=lambda x: x['_fim'], reverse=True):
        arqs = [f for _, a in g['_c'] for f in a]
        contagem = {}
        for f in arqs:
            contagem[f] = contagem.get(f, 0) + 1
        telas = []
        for f in arqs:
            t = tela(f)
            if t and t not in telas:
                telas.append(t)
        ultimo = g['_c'][-1][0]
        claude = any(c['claude'] for c, _ in g['_c'])
        autor = next((c['autor'] for c, _ in reversed(g['_c']) if c['claude'] == claude), ultimo['autor'])
        saida.append({
            'id': ultimo['sha'][:12], 'sha': ultimo['sha'][:7], **quem(claude, autor, arqs, secao['kind']),
            'autor': autor, 'branch': g['branch'], 'gesto': gesto(arqs) if arqs else 'repensar',
            'inicio': g['_inicio'].astimezone(dt.timezone.utc).isoformat(), 'fim': g['_fim'].astimezone(dt.timezone.utc).isoformat(),
            'commits': len(g['_c']),
            'assuntos': [c['assunto'][:120] for c, _ in reversed(g['_c'])][:4],
            'arquivos': [f for f, _ in sorted(contagem.items(), key=lambda x: -x[1])][:8],
            'n_arquivos': len(contagem), 'telas': telas[:6],
        })
    return saida[:8]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--projeto')
    ap.add_argument('--horas', type=int, default=48)
    ap.add_argument('--simular', action='store_true')
    ap.add_argument('--raiz')
    ap.add_argument('--mapa', default=str(AQUI / 'secoes.json'))
    a = ap.parse_args()
    mapa = json.loads(pathlib.Path(a.mapa).read_text(encoding='utf-8'))
    e = env()
    secoes = rpc(e, 'list_project_sections', {'project': a.projeto} if a.projeto else {})['items']
    agora = dt.datetime.now(dt.timezone.utc).isoformat()
    resumo = []
    for slug_proj, conf in mapa['projetos'].items():
        if a.projeto and slug_proj != a.projeto:
            continue
        doprojeto = [s for s in secoes if s['project']['slug'] == slug_proj and s.get('repo_paths')]
        for repo in conf.get('repos', []):
            pasta, _ = abrir_repo(repo, a.raiz, True)
            if pasta is None:
                print(f'aviso: repositório de {slug_proj} não encontrado', file=sys.stderr)
                continue
            dorepo = [s for s in doprojeto if (s.get('repo_url') or '').rstrip('/') == repo['url'].rstrip('/')]
            porsecao = {s['slug']: [] for s in dorepo}
            for c in commits(pasta, a.horas):
                for s in dorepo:
                    arqs = [f for f in c['arquivos'] if any(f == p or f.startswith(p.rstrip('/') + '/') for p in s['repo_paths'])]
                    if arqs:
                        porsecao[s['slug']].append((c, arqs))
            for s in dorepo:
                passagens = passagens_da_secao(porsecao[s['slug']], s)
                rastro = {'gerado_em': agora, 'horas': a.horas, 'passagens': passagens}
                resumo.append({'project': slug_proj, 'slug': s['slug'], 'passagens': len(passagens),
                               'commits': sum(p['commits'] for p in passagens)})
                if a.simular:
                    resumo[-1]['rastro'] = rastro
                    continue
                anterior = ((s.get('metadata') or {}).get('rastro') or {}).get('passagens')
                if anterior == passagens:
                    continue
                rpc(e, 'upsert_project_section', {'project': slug_proj, 'slug': s['slug'], 'metadata': {'rastro': rastro}})
    print(json.dumps(resumo, ensure_ascii=False, indent=1, default=str))


if __name__ == '__main__':
    main()
