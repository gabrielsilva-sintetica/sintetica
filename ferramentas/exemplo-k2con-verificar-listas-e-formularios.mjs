// EXEMPLO (K2CON, feat/ux-parceiros-2): chips de filtro, vazio por motivo, th scope=row, coluna secundária só no
// celular (checkVisibility), "(opcional)", ordem dica→controle (compareDocumentPosition), selo com ícone, jornada.
// Uso: K2CON_QA_SENHA=… node exemplo-k2con-verificar-listas-e-formularios.mjs <raiz-do-repo-k2con> <base>
import { pathToFileURL } from "node:url";

const [raiz, base = "http://localhost:3012"] = process.argv.slice(2);
const { launch, UA } = await import(pathToFileURL(`${raiz}/scripts/qa/lib/chrome.mjs`).href);
const senha = process.env.K2CON_QA_SENHA;
const falhas = [];
const ok = (cond, msg) => { console.log(`${cond ? "✔" : "✖"} ${msg}`); if (!cond) falhas.push(msg); };

async function entrar(nav, email) {
  const ctx = await nav.createBrowserContext();
  const p = await ctx.newPage();
  await p.setUserAgent(UA.desktop);
  await p.setViewport({ width: 1440, height: 900 });
  await p.goto(`${base}/entrar`, { waitUntil: "load" });
  await p.type('input[type="email"]', email);
  await p.type('input[type="password"]', senha);
  await Promise.all([p.waitForNavigation({ waitUntil: "load" }), p.click('form[action="/api/entrar"] button')]);
  return p;
}

const nav = await launch({ headless: true });
try {
  const a = await entrar(nav, "adm@t.invalid");

  // ---------- chips de filtro: nomeados pelos Campo, cada um remove só o seu ----------
  await a.goto(`${base}/admin/parceiros?busca=xyz&situacao=ativo`, { waitUntil: "load" });
  const chips = await a.evaluate(() => [...document.querySelectorAll('nav[aria-label="Filtros aplicados"] a')].map((x) => ({ t: x.textContent, h: x.getAttribute("href") })));
  ok(chips.length === 2, `chips: ${JSON.stringify(chips)}`);
  const busca = chips.find((c) => c.t.startsWith("Buscar"));
  ok(busca && busca.h === "?situacao=ativo" && busca.t.includes("xyz"), `chip de busca remove só a busca (${busca?.h})`);
  const sit = chips.find((c) => c.t.startsWith("Situação"));
  ok(sit && /Ativo/.test(sit.t) && sit.h === "?busca=xyz", `chip de situação usa o rótulo da opção (${sit?.t})`);

  // ---------- vazio por motivo ----------
  const vazio = await a.evaluate(() => ({ t: document.body.textContent.includes("Nenhum registro com esses filtros."), limpar: !![...document.querySelectorAll("a")].find((x) => x.textContent === "Limpar filtros" && x.getAttribute("href") === "?") }));
  ok(vazio.t && vazio.limpar, `vazio com filtro diz o motivo e oferece Limpar filtros ${JSON.stringify(vazio)}`);

  // ---------- tabela: 1ª coluna é th scope=row; colunas secundárias só no celular em "Mais detalhes" ----------
  await a.goto(`${base}/admin/indicacoes`, { waitUntil: "load" });
  const th = await a.evaluate(() => document.querySelectorAll('tbody th[scope="row"]').length);
  ok(th > 0, `admin/indicacoes: ${th} th scope=row`);
  const deskMais = await a.evaluate(() => [...document.querySelectorAll("tbody details summary")].filter((x) => x.textContent.includes("Mais detalhes")).map((x) => x.checkVisibility()));
  ok(deskMais.length > 0 && deskMais.every((v) => !v), `desktop: "Mais detalhes" escondido (${deskMais.length})`);
  await a.setUserAgent(UA.android);
  await a.setViewport({ width: 375, height: 812, isMobile: true, hasTouch: true });
  await a.goto(`${base}/admin/indicacoes`, { waitUntil: "load" });
  const mob = await a.evaluate(() => {
    const linha = document.querySelector("tbody tr");
    const sec = [...linha.querySelectorAll("td")].find((td) => td.dataset.label === "Origem");
    const resumo = linha.querySelector("details summary");
    return { origemVisivel: sec?.checkVisibility(), resumoVisivel: resumo?.checkVisibility(), rolagem: document.documentElement.scrollWidth - innerWidth };
  });
  ok(mob.origemVisivel === false && mob.resumoVisivel === true && mob.rolagem <= 0, `375 px: coluna secundária no "Mais detalhes" ${JSON.stringify(mob)}`);
  await a.click("tbody tr details summary");
  const aberto = await a.evaluate(() => [...document.querySelector("tbody tr details").querySelectorAll("dt")].map((x) => x.textContent));
  ok(aberto.includes("Origem"), `"Mais detalhes" aberto mostra: ${aberto.join(", ")}`);

  // ---------- formulário: ordem rótulo → dica → controle; (opcional) ----------
  await a.setUserAgent(UA.desktop);
  await a.setViewport({ width: 1440, height: 900 });
  await a.goto(`${base}/admin/indicacoes/nova`, { waitUntil: "load" });
  const form = await a.evaluate(() => {
    const tel = document.querySelector('label[for="f-cliente_telefone"]');
    return { opcional: tel?.textContent.includes("(opcional)"), obrigatorioSemOpcional: !document.querySelector('label[for="f-cliente_nome"]').textContent.includes("(opcional)") };
  });
  ok(form.opcional && form.obrigatorioSemOpcional, `indicação nova: "(opcional)" só nos não obrigatórios ${JSON.stringify(form)}`);
  const anon = await (await nav.createBrowserContext()).newPage();
  await anon.goto(`${base}/seja-parceiro`, { waitUntil: "load" });
  const ordem = await anon.evaluate(() => {
    const d = document.querySelector('[id$="-descricao"]');
    if (!d) return null;
    const campo = document.getElementById(d.id.replace(/-descricao$/, ""));
    return !!(d.compareDocumentPosition(campo) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  ok(ordem === true, `seja-parceiro: dica vem antes do controle (${ordem})`);

  // ---------- selo com ícone ----------
  const icone = await a.evaluate(() => [...document.querySelectorAll('[data-slot="badge"]')].some((b) => b.querySelector("svg[aria-hidden]")));
  await a.goto(`${base}/admin/parceiros`, { waitUntil: "load" });
  const iconeLista = await a.evaluate(() => [...document.querySelectorAll('[data-slot="badge"] svg[aria-hidden="true"]')].length);
  ok(icone || iconeLista > 0, `selos com ícone na lista de parceiros: ${iconeLista}`);

  // ---------- parceiro: jornada da comissão e painel com links ----------
  const p = await entrar(nav, "p@t.invalid");
  await p.goto(`${base}/parceiro/comissoes`, { waitUntil: "load" });
  const jornada = await p.evaluate(() => {
    const ol = document.querySelector('ol[aria-label="Caminho da comissão"]');
    return { etapas: ol ? [...ol.querySelectorAll(":scope > li > a")].map((x) => x.getAttribute("href")) : [], setasOcultas: ol ? [...ol.querySelectorAll('span[aria-hidden="true"]')].filter((s) => s.textContent.trim() === "→").length : 0 };
  });
  ok(jornada.etapas.join() === "?situacao=prevista,?situacao=aguardando_documento,?situacao=a_receber,?situacao=paga" && jornada.setasOcultas === 3, `jornada: ${JSON.stringify(jornada)}`);
  await p.goto(`${base}/parceiro`, { waitUntil: "load" });
  const painel = await p.evaluate(() => [...document.querySelectorAll('a[href^="/parceiro/comissoes?situacao="]')].length);
  ok(painel === 3, `painel do parceiro: ${painel} indicadores de comissão com link filtrado`);
} finally {
  await nav.close();
}
console.log(falhas.length ? `\n${falhas.length} falha(s)` : "\ntudo ok");
process.exit(falhas.length ? 1 : 0);
