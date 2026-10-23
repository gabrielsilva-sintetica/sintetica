// EXEMPLO (K2CON, feat/ux-parceiros-3): :user-invalid (aviso escondido antes e durante a digitação, visível ao sair
// do campo, some ao corrigir; borda comparada com a cor de text-destructive depois da transição), reduced motion com
// emulateMediaFeatures, faixa e página de novidades, gaveta fechada com chip.
// Uso: K2CON_QA_SENHA=… node exemplo-k2con-verificar-validacao-e-movimento.mjs <raiz-do-repo-k2con> <base>
import { pathToFileURL } from "node:url";

const [raiz, base] = process.argv.slice(2);
const { launch, UA } = await import(pathToFileURL(`${raiz}/scripts/qa/lib/chrome.mjs`).href);
const senha = process.env.K2CON_QA_SENHA;
const falhas = [];
const ok = (cond, msg) => { console.log(`${cond ? "✔" : "✖"} ${msg}`); if (!cond) falhas.push(msg); };

const nav = await launch({ headless: true });
try {
  // ---------- :user-invalid no cadastro público (anônimo) ----------
  const anon = await (await nav.createBrowserContext()).newPage();
  await anon.setViewport({ width: 1440, height: 900 });
  await anon.goto(`${base}/seja-parceiro`, { waitUntil: "load" });
  const estado = () => anon.evaluate(() => {
    const i = document.getElementById("f-email");
    const aviso = [...i.closest('[data-slot="field"]').querySelectorAll("p")].find((p) => p.textContent.includes("Confira este campo"));
    return { borda: getComputedStyle(i).borderTopColor, aviso: aviso ? aviso.checkVisibility() : null };
  });
  const antes = await estado();
  await anon.click("#f-email");
  await anon.keyboard.type("nome@");
  const digitando = await estado();
  await anon.keyboard.press("Tab");
  await new Promise((r) => setTimeout(r, 500)); // a borda tem transition-colors: medir depois dela
  const depois = await estado();
  const corErro = await anon.evaluate(() => { const t = document.createElement("i"); t.className = "text-destructive"; document.body.append(t); const c = getComputedStyle(t).color; t.remove(); return c; });
  ok(depois.borda === corErro, `borda ao sair = cor de erro (${depois.borda} × ${corErro})`);
  ok(antes.aviso === false && digitando.aviso === false && depois.aviso === true && depois.borda !== antes.borda,
    `:user-invalid — antes ${JSON.stringify(antes)}, digitando ${JSON.stringify(digitando)}, ao sair ${JSON.stringify(depois)}`);
  await anon.click("#f-email", { clickCount: 3 });
  await anon.keyboard.type("nome@empresa.com.br");
  await anon.keyboard.press("Tab");
  const corrigido = await estado();
  ok(corrigido.aviso === false, `corrigido: aviso some (${JSON.stringify(corrigido)})`);

  // ---------- reduced motion: transform sai, cor fica ----------
  // (o formulário ficou "alterado": o aviso de saída do app.js seguraria um reload — prova de que ele funciona)
  const rmPag = await (await nav.createBrowserContext()).newPage();
  await rmPag.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await rmPag.goto(`${base}/entrar`, { waitUntil: "load" });
  const rm = await rmPag.evaluate(() => getComputedStyle(document.querySelector("a, button")).transitionProperty);
  ok(!/transform|all/.test(rm) && /color/.test(rm), `reduced motion: transition-property = ${rm}`);

  // ---------- logado: faixa de novidades, página /novidades, gaveta fechada com filtro no celular ----------
  const ctx = await nav.createBrowserContext();
  const p = await ctx.newPage();
  await p.setUserAgent(UA.desktop);
  await p.setViewport({ width: 1440, height: 900 });
  await p.goto(`${base}/entrar`, { waitUntil: "load" });
  await p.type('input[type="email"]', "p@t.invalid");
  await p.type('input[type="password"]', senha);
  await Promise.all([p.waitForNavigation({ waitUntil: "load" }), p.click('form[action="/api/entrar"] button')]);
  const faixa = await p.evaluate(() => [...document.querySelectorAll('[role="note"] a[href="/novidades"]')].length);
  ok(faixa === 1, `faixa de novidades no painel: ${faixa}`);
  const r = await p.goto(`${base}/novidades`, { waitUntil: "load" });
  const nov = await p.evaluate(() => ({ h1: document.querySelector("h1")?.textContent, faixa: [...document.querySelectorAll('[role="note"] a[href="/novidades"]')].length, secoes: document.querySelectorAll("main h2").length }));
  ok(r.status() === 200 && nov.h1 === "O que mudou no Portal" && nov.faixa === 0 && nov.secoes >= 4, `/novidades: ${r.status()} ${JSON.stringify(nov)}`);

  await p.setUserAgent(UA.android);
  await p.setViewport({ width: 375, height: 812, isMobile: true, hasTouch: true });
  await p.goto(`${base}/parceiro/indicacoes?resultado=vendeu`, { waitUntil: "load" });
  const gav = await p.evaluate(() => {
    const d = document.querySelector("details[data-filtros]");
    const chips = document.querySelectorAll('nav[aria-label="Filtros aplicados"] a').length;
    return { aberta: d.open, chips, resumo: d.querySelector("summary").textContent.trim() };
  });
  ok(!gav.aberta && gav.chips === 1 && /\(1\)/.test(gav.resumo), `375 px com filtro: gaveta fechada, chips visíveis ${JSON.stringify(gav)}`);
} finally {
  await nav.close();
}
console.log(falhas.length ? `\n${falhas.length} falha(s)` : "\ntudo ok");
process.exit(falhas.length ? 1 : 0);
