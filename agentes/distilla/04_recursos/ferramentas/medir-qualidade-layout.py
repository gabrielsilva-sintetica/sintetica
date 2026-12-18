#!/usr/bin/env python3
# medir-qualidade-layout.py — mede, em páginas públicas, os sinais dos conceitos de layout (19–23) e de qualidade (34–43)
# do índice (03_conhecimento/design/conceitos/). Feito para rodar na VM do Colab (04_recursos/toolkits/pesquisa-na-vm), com Playwright 1.63.0 e
# Chromium já instalados pelo `vm.sh abre`. Frente B do índice, 2026-10-28.
#
# Uso (na VM):   python3 -u medir-qualidade-layout.py lista.tsv saida/      ("<slug>\t<url>" por linha)
# Uso (local):   python3 -I 04_recursos/ferramentas/medir-qualidade-layout.py lista.tsv /tmp/saida/   (desvio de VM: registrar)
# Variáveis:     MQL_RODADAS (padrão 5) = cargas de desempenho no celular; MQL_SEM_PERF=1 pula essa parte.
#
# Por alvo, grava saida/<slug>.json com:
#   layout[1440|375]  h1 (texto, topo, base, tamanho), ações dentro da 1ª dobra, elemento do LCP, blocos do <main>
#                     (quantos, alturas), largura do contêiner do h1, caracteres por linha dos parágrafos (mediana),
#                     rolagem horizontal, alvos < 24 px na 1ª dobra, tabelas, pontos de quebra e regras
#                     @container / prefers-* nas folhas legíveis, foco do 1º e 2º Tab (pular? contorno?)
#   sem_js[375]       texto visível e h1 com JavaScript desligado (melhoria progressiva)
#   html_cru          h1 no HTML entregue, cabeçalhos de segurança (CSP, HSTS, nosniff, frame-ancestors)
#   perf[375]         N cargas frias com CPU 4× e rede "Slow 4G" do Lighthouse (150 ms, 1,6 Mb/s): LCP, CLS, TBT
#                     aproximado (soma de tarefas longas − 50 ms até o load + 3 s), bytes por tipo, terceiros; e medianas
# Não salva captura nem texto de terceiros além de 80 caracteres do h1 (direitos: só números e rótulos curtos).
import json, os, statistics, sys, time
from urllib.parse import urlparse

import requests
from playwright.sync_api import sync_playwright

UA = ("Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Mobile Safari/537.36")
UA_D = ("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36")
RODADAS = int(os.environ.get("MQL_RODADAS", "5"))

OBSERVA = """
window.__lcp = null; window.__cls = 0; window.__lt = [];
new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp = {t: e.startTime, tag: e.element ? e.element.tagName : null,
  url: (e.url || '').slice(0, 160), w: e.element ? Math.round(e.element.getBoundingClientRect().width) : null,
  h: e.element ? Math.round(e.element.getBoundingClientRect().height) : null, size: e.size}; })
  .observe({type: 'largest-contentful-paint', buffered: true});
new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; })
  .observe({type: 'layout-shift', buffered: true});
new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt.push([e.startTime, e.duration]); })
  .observe({type: 'longtask', buffered: true});
"""

LAYOUT_JS = r"""
() => {
  const vh = innerHeight, vw = innerWidth, r = (x) => Math.round(x);
  const vis = (el) => { const b = el.getBoundingClientRect(), s = getComputedStyle(el);
    return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0; };
  const h1s = [...document.querySelectorAll('h1')];
  const h1 = h1s.find(vis) || null;
  const hb = h1 ? h1.getBoundingClientRect() : null;
  const main = document.querySelector('main') || document.body;
  // ações visíveis na 1ª dobra (fora de nav/header/footer), com rótulo curto e posição
  const acoes = [...main.querySelectorAll('a[href], button, input[type=submit]')].filter(vis).filter(el => !el.closest('nav, header, footer'))
    .map(el => { const b = el.getBoundingClientRect(); return {t: (el.innerText || el.value || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40),
      y: r(b.top + scrollY), h: r(b.height), w: r(b.width)}; })
    .filter(a => a.y < vh && a.t);
  // todos os alvos interativos da 1ª dobra (inclui nav) abaixo de 24 px
  const alvos = [...document.querySelectorAll('a[href], button, input, select, textarea, [role=button]')].filter(vis)
    .map(el => el.getBoundingClientRect()).filter(b => b.top < vh && b.bottom > 0);
  const pequenos = alvos.filter(b => b.width < 24 || b.height < 24).length;
  // blocos do main (seções): filhos diretos com altura > 120 px, descendo um nível se o main tiver 1 filho só
  let raiz = main; while (raiz.children.length === 1 && raiz.firstElementChild.children.length) raiz = raiz.firstElementChild;
  const blocos = [...raiz.children].filter(vis).map(el => r(el.getBoundingClientRect().height)).filter(h => h > 120);
  // contêiner do h1: o ancestral mais próximo mais estreito que a viewport
  let cont = h1; while (cont && cont.parentElement && cont.getBoundingClientRect().width < vw * 0.98) cont = cont.parentElement;
  const larguraH1 = h1 ? r(h1.parentElement.getBoundingClientRect().width) : null;
  // caracteres por linha: largura do parágrafo ÷ largura média de caractere (canvas, fonte computada)
  const cv = document.createElement('canvas').getContext('2d');
  const cpl = [...main.querySelectorAll('p')].filter(vis).filter(p => (p.innerText || '').length > 120).slice(0, 30).map(p => {
    const s = getComputedStyle(p); cv.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    const amostra = p.innerText.slice(0, 200); const med = cv.measureText(amostra).width / amostra.length;
    return {cpl: r(p.getBoundingClientRect().width / med), fs: parseFloat(s.fontSize), lh: s.lineHeight}; });
  const mediana = (xs) => { if (!xs.length) return null; const o = [...xs].sort((a, b) => a - b); return o[Math.floor(o.length / 2)]; };
  // folhas de estilo legíveis (mesma origem): pontos de quebra e regras de preferência
  const quebras = {}, conta = {container: 0, reduced: 0, scheme: 0, contrast: 0, forced: 0, hover: 0}; let legiveis = 0, ilegiveis = 0;
  const anda = (regras) => { for (const ru of regras) {
    if (ru.conditionText !== undefined && ru.constructor.name === 'CSSContainerRule') conta.container++;
    if (ru.media) { const t = ru.media.mediaText;
      for (const m of t.matchAll(/(min|max)-width:\s*([\d.]+)(px|em|rem)/g)) { const px = m[3] === 'px' ? +m[2] : +m[2] * 16; quebras[r(px)] = (quebras[r(px)] || 0) + 1; }
      for (const m of t.matchAll(/width\s*(>=|<=|>|<)\s*([\d.]+)(px|em|rem)/g)) { const px = m[3] === 'px' ? +m[2] : +m[2] * 16; quebras[r(px)] = (quebras[r(px)] || 0) + 1; }
      if (/prefers-reduced-motion/.test(t)) conta.reduced++; if (/prefers-color-scheme/.test(t)) conta.scheme++;
      if (/prefers-contrast/.test(t)) conta.contrast++; if (/forced-colors/.test(t)) conta.forced++; if (/\(hover/.test(t)) conta.hover++; }
    if (ru.cssRules) anda(ru.cssRules); } };
  for (const sh of document.styleSheets) { try { anda(sh.cssRules); legiveis++; } catch (e) { ilegiveis++; } }
  const quebrasTop = Object.entries(quebras).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([px, n]) => `${px}:${n}`);
  const tabelas = [...document.querySelectorAll('table')].filter(vis);
  const tabelaInfo = tabelas.slice(0, 5).map(t => { let p = t.parentElement, rola = false;
    for (let i = 0; i < 4 && p; i++, p = p.parentElement) { const ox = getComputedStyle(p).overflowX; if (ox === 'auto' || ox === 'scroll') { rola = true; break; } }
    const th = t.querySelector('th'); const sticky = [...t.querySelectorAll('th, td')].slice(0, 40).some(c => getComputedStyle(c).position === 'sticky');
    return {linhas: t.rows.length, largura: r(t.getBoundingClientRect().width), rola, th: !!th, sticky, caption: !!t.caption}; });
  return {
    vw, vh, altura_pagina: document.documentElement.scrollHeight, lang: document.documentElement.lang || null,
    h1_total: h1s.length, h1: h1 ? {t: h1.innerText.trim().replace(/\s+/g, ' ').slice(0, 80), topo: r(hb.top + scrollY), base: r(hb.bottom + scrollY),
      fs: parseFloat(getComputedStyle(h1).fontSize), na_dobra: hb.bottom + scrollY <= vh} : null,
    acoes_na_dobra: acoes.slice(0, 8), n_acoes_na_dobra: acoes.length,
    alvos_na_dobra: alvos.length, alvos_menores_24: pequenos,
    blocos_main: blocos.length, blocos_alturas: blocos.slice(0, 30), primeiro_bloco: blocos[0] || null,
    largura_conteiner_h1: larguraH1, cpl_mediana: mediana(cpl.map(c => c.cpl)), fs_p_mediana: mediana(cpl.map(c => c.fs)), n_paragrafos_medidos: cpl.length,
    rola_horizontal: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    landmarks: {main: document.querySelectorAll('main').length, nav: document.querySelectorAll('nav').length, header: document.querySelectorAll('header').length},
    quebras_top: quebrasTop, regras: conta, folhas_legiveis: legiveis, folhas_ilegiveis: ilegiveis,
    tabelas: tabelas.length, tabela_info: tabelaInfo,
    viewport_meta: (document.querySelector('meta[name=viewport]') || {}).content || null,
    color_scheme_meta: (document.querySelector('meta[name=color-scheme]') || {}).content || null,
  };
}
"""

FOCO_JS = r"""
() => { const el = document.activeElement; if (!el || el === document.body) return null; const s = getComputedStyle(el);
  return {tag: el.tagName, t: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 40), href: (el.getAttribute('href') || '').slice(0, 40),
    contorno: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 ? `${s.outlineWidth} ${s.outlineStyle}` : null,
    sombra: s.boxShadow !== 'none' ? s.boxShadow.slice(0, 60) : null, visivel: el.getBoundingClientRect().height > 0}; }
"""


def mediana(xs):
    xs = [x for x in xs if x is not None]
    return round(statistics.median(xs), 3) if xs else None


def html_cru(url):
    try:
        r = requests.get(url, headers={"User-Agent": UA_D, "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.8"}, timeout=30)
    except Exception as e:  # noqa: BLE001
        return {"erro": str(e)[:120]}
    h = {k.lower(): v for k, v in r.headers.items()}
    csp = h.get("content-security-policy") or ""
    t = r.text
    return {"status": r.status_code, "bytes_html": len(r.content), "h1_no_html": "<h1" in t.lower(),
            "csp": bool(csp), "csp_report_only": bool(h.get("content-security-policy-report-only")),
            "csp_unsafe_inline_script": ("'unsafe-inline'" in csp and "script-src" in csp and "'strict-dynamic'" not in csp and "nonce-" not in csp),
            "csp_nonce_ou_hash": ("nonce-" in csp or "sha256-" in csp), "csp_strict_dynamic": "'strict-dynamic'" in csp,
            "csp_frame_ancestors": "frame-ancestors" in csp, "hsts": "strict-transport-security" in h,
            "nosniff": h.get("x-content-type-options", "").lower() == "nosniff", "x_frame": h.get("x-frame-options"),
            "referrer_policy": h.get("referrer-policy"), "permissions_policy": "permissions-policy" in h,
            "servidor": (h.get("server") or "")[:30]}


def bloqueado(page, resp):
    tit = (page.title() or "").lower()
    return (resp is None or resp.status in (401, 403, 429) or any(x in tit for x in ("access denied", "just a moment", "attention required", "robot")))


def carga_layout(b, url, w, h, ua, js=True):
    ctx = b.new_context(viewport={"width": w, "height": h}, user_agent=ua, java_script_enabled=js, locale="pt-BR",
                        device_scale_factor=2 if w < 800 else 1, is_mobile=w < 800, has_touch=w < 800)
    page = ctx.new_page()
    if js:
        page.add_init_script(OBSERVA)
    out = {}
    try:
        resp = page.goto(url, wait_until="load", timeout=60000)
        page.wait_for_timeout(4000)
        if bloqueado(page, resp):
            out = {"bloqueado": True, "status": resp.status if resp else None}
        elif js:
            out = page.evaluate(LAYOUT_JS)
            out["lcp"] = page.evaluate("window.__lcp")
            focos = []
            for _ in range(2):
                page.keyboard.press("Tab"); page.wait_for_timeout(150)
                focos.append(page.evaluate(FOCO_JS))
            out["foco_tab"] = focos
        else:
            out = page.evaluate("""() => { const h1 = document.querySelector('h1'); const b = h1 ? h1.getBoundingClientRect() : null;
              return {texto_visivel: (document.body.innerText || '').length, h1_visivel: !!(b && b.height > 0), h1_topo: b ? Math.round(b.top) : null,
                      opacidade_zero: [...document.querySelectorAll('main *')].slice(0, 2000).filter(e => getComputedStyle(e).opacity === '0' && (e.innerText || '').length > 20).length}; }""")
    except Exception as e:  # noqa: BLE001
        out = {"erro": str(e)[:160]}
    ctx.close()
    return out


def carga_perf(b, url):
    ctx = b.new_context(viewport={"width": 375, "height": 812}, user_agent=UA, device_scale_factor=2, is_mobile=True, has_touch=True, locale="pt-BR")
    page = ctx.new_page()
    page.add_init_script(OBSERVA)
    cdp = ctx.new_cdp_session(page)
    cdp.send("Network.enable")
    cdp.send("Network.emulateNetworkConditions", {"offline": False, "latency": 150, "downloadThroughput": 1.6 * 1024 * 1024 / 8,
                                                   "uploadThroughput": 750 * 1024 / 8})
    cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
    tipos, tam, hosts = {}, {}, {}
    cdp.on("Network.responseReceived", lambda e: tipos.__setitem__(e["requestId"], (e.get("type", "Other"), urlparse(e["response"]["url"]).hostname or "")))
    cdp.on("Network.loadingFinished", lambda e: tam.__setitem__(e["requestId"], e.get("encodedDataLength", 0)))
    out = {}
    try:
        t0 = time.time()
        resp = page.goto(url, wait_until="load", timeout=90000)
        load_ms = (time.time() - t0) * 1000
        page.wait_for_timeout(3000)
        if bloqueado(page, resp):
            ctx.close(); return {"bloqueado": True}
        lcp = page.evaluate("window.__lcp"); cls = page.evaluate("window.__cls"); lt = page.evaluate("window.__lt")
        tbt = sum(max(0, d - 50) for (s, d) in lt if s <= load_ms + 3000)
        base = urlparse(page.url).hostname or ""
        dom = ".".join(base.split(".")[-2:])
        por_tipo = {}
        terceiros = set()
        for rid, (tipo, host) in tipos.items():
            por_tipo[tipo] = por_tipo.get(tipo, 0) + tam.get(rid, 0)
            if host and not host.endswith(dom):
                terceiros.add(host)
        out = {"lcp_ms": round(lcp["t"]) if lcp else None, "lcp_tag": lcp["tag"] if lcp else None, "cls": round(cls, 4),
               "tbt_aprox_ms": round(tbt), "load_ms": round(load_ms), "kb_por_tipo": {k: round(v / 1024) for k, v in por_tipo.items()},
               "kb_total": round(sum(por_tipo.values()) / 1024), "hosts_terceiros": len(terceiros), "requisicoes": len(tipos)}
    except Exception as e:  # noqa: BLE001
        out = {"erro": str(e)[:160]}
    ctx.close()
    return out


def main():
    lista, saida = sys.argv[1], sys.argv[2]
    os.makedirs(saida, exist_ok=True)
    alvos = [l.rstrip("\n").split("\t") for l in open(lista, encoding="utf-8") if l.strip() and not l.startswith("#")]
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for slug, url in alvos:
            dest = os.path.join(saida, f"{slug}.json")
            if os.path.exists(dest):
                continue
            print("==", slug, url, flush=True)
            r = {"slug": slug, "url": url, "data": time.strftime("%Y-%m-%d"), "html_cru": html_cru(url),
                 "layout": {"1440": carga_layout(b, url, 1440, 900, UA_D), "375": carga_layout(b, url, 375, 812, UA)},
                 "sem_js": {"375": carga_layout(b, url, 375, 812, UA, js=False)}}
            if not os.environ.get("MQL_SEM_PERF"):
                runs = [carga_perf(b, url) for _ in range(RODADAS)]
                ok = [x for x in runs if "lcp_ms" in x]
                r["perf"] = {"rodadas": runs, "n_ok": len(ok), "mediana": {
                    "lcp_ms": mediana([x["lcp_ms"] for x in ok]), "cls": mediana([x["cls"] for x in ok]),
                    "tbt_aprox_ms": mediana([x["tbt_aprox_ms"] for x in ok]), "kb_total": mediana([x["kb_total"] for x in ok]),
                    "kb_script": mediana([x["kb_por_tipo"].get("Script", 0) for x in ok]),
                    "kb_imagem": mediana([x["kb_por_tipo"].get("Image", 0) for x in ok]),
                    "kb_fonte": mediana([x["kb_por_tipo"].get("Font", 0) for x in ok]),
                    "hosts_terceiros": mediana([x["hosts_terceiros"] for x in ok])}}
            tmp = dest + ".tmp"
            json.dump(r, open(tmp, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
            os.replace(tmp, dest)
            print("   ok", slug, flush=True)
        b.close()
    print("FIM", flush=True)


if __name__ == "__main__":
    main()
