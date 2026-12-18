"""Inventário de bibliotecas de componentes (METODO §5, complemento do medir-repo.py): o que cada repositório entrega
para humanos e para agentes.

Conta e lista, só lendo texto (não executa nada do repositório):
  - CLIs publicados (campo "bin" dos package.json);
  - servidores MCP (@modelcontextprotocol/sdk, McpServer, "mcpServers");
  - registries no formato shadcn (registry.json e número de itens);
  - llms.txt / llms-full.txt; regras e skills de agente (AGENTS.md, CLAUDE.md, SKILL.md, .cursor/, .agents/, skills/);
  - dependências-chave (Tailwind, Radix, React Aria, Base UI, Ark/Zag, Reka, Motion, GSAP, Emotion, Panda, CVA…);
  - sinais de CSS moderno e de acessibilidade: oklch(, --color-*, data-theme, reduced motion, view transition,
    popover=, <dialog, anchor positioning, @container, :has(.

Feito para rodar na VM do Colab junto com os clones (ver 04_recursos/toolkits/pesquisa-na-vm e 03_conhecimento/design/trilha-de-treino.md §2.3):
  python3 -I inventariar-biblioteca.py <pasta_com_um_clone_por_subpasta> > inventario.json
Saída: JSON com uma chave por repositório. Usado no doc 33 (rodada 7).
"""
import json
import os
import re
import sys

base = sys.argv[1]
IGN = re.compile(r'(^|/)(node_modules|\.git|dist|build|\.next|\.nuxt|coverage)(/|$)')
TXT = ('.ts', '.tsx', '.js', '.mjs', '.cjs', '.vue', '.json', '.md', '.mdx', '.css', '.yaml', '.yml', '.toml', '.svelte',
       '.astro', '.html')
AGENTE = ('agents.md', 'claude.md', 'skill.md', '.cursorrules', 'copilot-instructions.md', 'gemini.md', 'llms.txt')
CHAVE = re.compile(r'tailwind|^react$|^vue$|radix|react-aria|@base-ui|^motion$|framer-motion|gsap|@ark-ui|zag|reka|'
                   r'modelcontextprotocol|commander|shadcn|@floating-ui|@emotion|@pandacss|tailwind-variants|class-variance')
out = {}
for repo in sorted(os.listdir(base)):
    raiz = os.path.join(base, repo)
    r = {'topo': sorted(os.listdir(raiz))[:40], 'bins': [], 'mcp': [], 'registry': [], 'llms': [], 'agentes': [],
         'pacotes': [], 'arquivos': 0, 'componentes_dir': {},
         'sinais': {'oklch': 0, 'var_color': 0, 'data_theme': 0, 'reduced_motion': 0, 'view_transition': 0,
                    'popover_attr': 0, 'dialog_el': 0, 'anchor_css': 0, 'container_query': 0, 'has_selector': 0}}
    for d, ds, fs in os.walk(raiz):
        rel = os.path.relpath(d, raiz).replace('\\', '/')
        if IGN.search('/' + rel + '/'):
            ds[:] = []
            continue
        for f in fs:
            p = os.path.join(d, f)
            rp = (rel + '/' + f) if rel != '.' else f
            low = f.lower()
            if low in AGENTE or '/.cursor/' in '/' + rp or '/.agents/' in '/' + rp or ('/skills/' in '/' + rp and low.endswith('.md')):
                r['agentes'].append(rp)
            if low.startswith('llms'):
                r['llms'].append(rp)
            if not low.endswith(TXT):
                continue
            r['arquivos'] += 1
            m = re.search(r'(^|/)(registry|components?|ui)/([^/]+)/', '/' + rp)
            if m and not low.endswith(('.md', '.mdx')):
                r['componentes_dir'][m.group(2)] = r['componentes_dir'].get(m.group(2), 0) + 1
            try:
                if os.path.getsize(p) > 1_500_000:
                    continue
                t = open(p, encoding='utf-8', errors='ignore').read()
            except OSError:
                continue
            if low == 'package.json':
                try:
                    j = json.loads(t)
                    deps = {**j.get('dependencies', {}), **j.get('peerDependencies', {}), **j.get('devDependencies', {})}
                    r['pacotes'].append({'arq': rp, 'nome': j.get('name'), 'versao': j.get('version'),
                                         'chave': {k: v for k, v in deps.items() if CHAVE.search(k)}})
                    if j.get('bin'):
                        r['bins'].append({'arq': rp, 'nome': j.get('name'), 'bin': j.get('bin')})
                except Exception:
                    pass
            if low == 'registry.json':
                try:
                    r['registry'].append({'arq': rp, 'itens': len(json.loads(t).get('items', []))})
                except Exception:
                    r['registry'].append({'arq': rp, 'itens': '?'})
            if '@modelcontextprotocol/sdk' in t or re.search(r'\bMcpServer\b|"mcpServers"|defineMcp', t):
                r['mcp'].append(rp)
            s = r['sinais']
            s['oklch'] += t.count('oklch(')
            s['var_color'] += len(re.findall(r'--color-[a-z]', t))
            s['data_theme'] += t.count('data-theme')
            s['reduced_motion'] += len(re.findall(r'prefers-reduced-motion|useReducedMotion|motion-reduce:|motion-safe:', t))
            s['view_transition'] += len(re.findall(r'view-transition|startViewTransition', t))
            s['popover_attr'] += len(re.findall(r'\bpopover(target)?=', t))
            s['dialog_el'] += t.count('<dialog')
            s['anchor_css'] += len(re.findall(r'anchor-name|position-anchor', t))
            s['container_query'] += len(re.findall(r'@container|@container/|container-type', t))
            s['has_selector'] += t.count(':has(')
    r['mcp'] = r['mcp'][:25]
    r['agentes'] = r['agentes'][:25]
    r['pacotes'] = [x for x in r['pacotes'] if x['chave'] or x['nome']][:25]
    out[repo] = r
print(json.dumps(out, ensure_ascii=False, indent=1))
