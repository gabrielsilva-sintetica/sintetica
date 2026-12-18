# vm_medir.py — roda na VM do Colab (uma sessão por frente; usada pela frente A do índice, sessão fe-indice-formato, 2026-10-28). Lê /content/pv/tarefas.json
# ([{"slug","url","largura","modo": "form"|"heroi"}]) e grava /content/pv/medidas.json (gravado em .tmp e renomeado).
# Só lê posições do DOM (getBoundingClientRect); sem clique, sem conta, sem envio de formulário.
import json, os, time
from playwright.sync_api import sync_playwright

B = "/content/pv"
JS_FORM = r"""() => {
  const campos = [...document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, textarea')]
    .filter((c) => c.offsetParent && c.id);
  const linhas = [];
  for (const c of campos) {
    const l = document.querySelector('label[for="' + CSS.escape(c.id) + '"]'); if (!l || !l.offsetParent) continue;
    const lr = l.getBoundingClientRect(), cr = c.getBoundingClientRect();
    if (cr.top < lr.bottom - 2) continue;
    linhas.push({ rotuloTopo: lr.top + scrollY, rotuloBase: lr.bottom + scrollY, campoTopo: cr.top + scrollY, campoBase: cr.bottom + scrollY });
  }
  linhas.sort((a, b) => a.rotuloTopo - b.rotuloTopo);
  const dentro = linhas.map((x) => Math.round(x.campoTopo - x.rotuloBase));
  const entre = []; for (let i = 1; i < linhas.length; i++) { const g = Math.round(linhas[i].rotuloTopo - linhas[i - 1].campoBase); if (g > 0 && g < 200) entre.push(g); }
  return { titulo: document.title, campos: linhas.length, dentro, entre };
}"""
JS_HEROI = r"""() => {
  const W = innerWidth, H = innerHeight;
  const h1 = [...document.querySelectorAll('h1')].find((e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; });
  const r = h1 ? h1.getBoundingClientRect() : null;
  const midias = [...document.querySelectorAll('img, video, picture, canvas')].map((e) => ({ e, r: e.getBoundingClientRect() }))
    .filter((x) => x.r.width * x.r.height > 0 && x.r.top < H && x.r.bottom > 0 && x.r.left < W && x.r.right > 0)
    .sort((a, b) => b.r.width * b.r.height - a.r.width * a.r.height);
  const m = midias[0];
  const cta = [...document.querySelectorAll('a, button')].map((e) => ({ e, r: e.getBoundingClientRect() }))
    .filter((x) => x.r.width > 40 && x.r.height > 20 && x.r.top >= 0 && x.r.bottom <= H && r && x.r.top >= r.top)
    .sort((a, b) => a.r.top - b.r.top)[0];
  const arred = (n) => Math.round(n);
  return {
    titulo: document.title, W, H,
    h1: r && { texto: h1.innerText.trim().slice(0, 80), esq: arred(r.left), dir: arred(r.right), topo: arred(r.top), alinhamento: getComputedStyle(h1).textAlign },
    desvio_h1_centro_pct: r ? Math.round(((r.left + r.right) / 2 - W / 2) / W * 1000) / 10 : null,
    midia: m && { tag: m.e.tagName, esq: arred(m.r.left), dir: arred(m.r.right), topo: arred(m.r.top), largura: arred(m.r.width), altura: arred(m.r.height),
                  centro_pct: Math.round(((m.r.left + m.r.right) / 2) / W * 1000) / 10 },
    cta: cta && { texto: (cta.e.innerText || cta.e.getAttribute('aria-label') || '').trim().slice(0, 40), esq: arred(cta.r.left), topo: arred(cta.r.top),
                  centro_pct: Math.round(((cta.r.left + cta.r.right) / 2) / W * 1000) / 10 },
  };
}"""

tarefas = json.load(open(f"{B}/tarefas.json"))
saida = []
with sync_playwright() as p:
    nav = p.chromium.launch()
    for t in tarefas:
        r = {"slug": t["slug"], "url": t["url"], "largura": t["largura"], "modo": t["modo"], "data": time.strftime("%Y-%m-%d")}
        try:
            altura = 812 if t["largura"] <= 500 else 900
            ctx = nav.new_context(viewport={"width": t["largura"], "height": altura}, locale="pt-BR")
            pg = ctx.new_page()
            resp = pg.goto(t["url"], wait_until="load", timeout=45000)
            r["status"] = resp.status if resp else None
            pg.wait_for_timeout(5000)
            r["resultado"] = pg.evaluate(JS_FORM if t["modo"] == "form" else JS_HEROI)
            ctx.close()
        except Exception as e:
            r["erro"] = str(e)[:300]
        saida.append(r)
        print(t["slug"], t["largura"], "ok" if "resultado" in r else "ERRO", flush=True)
    nav.close()
json.dump(saida, open(f"{B}/medidas.json.tmp", "w"), ensure_ascii=False, indent=1)
os.replace(f"{B}/medidas.json.tmp", f"{B}/medidas.json")
print("FIM", len(saida), flush=True)
