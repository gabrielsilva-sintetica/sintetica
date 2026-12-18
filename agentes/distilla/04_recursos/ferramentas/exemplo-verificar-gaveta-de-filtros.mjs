// EXEMPLO genérico: gaveta de filtros feita com <details>, em lista com filtros na URL. No desktop o resumo some e o
// campo fica visível e focável; com filtro aplicado a gaveta abre e "Limpar filtros" leva para a URL sem query; a 375 px
// o resumo aparece, o campo fica escondido até abrir e não há rolagem lateral. Config (JSON):
// { "lista": "/pedidos", "listaComFiltro": "/pedidos?busca=xyz", "gaveta": "details[data-filtros]",
//   "campo": "input[name=busca]", "limpar": "Limpar filtros", "login": { ... opcional } }
import { BASE, CFG, DESKTOP, CELULAR, motor, ok, fim, entrar } from "./exemplo-qa-comum.mjs";

const nav = await motor();
try {
  const p = await (await nav.newContext({ viewport: DESKTOP })).newPage();
  await entrar(p);
  const G = CFG.gaveta, C = CFG.campo;
  await p.goto(BASE + CFG.lista);
  const desk = await p.evaluate(([g, c]) => {
    const d = document.querySelector(g), i = d.querySelector(c);
    i.focus();
    return { aberto: d.open, resumo: getComputedStyle(d.querySelector("summary")).display, campoVisivel: i.checkVisibility(), foco: document.activeElement === i };
  }, [G, C]);
  ok(desk.resumo === "none" && desk.campoVisivel && desk.foco, `desktop: resumo oculto, campo visível e focável ${JSON.stringify(desk)}`);

  await p.goto(BASE + CFG.listaComFiltro);
  const filtrado = await p.evaluate(([g, rotulo]) => {
    const a = [...document.querySelectorAll("a")].find((x) => x.textContent.trim().startsWith(rotulo));
    return { aberto: document.querySelector(g).open, texto: a?.textContent.trim(), href: a?.getAttribute("href") };
  }, [G, CFG.limpar]);
  ok(filtrado.aberto && !!filtrado.texto, `com filtro: gaveta aberta e "${filtrado.texto}" presente`);
  if (filtrado.href !== undefined) { await p.click(`a[href="${filtrado.href}"]`); await p.waitForLoadState("load"); ok(new URL(p.url()).search === "", `"${CFG.limpar}" volta para ${p.url()}`); }

  await p.setViewportSize(CELULAR);
  await p.goto(BASE + CFG.lista);
  const antes = await p.evaluate(([g, c]) => { const d = document.querySelector(g); return { aberto: d.open, resumo: getComputedStyle(d.querySelector("summary")).display, campo: d.querySelector(c).checkVisibility() }; }, [G, C]);
  await p.click(`${G} > summary`);
  const depois = await p.evaluate(([g, c]) => document.querySelector(`${g} ${c}`).checkVisibility(), [G, C]);
  ok(!antes.aberto && antes.resumo !== "none" && !antes.campo && depois, `375 px: fechada=${!antes.aberto}, resumo ${antes.resumo}, campo ${antes.campo} → ${depois} ao abrir`);
  const rolagem = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(rolagem <= 0, `375 px: sem rolagem horizontal (${rolagem})`);
} finally {
  await nav.close();
}
fim();
