"""Medição por grep de um repositório de front-end (METODO §5): o mesmo critério em todas as rodadas.

Conta, nos arquivos de código (.tsx .jsx .ts .js .mjs .vue .svelte .astro .liquid .html .css):
  - arquivos com 'use client' (precisam de JS no cliente, em React Server Components);
  - arquivos com style={ ou style=" (CSP sem 'unsafe-inline' bloqueia estilo inline);
  - arquivos com prefers-reduced-motion / useReducedMotion / MotionConfig (movimento reduzido);
  - ocorrências de aria-*, role=, <label / htmlFor (sinais de acessibilidade; contar, não julgar sozinho);
  - dependências pesadas declaradas nos package.json (motion, framer-motion, gsap, three, recharts, d3, lodash, moment…).
Ignora node_modules, dist, build, testes e stories. Lê só texto; não executa nada do repositório.

Uso: python -I 04_recursos/ferramentas/medir-repo.py 05_terceiros/repos_ref/<nome> [05_terceiros/repos_ref/<outro> ...]
Saída: uma linha Markdown por repositório (cole na tabela do doc da rodada).
"""
import json
import os
import re
import sys

EXT = ('.tsx', '.jsx', '.ts', '.js', '.mjs', '.vue', '.svelte', '.astro', '.liquid', '.html', '.css')
IGNORAR = re.compile(r'(^|[\\/])(node_modules|dist|build|\.next|coverage|__tests__|test|tests|e2e|stories|\.storybook)([\\/]|$)')
ARQ_TESTE = re.compile(r'\.(test|spec|stories)\.')
PESADAS = ('motion', 'framer-motion', 'gsap', 'three', 'recharts', 'd3', 'lodash', 'moment', 'chart.js', 'echarts',
           '@mui/material', 'antd', 'monaco-editor', 'react-select', 'lottie-web', '@tanstack/react-table')

R_CLIENT = re.compile(r'''^\s*['"]use client['"]''', re.M)
R_STYLE = re.compile(r'style=\{|style="')
R_REDUZ = re.compile(r'prefers-reduced-motion|useReducedMotion|MotionConfig')
R_ARIA = re.compile(r'aria-[a-z]+=')
R_ROLE = re.compile(r'role=')
R_LABEL = re.compile(r'<label|htmlFor=')


def medir(raiz):
    n = cli = sty = red = aria = role = label = 0
    pesadas = set()
    for d, subs, arqs in os.walk(raiz):
        if '.git' in subs:
            subs.remove('.git')
        if IGNORAR.search(os.path.relpath(d, raiz)):
            subs[:] = []
            continue
        for a in arqs:
            p = os.path.join(d, a)
            if a == 'package.json':
                try:
                    pj = json.load(open(p, encoding='utf8'))
                    for k in ('dependencies', 'peerDependencies'):
                        pesadas.update(x for x in (pj.get(k) or {}) if x in PESADAS)
                except Exception:
                    pass
                continue
            if not a.endswith(EXT) or ARQ_TESTE.search(a) or a.endswith('.d.ts'):
                continue
            try:
                t = open(p, encoding='utf8', errors='ignore').read()
            except OSError:
                continue
            n += 1
            cli += bool(R_CLIENT.search(t))
            sty += bool(R_STYLE.search(t))
            red += bool(R_REDUZ.search(t))
            aria += len(R_ARIA.findall(t))
            role += len(R_ROLE.findall(t))
            label += len(R_LABEL.findall(t))
    return n, cli, sty, red, aria, role, label, sorted(pesadas)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    print('| Repositório | Arquivos | `use client` | `style=` | reduced motion | `aria-*` | `role=` | `<label`/`htmlFor` | Deps pesadas |')
    print('|---|---|---|---|---|---|---|---|---|')
    for r in sys.argv[1:]:
        n, cli, sty, red, aria, role, label, pes = medir(r)
        print(f'| `{os.path.basename(r.rstrip("/"))}` | {n} | {cli} | {sty} | {red} | {aria} | {role} | {label} | {", ".join(pes) or "—"} |')
