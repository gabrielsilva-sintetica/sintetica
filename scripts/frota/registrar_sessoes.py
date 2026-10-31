"""Registra sessões (chats do Claude Code, workers de navegador) como agentes de um projeto da frota, cada uma com a
execução dela, para o Vega e a galáxia verem (pedido do Gabriel, 2026-10-30: "todos esses chats e execuções").

Usa as mesmas funções do banco que o CLI a2a: painel.upsert_hosted_agent (o agente, pendurado num bot central) e
painel.ingest_event (run_started / progress / run_ended criam e atualizam a execução). Chamadas pela RPC do Supabase
com A2A_SUPABASE_URL e A2A_SUPABASE_KEY do env privado (~/.sintetica/painel-prod.env). Pode rodar de novo: o agente é
atualizado pelo slug e cada evento tem chave de idempotência estável.

Uso: python scripts/frota/registrar_sessoes.py <sessoes.json>
O JSON é uma lista de objetos:
  {"slug", "nome", "tipo" (claude_code|chatgpt_web|grok_web|...), "projeto", "bot", "descricao", "superficie",
   "sessao" (id externo), "estado" (busy|idle|offline), "execucao": {"id" (uuid), "resumo", "fim": bool, "branch"},
   "secao" (opcional: slug da seção do projeto em que age, ex. "admin" ou "iocus/admin"; painel.project_sections)}
"""
import json
import os
import pathlib
import sys
import urllib.request
import uuid


def env():
    caminho = pathlib.Path.home() / '.sintetica' / 'painel-prod.env'
    valores = {}
    for linha in caminho.read_text(encoding='utf-8').splitlines():
        if '=' in linha and not linha.lstrip().startswith('#'):
            k, v = linha.split('=', 1)
            valores[k.strip()] = v.strip().strip('"')
    return valores


def rpc(base, chave, funcao, p):
    req = urllib.request.Request(
        f'{base}/rest/v1/rpc/{funcao}',
        data=json.dumps({'p': p}).encode('utf-8'),
        headers={'apikey': chave, 'Authorization': f'Bearer {chave}', 'Content-Profile': 'painel',
                 'Content-Type': 'application/json'},
        method='POST',
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read().decode('utf-8') or 'null')
    except urllib.error.HTTPError as e:
        return {'erro': e.code, 'corpo': e.read().decode('utf-8')[:300]}


def main():
    sessoes = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding='utf-8'))
    e = env()
    base, chave = e['A2A_SUPABASE_URL'].rstrip('/'), e['A2A_SUPABASE_KEY']
    for s in sessoes:
        agente = {
            'bot': s['bot'], 'kind': s['tipo'], 'name': s['nome'], 'slug': s['slug'], 'project': s['projeto'],
            'status': s.get('estado', 'idle'), 'description': s.get('descricao'), 'external_ref': s.get('sessao'),
            'metadata': {'registrado_por': 'scripts/frota/registrar_sessoes.py'},
        }
        if s.get('superficie'):
            agente['surface'] = s['superficie']
        if 'secao' in s:
            agente['metadata']['section'] = s['secao']
        r = rpc(base, chave, 'upsert_hosted_agent', agente)
        print(s['slug'], '->', 'ok' if not (isinstance(r, dict) and r.get('erro')) else r)
        ex = s.get('execucao')
        if not ex:
            continue
        run = ex.get('id') or str(uuid.uuid5(uuid.NAMESPACE_URL, s['slug'] + ':' + ex['resumo']))
        tipos = ['run_started'] + (['run_ended'] if ex.get('fim') else ['progress'])
        for t in tipos:
            ev = {
                'schema': 'a2a.event.v1', 'type': t, 'agent': s['slug'], 'project': s['projeto'], 'run_id': run,
                'reporter': {'agent': s['slug']}, 'summary': ex['resumo'],
                'idempotency_key': f"{s['slug']}:{run}:{t}:{ex.get('versao', 1)}",
                'data': {'tool': s['tipo'], 'branch': ex.get('branch'), 'state': 'working',
                         **({'section': s['secao']} if s.get('secao') else {})},
            }
            r = rpc(base, chave, 'ingest_event', ev)
            print('  ', t, '->', r if isinstance(r, dict) and (r.get('erro') or r.get('status') == 'duplicated') else 'ok')


if __name__ == '__main__':
    main()
