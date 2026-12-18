"""Ficha pública de apps na Google Play (METODO §9.5): instalações, nota, avaliações, atualização, anúncio/compra.

Sem login, sem instalar o app, sem navegador. Feito para rodar na VM do Colab (o IP local pode levar 429):
  python3 -m pip install -q google-play-scraper==1.2.7
  python3 -I fichas-google-play.py lista.tsv > apps.json
lista.tsv: uma linha por app, "<nome>\t<appId>"; deixe o appId vazio para buscar pelo nome (pt-BR/BR).
Cuidado (doc 29 §0.4): quando a marca não tem app oficial no Android ou no Brasil, a busca devolve CÓPIAS com o mesmo
nome. A saída marca "conferir_desenvolvedor": true quando o app veio da busca — confira antes de usar a ficha.
"""
import json
import sys
import time

from google_play_scraper import app, search

CAMPOS = ('title', 'appId', 'developer', 'genre', 'installs', 'realInstalls', 'score', 'ratings', 'updated', 'version',
          'contentRating', 'containsAds', 'offersIAP', 'free', 'privacyPolicy', 'released')

alvos = []
for linha in open(sys.argv[1], encoding='utf-8'):
    if linha.strip() and not linha.startswith('#'):
        partes = linha.rstrip('\n').split('\t')
        alvos.append((partes[0].strip(), (partes[1].strip() if len(partes) > 1 else '') or None))

saida = []
for nome, pid in alvos:
    item = {'nome': nome}
    try:
        if not pid:
            r = search(nome, lang='pt', country='br', n_hits=3)
            item['busca'] = [(x.get('title'), x.get('appId'), x.get('developer')) for x in r]
            cand = [x for x in r if nome.lower().split()[0] in (x.get('title') or '').lower()]
            pid = cand[0]['appId'] if cand else None
            item['conferir_desenvolvedor'] = True
        if pid:
            d = app(pid, lang='pt', country='br')
            item.update({k: d.get(k) for k in CAMPOS})
            item['descricao_curta'] = (d.get('summary') or '')[:200]
            item['n_screenshots'] = len(d.get('screenshots') or [])
            item['tem_video'] = bool(d.get('video'))
        else:
            item['erro'] = 'sem app na Google Play'
    except Exception as e:  # rede, app removido, mudança de página
        item['erro'] = repr(e)[:200]
    saida.append(item)
    time.sleep(1.5)
print(json.dumps(saida, ensure_ascii=False, indent=1, default=str))
