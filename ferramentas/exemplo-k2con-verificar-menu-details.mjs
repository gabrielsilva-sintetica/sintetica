// EXEMPLO (K2CON): seções da barra lateral e menu do celular feitos com <details> continuam abrindo e mostrando os
// links depois de uma transição de altura (interpolate-size); sem rolagem lateral a 375 px.
// Uso: K2CON_QA_SENHA=… node exemplo-k2con-verificar-menu-details.mjs <raiz-do-repo-k2con> <base>
import { pathToFileURL } from "node:url";

const [raiz, base] = process.argv.slice(2);
const { launch, UA } = await import(pathToFileURL(`${raiz}/scripts/qa/lib/chrome.mjs`).href);
const falhas = [];
const ok = (c, m) => { console.log(`${c ? "✔" : "✖"} ${m}`); if (!c) falhas.push(m); };
const nav = await launch({ headless: true });
try {
  const p = await (await nav.createBrowserContext()).newPage();
  await p.setUserAgent(UA.desktop);
  await p.setViewport({ width: 1440, height: 900 });
  await p.goto(`${base}/entrar`, { waitUntil: "load" });
  await p.type('input[type="email"]', "adm@t.invalid");
  await p.type('input[type="password"]', process.env.K2CON_QA_SENHA);
  await Promise.all([p.waitForNavigation({ waitUntil: "load" }), p.click('form[action="/api/entrar"] button')]);
  // desktop: abrir uma seção fechada da barra lateral
  const fechada = await p.evaluateHandle(() => [...document.querySelectorAll("nav details:not([open])")].find((d) => d.checkVisibility()));
  const temFechada = await fechada.evaluate((d) => !!d);
  if (temFechada) {
    await fechada.evaluate((d) => d.querySelector("summary").click());
    await new Promise((r) => setTimeout(r, 400));
    const r = await fechada.evaluate((d) => ({ aberto: d.open, links: [...d.querySelectorAll("a")].filter((a) => a.checkVisibility()).length, altura: d.getBoundingClientRect().height }));
    ok(r.aberto && r.links > 0 && r.altura > 40, `desktop: seção da barra abre e mostra ${r.links} link(s) (${Math.round(r.altura)} px)`);
  }
  // celular: abrir o menu
  await p.setUserAgent(UA.android);
  await p.setViewport({ width: 375, height: 812, isMobile: true, hasTouch: true });
  await p.goto(`${base}/admin`, { waitUntil: "load" });
  const menu = await p.evaluateHandle(() => [...document.querySelectorAll("details")].find((d) => d.checkVisibility() && /menu/i.test(d.querySelector("summary")?.textContent ?? "")));
  const achou = await menu.evaluate((d) => !!d);
  ok(achou, "375 px: botão Menu encontrado");
  if (achou) {
    await menu.evaluate((d) => d.querySelector("summary").click());
    await new Promise((r) => setTimeout(r, 400));
    const r = await menu.evaluate((d) => ({ aberto: d.open, links: [...d.querySelectorAll("a")].filter((a) => a.checkVisibility()).length }));
    ok(r.aberto && r.links > 0, `375 px: menu abre e mostra ${r.links} link(s) visível(is)`);
    const rol = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(rol <= 0, `375 px: sem rolagem lateral com o menu aberto (${rol})`);
  }
} finally {
  await nav.close();
}
console.log(falhas.length ? `\n${falhas.length} falha(s)` : "\ntudo ok");
process.exit(falhas.length ? 1 : 0);
