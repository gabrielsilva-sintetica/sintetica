#!/usr/bin/env python3
# vm_alinhamento.py — roda NA VM do Colab: mede o alinhamento (bordas de início) de páginas públicas em 1440 e 375 px.
# Conceito 06 (03_conhecimento/design/conceitos/06-alinhamento.md). Uma carga por largura, sem clique, login ou cookie (METODO §8).
#
# Entrada: /content/pv/lista.tsv ("<slug>\t<url>")      Saída: /content/pv/alinhamento/<slug>.json e _resumo.tsv
# Medida: por seção (filhos diretos de <main>, ou <section>/<header>/<footer> se não houver), as bordas ESQUERDAS (left do
# getBoundingClientRect, direção ltr) de títulos, parágrafos, listas, links e botões visíveis com texto, agrupadas com
# tolerância de 2 px. Bordas dentro de componentes recuados (cartões) contam: o que se mede é o ruído que o olho vê.
# "principais" = bordas que reúnem ≥ 15% dos elementos da seção; "conforme" = elementos nas 2 bordas mais usadas / total.
import json, os, time, datetime, statistics
from playwright.sync_api import sync_playwright

BASE = "/content/pv"
PAUSA = float(os.environ.get("PV_PAUSA", "3"))
LARG = [("desktop", {"width": 1440, "height": 900}, False), ("375", {"width": 375, "height": 812}, True)]
os.makedirs(f"{BASE}/alinhamento", exist_ok=True)

JS = r"""
() => {
  const vis = e => { try { return e.checkVisibility() } catch (x) { return true } };
  let secs = [...document.querySelectorAll('main > *')];
  if (secs.length < 2) secs = [...document.querySelectorAll('body section, body header, body footer')].filter(s => !s.parentElement.closest('section'));
  const SEL = 'h1,h2,h3,h4,p,li,a,button,label,input,select,textarea,summary,figcaption';
  const out = [];
  secs.forEach((s, i) => {
    const r0 = s.getBoundingClientRect();
    if (r0.height < 60 || !vis(s)) return;
    const els = [...s.querySelectorAll(SEL)].filter(e => {
      if (!vis(e)) return false;
      const r = e.getBoundingClientRect();
      if (r.width < 8 || r.height < 8 || r.right < 0 || r.left > innerWidth) return false;
      if (e.matches('a,li') && e.querySelector(SEL.replace(',a','').replace('li,','') )) return false;
      return (e.innerText || '').trim().length > 0 || e.matches('input,select,textarea');
    });
    if (els.length < 3) return;
    const edges = els.map(e => Math.round(e.getBoundingClientRect().left));
    out.push({ i, tag: s.tagName.toLowerCase(), alt: Math.round(r0.height), n: els.length, edges });
  });
  return { secoes: out, largura: innerWidth, rolagemH: document.documentElement.scrollWidth > innerWidth + 1 };
}
"""

def agrupa(edges, tol=2):
    g = []
    for e in sorted(edges):
        if g and e - g[-1][-1] <= tol: g[-1].append(e)
        else: g.append([e])
    return [(round(statistics.mean(x)), len(x)) for x in g]

def resume(sec):
    g = agrupa(sec["edges"]); n = sec["n"]
    principais = [b for b, c in g if c / n >= 0.15]
    top2 = sum(sorted((c for _, c in g), reverse=True)[:2])
    return {"i": sec["i"], "tag": sec["tag"], "n": n, "bordas": len(g), "principais": len(principais),
            "conforme": round(top2 / n, 2), "lista": g[:12]}

def main():
    alvos = [l.rstrip("\n").split("\t") for l in open(f"{BASE}/lista.tsv") if l.strip() and not l.startswith("#")]
    linhas = ["slug\tlargura\tsecoes\tprincipais_mediana\tprincipais_max\tbordas_mediana\tconforme_mediana\tobs"]
    with sync_playwright() as p:
        b = p.chromium.launch()
        for slug, url in alvos:
            res = {"slug": slug, "url": url, "data": datetime.date.today().isoformat()}
            for nome, vp, mob in LARG:
                try:
                    c = b.new_context(viewport=vp, is_mobile=mob, device_scale_factor=1, locale="en-US")
                    pg = c.new_page()
                    r = pg.goto(url, wait_until="load", timeout=45000)
                    pg.wait_for_timeout(2500)
                    res.setdefault("status", {})[nome] = r.status if r else None
                    d = pg.evaluate(JS)
                    secs = [resume(s) for s in d["secoes"]]
                    res[nome] = {"secoes": secs, "rolagemH": d["rolagemH"]}
                    c.close()
                except Exception as e:
                    res[nome] = {"erro": str(e)[:200]}
                s = res[nome].get("secoes") or []
                if s:
                    linhas.append("\t".join(map(str, [slug, nome, len(s), statistics.median(x["principais"] for x in s),
                        max(x["principais"] for x in s), statistics.median(x["bordas"] for x in s),
                        statistics.median(x["conforme"] for x in s), res["status"].get(nome)])))
                else:
                    linhas.append(f"{slug}\t{nome}\t0\t\t\t\t\t{res['status'].get(nome) if 'status' in res else ''} {res[nome].get('erro','sem seções')}")
            json.dump(res, open(f"{BASE}/alinhamento/{slug}.json", "w"), ensure_ascii=False)
            open(f"{BASE}/alinhamento/_resumo.tsv", "w").write("\n".join(linhas) + "\n")
            time.sleep(PAUSA)
        b.close()
    print("FIM")

main()
