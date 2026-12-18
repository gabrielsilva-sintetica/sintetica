"""Tabelas largas e células com muitas ações (grep, só leitura): candidatas a "coluna secundária no celular" e a menu de ações.

Escrita para um portal Next com app/**/page.tsx (estudo de caso do tópico 35); adapte os padrões. Supõe `<Tabela … colunas={[{ rotulo: '…', valor: (l) => … }]}`.
Lista tabelas com 7+ colunas ou células com 3+ ações (BotaoPost, <a>, <form>, <button>). Adapte as regex ao seu projeto.
Uso: python -I auditoria-tabelas-largas.py <pasta-do-app>
"""
import re
import sys
from pathlib import Path

RAIZ = Path(sys.argv[1])
for p in sorted(RAIZ.glob("app/**/page.tsx")):
    s = p.read_text(encoding="utf-8")
    for m in re.finditer(r"<Tabela\b", s):
        ini = m.start()
        # bloco até o fechamento "/>" da Tabela: conta chaves para achar o fim das colunas
        fim = s.find("]}\n", ini)
        bloco = s[ini:fim if fim > 0 else ini + 4000]
        colunas = len(re.findall(r"\{\s*rotulo:", bloco))
        acoes = max((len(re.findall(r"<BotaoPost|<a |<form|<ConfirmarEnvio|<ConfirmacaoSensivel|<button", c)) for c in re.findall(r"valor: \([^)]*\) => (.*?)\s*\},?\n", bloco, re.S)), default=0)
        leg = re.search(r'legenda="([^"]+)"', bloco)
        if colunas >= 7 or acoes >= 3:
            print(f"{p.relative_to(RAIZ).as_posix():55} colunas={colunas:2} ações_máx_célula={acoes} legenda={leg.group(1) if leg else '-'}")
