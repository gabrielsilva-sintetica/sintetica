// EXEMPLO genérico: seções de uma barra lateral e o menu do celular feitos com <details> continuam abrindo e mostrando
// os links depois de uma transição de altura (interpolate-size); sem rolagem lateral a 375 px. Config (JSON):
// { "paginaDesktop": "/painel", "paginaCelular": "/painel", "secaoFechada": "nav details:not([open])",
//   "menuCelular": "details", "rotuloMenu": "menu", "login": { ... opcional } }
import { BASE, CFG, DESKTOP, CELULAR, motor, ok, pausa, fim, entrar } from "./exemplo-qa-comum.mjs";

const nav = await motor();
try {
  const p = await (await nav.newContext({ viewport: DESKTOP })).newPage();
  await entrar(p);
  await p.goto(BASE + CFG.paginaDesktop);
  const secao = await p.evaluateHandle((s) => [...document.querySelectorAll(s)].find((d) => d.checkVisibility()) ?? null, CFG.secaoFechada);
  if (await secao.evaluate((d) => !!d)) {
    await secao.evaluate((d) => d.querySelector("summary").click());
    await pausa(400);
    const r = await secao.evaluate((d) => ({ aberto: d.open, links: [...d.querySelectorAll("a")].filter((a) => a.checkVisibility()).length, altura: d.getBoundingClientRect().height }));
    ok(r.aberto && r.links > 0 && r.altura > 40, `desktop: seção abre e mostra ${r.links} link(s) (${Math.round(r.altura)} px)`);
  }
  await p.setViewportSize(CELULAR);
  await p.goto(BASE + CFG.paginaCelular);
  const menu = await p.evaluateHandle(([s, rotulo]) => [...document.querySelectorAll(s)].find((d) => d.checkVisibility() && new RegExp(rotulo, "i").test(d.querySelector("summary")?.textContent ?? "")) ?? null, [CFG.menuCelular, CFG.rotuloMenu]);
  const achou = await menu.evaluate((d) => !!d);
  ok(achou, "375 px: botão do menu encontrado");
  if (achou) {
    await menu.evaluate((d) => d.querySelector("summary").click());
    await pausa(400);
    const r = await menu.evaluate((d) => ({ aberto: d.open, links: [...d.querySelectorAll("a")].filter((a) => a.checkVisibility()).length }));
    ok(r.aberto && r.links > 0, `375 px: menu abre e mostra ${r.links} link(s) visível(is)`);
    const rol = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(rol <= 0, `375 px: sem rolagem lateral com o menu aberto (${rol})`);
  }
} finally {
  await nav.close();
}
fim();
