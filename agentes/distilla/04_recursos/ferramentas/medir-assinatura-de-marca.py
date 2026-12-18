#!/usr/bin/env python3
# medir-assinatura-de-marca.py — mede a ASSINATURA VISUAL e a CONSISTÊNCIA de uma página pública de marca:
# famílias de fonte (com a fatia de cada uma), tamanhos de fonte distintos, cores de texto e de fundo, cor e raio
# das ações com fundo (a "cor de ação"), propriedades CSS personalizadas (tokens) declaradas, tema escuro, logo
# (SVG ou imagem) e ícones. Só lê DOM e CSSOM; não clica, não aceita cookie, não faz login (METODO §8).
#
# Conceitos: 03_conhecimento/design/conceitos/44-identidade-e-assinatura-visual.md, 47-consistencia-e-arquitetura-de-marca.md,
# 48-imagem-ilustracao-e-iconografia.md (frente E, 2026-10-28).
#
# Onde rodar: na VM do Colab (RITUAIS F3), com o Chromium do Playwright já instalado pelo
# `04_recursos/toolkits/pesquisa-na-vm/vm.sh abre <sessão>`. Local só para 1–2 páginas.
#   colab upload -s <sessão> 04_recursos/ferramentas/medir-assinatura-de-marca.py /content/pv/marca.py
#   colab upload -s <sessão> lista.tsv /content/pv/marca.tsv          # "<slug>\t<url>", # = comentário
#   (disparo destacado: python3 -u /content/pv/marca.py /content/pv/marca.tsv /content/pv/marca > /content/pv/marca.log)
# Saída: <pasta>/<slug>-<largura>.json e <pasta>/_resumo.tsv (uma linha por página e largura).
import json, os, sys, time
from playwright.sync_api import sync_playwright

LARGURAS = [("desktop", {"width": 1440, "height": 900}, False, 1), ("375", {"width": 375, "height": 812}, True, 2)]
PAUSA = float(os.environ.get("PV_PAUSA", "3"))

MEDIDA_JS = r"""
() => {
  const vis = e => { try { return e.checkVisibility(); } catch (x) { return true; } };
  const conta = (m, k, n = 1) => { m[k] = (m[k] || 0) + n; };
  const top = (m, n) => Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n);
  // elementos com texto próprio (nó de texto filho não vazio), visíveis
  const comTexto = [];
  for (const e of document.querySelectorAll('body *')) {
    if (comTexto.length >= 4000) break;
    if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'PATH'].includes(e.tagName)) continue;
    if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    if (vis(e)) comTexto.push(e);
  }
  const familias = {}, tamanhos = {}, coresTexto = {}, pesos = {};
  for (const e of comTexto) {
    const cs = getComputedStyle(e);
    const chars = [...e.childNodes].filter(n => n.nodeType === 3).reduce((s, n) => s + n.textContent.trim().length, 0);
    conta(familias, cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(), chars);
    conta(tamanhos, cs.fontSize);
    conta(coresTexto, cs.color, chars);
    conta(pesos, cs.fontWeight);
  }
  const totalChars = Object.values(familias).reduce((a, b) => a + b, 0) || 1;
  // fundos não transparentes
  const fundos = {}; let n = 0;
  for (const e of document.querySelectorAll('body *')) {
    if (++n > 4000) break;
    const b = getComputedStyle(e).backgroundColor;
    if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b) && vis(e)) { const r = e.getBoundingClientRect(); conta(fundos, b, Math.round(r.width * r.height / 1000)); }
  }
  // ações com fundo próprio (botões e links-botão)
  const acoes = [...document.querySelectorAll('a, button, [role=button], input[type=submit]')].filter(vis);
  const fundoAcao = {}, raioAcao = {}, fonteAcao = {};
  let comFundo = 0;
  for (const a of acoes) {
    const cs = getComputedStyle(a);
    const b = cs.backgroundColor;
    if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b)) {
      const r = a.getBoundingClientRect();
      if (r.width < 40 || r.height < 20) continue;
      comFundo++; conta(fundoAcao, b); conta(raioAcao, cs.borderRadius); conta(fonteAcao, cs.fontFamily.split(',')[0].replace(/["']/g, '').trim());
    }
  }
  // tokens: propriedades personalizadas declaradas em :root/html/body
  const props = new Set(); let regrasDark = 0, regrasRM = 0;
  const varre = regras => { for (const r of regras) {
    if (r.cssRules && !r.selectorText) { if ((r.conditionText || r.media?.mediaText || '').includes('prefers-color-scheme: dark')) regrasDark++; if ((r.conditionText || r.media?.mediaText || '').includes('prefers-reduced-motion')) regrasRM++; varre(r.cssRules); continue; }
    if (r.selectorText && /(^|,)\s*(:root|html|body)\b/.test(r.selectorText) && r.style) for (const p of r.style) if (p.startsWith('--')) props.add(p);
  } };
  for (const s of document.styleSheets) { try { varre(s.cssRules); } catch (x) {} }
  const prefixos = {}; for (const p of props) conta(prefixos, p.slice(2).split(/[-_]/)[0]);
  // logo: primeiro link para a home dentro do cabeçalho
  const cab = document.querySelector('header') || document.body;
  const home = [...cab.querySelectorAll('a')].find(a => { try { const u = new URL(a.href); return u.origin === location.origin && /^\/([a-z]{2}(-[a-z]{2})?\/?)?$/i.test(u.pathname); } catch (x) { return false; } });
  const logo = home ? { tem_svg: !!home.querySelector('svg'), tem_img: !!home.querySelector('img'), nome: (home.getAttribute('aria-label') || home.innerText || (home.querySelector('img') || {}).alt || (home.querySelector('svg title') || {}).textContent || '').trim().slice(0, 60) } : null;
  const h1 = document.querySelector('h1');
  const cs1 = h1 ? getComputedStyle(h1) : null;
  const csb = getComputedStyle(document.body);
  return {
    url: location.href.slice(0, 200), titulo: document.title.slice(0, 120), lang: document.documentElement.lang,
    theme_color: (document.querySelector('meta[name="theme-color"]') || {}).content || null,
    color_scheme: getComputedStyle(document.documentElement).colorScheme,
    fonte: {
      familias_distintas: Object.keys(familias).length,
      familias_ge_5pct: Object.entries(familias).filter(([, c]) => c / totalChars >= 0.05).length,
      top: top(familias, 6).map(([f, c]) => [f, Math.round(100 * c / totalChars)]),
      tamanhos_distintos: Object.keys(tamanhos).length, tamanhos_top: top(tamanhos, 8),
      pesos: top(pesos, 6),
      h1: cs1 ? { familia: cs1.fontFamily.split(',')[0].replace(/["']/g, ''), tamanho: cs1.fontSize, peso: cs1.fontWeight, caixa: cs1.textTransform, espaco_letra: cs1.letterSpacing } : null,
      corpo: { familia: csb.fontFamily.split(',')[0].replace(/["']/g, ''), tamanho: csb.fontSize }
    },
    cor: {
      texto_distintas: Object.keys(coresTexto).length, texto_top: top(coresTexto, 6).map(([c, k]) => [c, Math.round(100 * k / totalChars)]),
      fundo_distintas: Object.keys(fundos).length, fundo_top: top(fundos, 6)
    },
    acao: { visiveis: acoes.length, com_fundo: comFundo, fundos_distintos: Object.keys(fundoAcao).length, fundo_top: top(fundoAcao, 5),
            raios_distintos: Object.keys(raioAcao).length, raio_top: top(raioAcao, 5), fonte_top: top(fonteAcao, 3) },
    tokens: { props_raiz: props.size, prefixos: top(prefixos, 8) },
    temas: { regras_dark: regrasDark, regras_reduced_motion: regrasRM },
    logo,
    icones: { svg_inline: document.querySelectorAll('svg').length, sprite_use: document.querySelectorAll('svg use').length }
  };
}
"""


def mede(pw, slug, url, pasta):
    linhas = []
    nav = pw.chromium.launch()
    for nome, vp, movel, escala in LARGURAS:
        ctx = nav.new_context(viewport=vp, is_mobile=movel, device_scale_factor=escala, locale="pt-BR")
        pg = ctx.new_page()
        reg = {"slug": slug, "largura": nome, "pedido": url, "data": time.strftime("%Y-%m-%d")}
        try:
            r = pg.goto(url, wait_until="domcontentloaded", timeout=45000)
            pg.wait_for_timeout(4000)
            reg["status"] = r.status if r else None
            reg.update(pg.evaluate(MEDIDA_JS))
            reg["bloqueado"] = reg["status"] in (401, 403, 429) or any(w in (reg.get("titulo") or "").lower() for w in ("access denied", "just a moment", "attention required", "captcha"))
        except Exception as e:
            reg["erro"] = str(e).split("\n")[0][:200]
        tmp = f"{pasta}/{slug}-{nome}.json.tmp"
        json.dump(reg, open(tmp, "w"), ensure_ascii=False, indent=1)
        os.replace(tmp, tmp[:-4])
        f, c, a, t = reg.get("fonte", {}), reg.get("cor", {}), reg.get("acao", {}), reg.get("tokens", {})
        linhas.append("\t".join(str(x) for x in (slug, nome, reg.get("status"), reg.get("bloqueado"), f.get("familias_distintas"), f.get("familias_ge_5pct"),
                                                  json.dumps(f.get("top", [])[:3], ensure_ascii=False), f.get("tamanhos_distintos"), c.get("texto_distintas"),
                                                  a.get("com_fundo"), a.get("fundos_distintos"), json.dumps(a.get("fundo_top", [])[:2]), a.get("raios_distintos"),
                                                  json.dumps(a.get("raio_top", [])[:2]), t.get("props_raiz"), reg.get("temas", {}).get("regras_dark"),
                                                  json.dumps(reg.get("logo"), ensure_ascii=False), reg.get("erro", ""))))
        print("ok" if "erro" not in reg else "erro", slug, nome, reg.get("status"), flush=True)
        ctx.close()
    nav.close()
    return linhas


def main():
    lista, pasta = sys.argv[1], sys.argv[2]
    os.makedirs(pasta, exist_ok=True)
    pares = [l.rstrip("\n").split("\t") for l in open(lista, encoding="utf-8") if l.strip() and not l.startswith("#")]
    resumo = f"{pasta}/_resumo.tsv"
    if not os.path.exists(resumo):
        open(resumo, "w").write("slug\tlargura\tstatus\tbloqueado\tfamilias\tfamilias_ge5\ttop3_familias\ttamanhos\tcores_texto\tacoes_com_fundo\tfundos_acao\ttop2_fundo_acao\traios_acao\ttop2_raio\tprops_raiz\tregras_dark\tlogo\terro\n")
    with sync_playwright() as pw:
        for slug, url in pares:
            if os.path.exists(f"{pasta}/{slug}-375.json"):
                print("pulado (já feito)", slug, flush=True)
                continue
            with open(resumo, "a") as f:
                f.write("\n".join(mede(pw, slug, url, pasta)) + "\n")
            time.sleep(PAUSA)
    print("MARCA_FIM", flush=True)


if __name__ == "__main__":
    sys.exit(main())
