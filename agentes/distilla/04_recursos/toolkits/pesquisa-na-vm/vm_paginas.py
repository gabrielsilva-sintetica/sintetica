#!/usr/bin/env python3
# vm_paginas.py — roda NA VM do Colab: abre cada página pública em 1440×900 e 375×812 (Chromium do Playwright),
# grava a captura da primeira dobra e um JSON de auditoria de imagem, ícone e vetor. Nada de clique, login, cookie
# aceito ou CAPTCHA (METODO §8): uma carga por largura, pausa entre sites.
#
# Entrada: /content/pv/lista.tsv  ("<slug>\t<url>", linhas com # ignoradas)
# Saída:   /content/pv/capturas/r<RR>-<slug>-<desktop|375>-<AAAA-MM-DD>.png
#          /content/pv/auditoria/<slug>-<desktop|375>.json   e   /content/pv/auditoria/_resumo.tsv
# Ambiente: PV_RODADA (ex.: 08), PV_PAUSA (s, padrão 3).
import json, os, sys, time, datetime
from playwright.sync_api import sync_playwright

BASE = "/content/pv"
RODADA = os.environ.get("PV_RODADA", "00")
PAUSA = float(os.environ.get("PV_PAUSA", "3"))
HOJE = datetime.date.today().isoformat()
LARGURAS = [("desktop", {"width": 1440, "height": 900}, False, 1), ("375", {"width": 375, "height": 812}, True, 2)]
os.makedirs(f"{BASE}/capturas", exist_ok=True)
os.makedirs(f"{BASE}/auditoria", exist_ok=True)

# Medida feita dentro da página. Só lê o DOM e a Performance API; não clica nem altera nada.
AUDITORIA_JS = r"""
async () => {
  const q = s => [...document.querySelectorAll(s)];
  const vis = e => { try { return e.checkVisibility(); } catch (x) { return true; } };
  const ext = u => { const m = (u || '').split('?')[0].match(/\.(avif|webp|jpe?g|png|gif|svg|jxl|heic)$/i); return m ? m[1].toLowerCase().replace('jpeg', 'jpg') : (u && u.startsWith('data:image/') ? 'data-' + u.slice(11, 15).replace(/[;+].*/, '') : 'outro'); };
  const imgs = q('img');
  const formatos = {};
  imgs.forEach(i => { const f = ext(i.currentSrc || i.src); formatos[f] = (formatos[f] || 0) + 1; });
  let lcp = null;
  try {
    lcp = await new Promise(res => {
      new PerformanceObserver(l => { const e = l.getEntries().pop(); res(e ? { tag: e.element ? e.element.tagName : null, url: (e.url || '').slice(0, 160), tamanho: e.size, ms: Math.round(e.startTime) } : null); })
        .observe({ type: 'largest-contentful-paint', buffered: true });
      setTimeout(() => res(null), 1500);
    });
  } catch (x) {}
  const svgs = q('svg');
  let fundos = 0, gradientes = 0, n = 0;
  for (const e of document.querySelectorAll('body *')) {
    if (++n > 3000) break;
    const b = getComputedStyle(e).backgroundImage;
    if (b && b !== 'none') { if (b.includes('url(')) fundos++; if (b.includes('gradient')) gradientes++; }
  }
  const fontesIcone = new Set();
  q('i, span, button').slice(0, 1500).forEach(e => { const f = getComputedStyle(e).fontFamily; if (/icon|symbols|awesome|glyph/i.test(f)) fontesIcone.add(f.split(',')[0].replace(/["']/g, '')); });
  let rm = 0; for (const s of document.styleSheets) { try { for (const r of s.cssRules) if ((r.cssText || '').includes('prefers-reduced-motion')) rm++; } catch (x) {} }
  return {
    url: location.href.slice(0, 200), titulo: document.title.slice(0, 120), lang: document.documentElement.lang,
    h1: q('h1').map(h => h.innerText.trim().slice(0, 80)).slice(0, 3),
    img: {
      total: imgs.length, visiveis: imgs.filter(vis).length, formatos,
      em_picture: imgs.filter(i => i.parentElement && i.parentElement.tagName === 'PICTURE').length,
      com_srcset: imgs.filter(i => i.srcset).length, com_sizes: imgs.filter(i => i.sizes).length,
      lazy: imgs.filter(i => i.loading === 'lazy').length, fetchpriority_high: imgs.filter(i => i.fetchPriority === 'high').length,
      decoding_async: imgs.filter(i => i.decoding === 'async').length,
      sem_width_height: imgs.filter(i => !i.getAttribute('width') || !i.getAttribute('height')).length,
      sem_alt: imgs.filter(i => !i.hasAttribute('alt')).length, alt_vazio: imgs.filter(i => i.getAttribute('alt') === '').length,
      sources_por_tipo: q('picture source[type]').map(s => s.type).reduce((a, t) => (a[t] = (a[t] || 0) + 1, a), {})
    },
    svg: {
      inline: svgs.length, aria_hidden: svgs.filter(s => s.getAttribute('aria-hidden') === 'true').length,
      com_title_ou_label: svgs.filter(s => s.querySelector('title') || s.getAttribute('aria-label') || s.getAttribute('aria-labelledby')).length,
      role_img: svgs.filter(s => s.getAttribute('role') === 'img').length, sprite_use: q('svg use').length,
      img_svg_externo: imgs.filter(i => ext(i.currentSrc || i.src) === 'svg').length
    },
    css: { fundos_url: fundos, gradientes, fontes_de_icone: [...fontesIcone].slice(0, 5), regras_reduced_motion: rm },
    midia: { video: q('video').length, canvas: q('canvas').length, lottie: q('lottie-player, dotlottie-player, dotlottie-wc, [data-lottie], [class*=lottie i]').length,
             iframe: q('iframe').length, model_viewer: q('model-viewer').length },
    lcp,
    og_image: (document.querySelector('meta[property="og:image"]') || {}).content || null,
    jsonld: q('script[type="application/ld+json"]').length,
    landmarks: { header: q('header').length, nav: q('nav').length, main: q('main').length, footer: q('footer').length },
    pular: q('a[href^="#"]').filter(a => /pular|skip|conte|content|principal/i.test(a.textContent)).length,
    acoes: q('a, button').filter(vis).map(e => (e.innerText || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ')).filter(t => t && t.length < 40).slice(0, 30),
    botoes_sem_nome: q('button, [role=button]').filter(b => vis(b) && !((b.innerText || '').trim() || b.getAttribute('aria-label') || b.getAttribute('aria-labelledby') || b.title)).length,
    alts_amostra: imgs.filter(i => i.alt).map(i => i.alt.slice(0, 70)).slice(0, 12),
    texto: (document.body.innerText || '').replace(/\n{2,}/g, '\n').slice(0, 1500)
  };
}
"""


def carrega(pw, slug, url):
    linhas = []
    nav = pw.chromium.launch()
    for nome, vp, movel, escala in LARGURAS:
        rede = []
        ctx = nav.new_context(viewport=vp, is_mobile=movel, device_scale_factor=escala, locale="pt-BR")
        pg = ctx.new_page()
        pg.on("response", lambda r: rede.append(r) if r.request.resource_type == "image" else None)
        reg = {"slug": slug, "largura": nome, "pedido": url}
        try:
            r = pg.goto(url, wait_until="domcontentloaded", timeout=45000)
            pg.wait_for_timeout(4000)
            reg["status"] = r.status if r else None
            arq = f"{BASE}/capturas/r{RODADA}-{slug}-{nome}-{HOJE}.png"
            pg.screenshot(path=arq)
            reg["captura"] = os.path.basename(arq)
            reg.update(pg.evaluate(AUDITORIA_JS))
            tipos, bytes_ = {}, 0
            for resp in rede:
                ct = (resp.headers.get("content-type") or "?").split(";")[0]
                tipos[ct] = tipos.get(ct, 0) + 1
                try:
                    bytes_ += int(resp.headers.get("content-length") or 0)
                except ValueError:
                    pass
            reg["rede_imagens"] = {"pedidos": len(rede), "por_content_type": tipos, "bytes_declarados": bytes_}
            bloqueio = reg["status"] in (401, 403, 429) or any(w in (reg.get("titulo") or "").lower() for w in ("access denied", "just a moment", "attention required", "captcha"))
            reg["bloqueado"] = bool(bloqueio)
        except Exception as e:
            reg["erro"] = str(e).split("\n")[0][:200]
        tmp = f"{BASE}/auditoria/{slug}-{nome}.json.tmp"
        json.dump(reg, open(tmp, "w"), ensure_ascii=False, indent=1)
        os.replace(tmp, tmp[:-4])  # arquivo pela metade nunca vira pronto
        i = reg.get("img", {}); s = reg.get("svg", {})
        linhas.append("\t".join(str(x) for x in (slug, nome, reg.get("status"), reg.get("bloqueado"), i.get("total"), json.dumps(i.get("formatos", {})),
                                                  i.get("em_picture"), i.get("com_srcset"), i.get("lazy"), i.get("sem_width_height"), i.get("sem_alt"),
                                                  s.get("inline"), s.get("com_title_ou_label"), s.get("sprite_use"), (reg.get("lcp") or {}).get("tag"),
                                                  reg.get("rede_imagens", {}).get("bytes_declarados"), reg.get("erro", ""))))
        print("ok" if "erro" not in reg else "erro", slug, nome, reg.get("status"), flush=True)
        ctx.close()
    nav.close()
    return linhas


def main():
    pares = [l.rstrip("\n").split("\t") for l in open(f"{BASE}/lista.tsv", encoding="utf-8") if l.strip() and not l.startswith("#")]
    resumo = f"{BASE}/auditoria/_resumo.tsv"
    if not os.path.exists(resumo):
        open(resumo, "w").write("slug\tlargura\tstatus\tbloqueado\timg\tformatos\tpicture\tsrcset\tlazy\tsem_wh\tsem_alt\tsvg_inline\tsvg_nomeado\tsvg_use\tlcp\tbytes_img\terro\n")
    with sync_playwright() as pw:
        for slug, url in pares:
            if os.path.exists(f"{BASE}/auditoria/{slug}-375.json"):
                print("pulado (já feito)", slug, flush=True)
                continue
            with open(resumo, "a") as f:
                f.write("\n".join(carrega(pw, slug, url)) + "\n")
            time.sleep(PAUSA)
    print("PAGINAS_FIM", flush=True)


if __name__ == "__main__":
    sys.exit(main())
