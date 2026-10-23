// EXEMPLO (K2CON, feat/ux-parceiros): verificação de comportamento que o e2e não cobre — gaveta de filtros, limpar
// filtros, UF, cotas, envio único (POST retido por interceptação: 2 cliques = 1 requisição). Rotas e contas são as do
// ambiente de teste da K2CON; o padrão é o que vale (doc 19 §4).
// Uso: K2CON_QA_SENHA=… node exemplo-k2con-verificar-comportamento.mjs <raiz-do-repo-k2con> <base>
import { pathToFileURL } from "node:url";

const [raiz, base = "http://localhost:3012"] = process.argv.slice(2);
const { launch, UA } = await import(pathToFileURL(`${raiz}/scripts/qa/lib/chrome.mjs`).href);
const senha = process.env.K2CON_QA_SENHA;
const falhas = [];
const ok = (cond, msg) => { console.log(`${cond ? "✔" : "✖"} ${msg}`); if (!cond) falhas.push(msg); };

const nav = await launch({ headless: true });
try {
  const p = await nav.newPage();
  await p.setUserAgent(UA.desktop);
  await p.setViewport({ width: 1440, height: 900 });

  // ---------- envio único: o POST de login fica retido; dois cliques = uma requisição ----------
  await p.goto(`${base}/entrar`, { waitUntil: "load" });
  await p.setRequestInterception(true);
  let posts = 0;
  p.on("request", (r) => {
    if (r.method() === "POST" && r.url().includes("/api/entrar")) { posts++; setTimeout(() => r.respond({ status: 204 }).catch(() => {}), 1500); return; } // retido 1,5 s; 204 = não navega
    r.continue();
  });
  await p.type('input[type="email"]', "adm@t.invalid");
  await p.type('input[type="password"]', senha);
  await p.click('form[action="/api/entrar"] button');
  await new Promise((r) => setTimeout(r, 300));
  const rotulo = await p.$eval('form[action="/api/entrar"] button', (b) => b.textContent);
  await p.$eval('form[action="/api/entrar"] button', (b) => b.click());
  await new Promise((r) => setTimeout(r, 500));
  ok(posts === 1, `envio único: ${posts} POST depois de dois cliques`);
  ok(rotulo === "Enviando…", `envio único: botão mostra "${rotulo}"`);
  await p.close();

  // ---------- login de verdade ----------
  const q = await nav.newPage();
  await q.setUserAgent(UA.desktop);
  await q.setViewport({ width: 1440, height: 900 });
  await q.goto(`${base}/entrar`, { waitUntil: "load" });
  await q.type('input[type="email"]', "adm@t.invalid");
  await q.type('input[type="password"]', senha);
  await Promise.all([q.waitForNavigation({ waitUntil: "load" }), q.click('form[action="/api/entrar"] button')]);

  // ---------- gaveta de filtros: desktop sempre aberta e sem resumo ----------
  await q.goto(`${base}/admin/parceiros`, { waitUntil: "load" });
  const desk = await q.evaluate(() => {
    const d = document.querySelector("details[data-filtros]");
    const s = d.querySelector("summary");
    const i = d.querySelector('input[name="busca"]');
    i.focus();
    return { aberto: d.open, resumo: getComputedStyle(s).display, campoVisivel: i.checkVisibility(), foco: document.activeElement === i };
  });
  ok(!desk.aberto && desk.resumo === "none" && desk.campoVisivel && desk.foco, `desktop: gaveta fechada no HTML, resumo oculto, campo visível e focável ${JSON.stringify(desk)}`);

  // ---------- com filtro: aberta + "Limpar filtros (1)" ----------
  await q.goto(`${base}/admin/parceiros?busca=xyz`, { waitUntil: "load" });
  const comFiltro = await q.evaluate(() => {
    const a = [...document.querySelectorAll("a")].find((x) => x.textContent.startsWith("Limpar filtros"));
    return { aberto: document.querySelector("details[data-filtros]").open, texto: a?.textContent, href: a?.getAttribute("href") };
  });
  ok(comFiltro.aberto && comFiltro.texto === "Limpar filtros (1)" && comFiltro.href === "?", `com filtro: ${JSON.stringify(comFiltro)}`);
  await q.click('a[href="?"]');
  await q.waitForNavigation({ waitUntil: "load" }).catch(() => {});
  ok(new URL(q.url()).search === "", `"Limpar filtros" volta para ${q.url()}`);

  // ---------- celular: resumo visível, campo escondido até abrir ----------
  await q.setUserAgent(UA.android);
  await q.setViewport({ width: 375, height: 812, isMobile: true, hasTouch: true });
  await q.goto(`${base}/admin/parceiros`, { waitUntil: "load" });
  const antes = await q.evaluate(() => {
    const d = document.querySelector("details[data-filtros]");
    return { aberto: d.open, resumo: getComputedStyle(d.querySelector("summary")).display, campo: d.querySelector('input[name="busca"]').checkVisibility() };
  });
  await q.click("details[data-filtros] > summary");
  const depois = await q.evaluate(() => document.querySelector('details[data-filtros] input[name="busca"]').checkVisibility());
  ok(!antes.aberto && antes.resumo !== "none" && !antes.campo && depois, `375 px: fechada=${!antes.aberto}, resumo ${antes.resumo}, campo visível ${antes.campo} → ${depois} ao abrir`);
  const rolagem = await q.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(rolagem <= 0, `375 px: sem rolagem horizontal (${rolagem})`);

  // ---------- venda nova: uma fieldset por cota; rodapé empilhado no celular ----------
  await q.goto(`${base}/admin/vendas/nova`, { waitUntil: "load" });
  const venda = await q.evaluate(() => {
    const legendas = [...document.querySelectorAll("fieldset > legend")].map((l) => l.textContent);
    const barra = [...document.querySelectorAll("form button")].find((b) => b.textContent === "Registrar venda");
    return { legendas, larguraBotao: barra.getBoundingClientRect().width, prefixo: document.querySelector('[data-slot="input-group-addon"]')?.textContent, autocompletar: document.querySelector('form[action="/api/admin/vendas/nova"]').getAttribute("autocomplete") };
  });
  ok(venda.legendas.filter((l) => /^Cota \d$/.test(l)).length === 5, `venda: legendas ${venda.legendas.join(", ")}`);
  ok(venda.larguraBotao > 300, `375 px: "Registrar venda" em largura total (${Math.round(venda.larguraBotao)} px)`);
  ok(venda.prefixo === "R$" && venda.autocompletar === "off", `venda: prefixo ${venda.prefixo}, autocomplete=${venda.autocompletar}`);

  // ---------- usuário: bloqueio em zona de perigo, depois das ações de rotina ----------
  await q.setUserAgent(UA.desktop);
  await q.setViewport({ width: 1440, height: 900 });
  await q.goto(`${base}/admin/usuarios`, { waitUntil: "load" });
  const link = await q.evaluate(() => [...document.querySelectorAll('a[href^="/admin/usuarios/"]')].map((a) => a.getAttribute("href")).find((h) => /\/\d+$/.test(h)));
  if (link) {
    await q.goto(`${base}${link}`, { waitUntil: "load" });
    const zona = await q.evaluate(() => {
      const h = [...document.querySelectorAll("h3")].find((x) => x.textContent === "Bloquear acesso");
      return { existe: !!h, perigoNaZona: !!h?.parentElement.querySelector("summary, button")?.textContent.includes("Bloquear") };
    });
    ok(zona.existe && zona.perigoNaZona, `usuário ${link}: "Bloquear acesso" na zona de perigo ${JSON.stringify(zona)}`);
  }

  // ---------- público: Seja parceiro largo, UF em lista ----------
  const anonimo = await nav.createBrowserContext();
  const r = await anonimo.newPage();
  await r.setUserAgent(UA.desktop);
  await r.setViewport({ width: 1440, height: 900 });
  await r.goto(`${base}/seja-parceiro`, { waitUntil: "load" });
  const sp = await r.evaluate(() => ({
    largura: document.querySelector("form[action='/api/publico/cadastro']").getBoundingClientRect().width,
    uf: document.querySelector("select[name='uf']")?.options.length,
    legendas: [...document.querySelectorAll("legend")].map((l) => l.textContent.slice(0, 8)),
    aviso: document.body.textContent.includes("são obrigatórios"),
  }));
  ok(sp.largura > 600 && sp.uf === 28 && sp.aviso && sp.legendas[0] === "1 de 5 ·", `seja-parceiro: ${JSON.stringify(sp)}`);
} finally {
  await nav.close();
}
console.log(falhas.length ? `\n${falhas.length} falha(s)` : "\ntudo ok");
process.exit(falhas.length ? 1 : 0);
