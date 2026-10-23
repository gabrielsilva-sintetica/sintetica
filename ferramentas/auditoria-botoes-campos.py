"""Auditoria de usabilidade por grep (só leitura): botões primários por tela, campos sem dica de teclado/autocomplete.

Escrita para o Portal de Parceiros da K2CON (estudo de caso do tópico 35): supõe páginas em app/**/page.tsx, botões
com `estilo.botao`/`estilo.botaoSec`/`estilo.perigo` e campos `<Campo nome="…" tipo="…" />`. Para outro projeto, troque
as expressões regulares do topo pelas classes/componentes dele. Uso: python -I auditoria-botoes-campos.py <pasta-do-app>
"""
import re
import sys
from pathlib import Path

RAIZ = Path(sys.argv[1])  # .../apps/parceiros
paginas = sorted(RAIZ.glob("app/**/page.tsx")) + sorted(RAIZ.glob("components/*.tsx"))

# Campos que deveriam ter autocomplete/inputmode específicos.
CAMPO = re.compile(r"<Campo\b([^>]*?)/>", re.S)
NOME = re.compile(r"nome=\"([^\"]+)\"")
TIPO = re.compile(r"tipo=\"([^\"]+)\"")
SENSIVEIS = re.compile(r"cpf|cnpj|documento|telefone|celular|whatsapp|cep|email|e_mail|valor|percentual|nome|senha|codigo|banco|agencia|conta|pix", re.I)

tot_primarios = {}
linhas = []
for p in paginas:
    s = p.read_text(encoding="utf-8")
    rel = p.relative_to(RAIZ).as_posix()
    prim = len(re.findall(r"estilo\.botao\b(?!Sec|LinkTopo)", s)) + len(re.findall(r"<BotaoPost(?![^>]*classe=)[^>]*>", s, re.S))
    sec = len(re.findall(r"estilo\.botaoSec", s)) + len(re.findall(r"classe=\"botao-sec\"", s))
    perigo = len(re.findall(r"estilo\.perigo|classe=\"perigo\"", s))
    forms = len(re.findall(r"<form\b", s)) + len(re.findall(r"<BotaoPost\b", s))
    voltar = len(re.findall(r"Voltar|Cancelar", s))
    campos = CAMPO.findall(s)
    sem_auto = []
    for c in campos:
        n = NOME.search(c)
        if not n:
            continue
        nome = n.group(1)
        if SENSIVEIS.search(nome) and "autoComplete" not in c and "inputMode" not in c:
            t = TIPO.search(c)
            sem_auto.append(f"{nome}:{t.group(1) if t else 'text'}")
    inputs_crus = len(re.findall(r"<input\b(?![^>]*type=\"hidden\")", s))
    tot_primarios[rel] = prim
    if prim > 1 or perigo or sem_auto or inputs_crus:
        linhas.append(f"{rel}\n   primários={prim} secundários={sec} perigo={perigo} forms={forms} voltar/cancelar={voltar} inputs_crus={inputs_crus}\n   sem_autocomplete={sem_auto}")

print("\n".join(linhas))
print("\nTELAS com >1 primário:", sum(1 for v in tot_primarios.values() if v > 1), "de", len(tot_primarios))
