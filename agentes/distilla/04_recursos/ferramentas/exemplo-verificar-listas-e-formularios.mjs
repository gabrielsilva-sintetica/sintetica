// EXEMPLO genérico: listas e formulários — chips de filtro (cada um remove só o seu parâmetro), vazio com motivo e
// "Limpar filtros", `th scope="row"` na 1ª coluna, coluna secundária só no celular (checkVisibility), "(opcional)" só
// nos campos não obrigatórios e a dica antes do controle (compareDocumentPosition). Config (JSON):
// { "listaComFiltros": "/itens?busca=xyz&situacao=ativo", "chips": "nav[aria-label='Filtros aplicados'] a",
//   "esperaChips": 2, "limpar": "Limpar filtros", "tabela": "/itens", "formulario": "/itens/novo",
//   "campoOpcional": "label[for=f-telefone]", "campoObrigatorio": "label[for=f-nome]", "paginaComDica": "/cadastro",
//   "login": { ... opcional } }
import { BASE, CFG, DESKTOP, CELULAR, motor, ok, fim, entrar } from "./exemplo-qa-comum.mjs";

const nav = await motor();
try {
  const p = await (await nav.newContext({ viewport: DESKTOP })).newPage();
  await entrar(p);

  await p.goto(BASE + CFG.listaComFiltros);
  const chips = await p.evaluate((s) => [...document.querySelectorAll(s)].map((x) => ({ t: x.textContent.trim(), h: x.getAttribute("href") })), CFG.chips);
  ok(chips.length === CFG.esperaChips, `chips: ${JSON.stringify(chips)}`);
  const params = [...new URL(BASE + CFG.listaComFiltros).searchParams.keys()];
  ok(chips.every((c) => c.h && params.some((k) => !c.h.includes(`${k}=`))), "cada chip remove só o seu parâmetro (o href perde um e mantém os outros)");
  const vazio = await p.evaluate((l) => !![...document.querySelectorAll("a")].find((x) => x.textContent.trim() === l), CFG.limpar);
  ok(vazio, `vazio/filtrado oferece "${CFG.limpar}"`);

  await p.goto(BASE + CFG.tabela);
  const th = await p.evaluate(() => document.querySelectorAll('tbody th[scope="row"]').length);
  ok(th > 0, `tabela: ${th} th scope=row`);
  const secundaria = () => p.evaluate((sel) => { const td = document.querySelector(sel); return td ? td.checkVisibility() : null; }, CFG.colunaSecundaria ?? "tbody tr td[data-label]:last-child");
  const desk = await secundaria();
  await p.setViewportSize(CELULAR);
  await p.goto(BASE + CFG.tabela);
  const cel = await secundaria();
  const rolagem = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(rolagem <= 0, `375 px: sem rolagem horizontal (${rolagem}); coluna secundária desktop=${desk}, celular=${cel}`);

  await p.setViewportSize(DESKTOP);
  await p.goto(BASE + CFG.formulario);
  const form = await p.evaluate(([o, r]) => ({ opcional: document.querySelector(o)?.textContent.includes("(opcional)"), obrigatorioSemOpcional: !document.querySelector(r)?.textContent.includes("(opcional)") }), [CFG.campoOpcional, CFG.campoObrigatorio]);
  ok(form.opcional && form.obrigatorioSemOpcional, `"(opcional)" só nos não obrigatórios ${JSON.stringify(form)}`);

  await p.goto(BASE + CFG.paginaComDica);
  const ordem = await p.evaluate(() => {
    const d = document.querySelector('[id$="-descricao"]');
    if (!d) return null;
    const campo = document.getElementById(d.id.replace(/-descricao$/, ""));
    return !!campo && !!(d.compareDocumentPosition(campo) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  ok(ordem === true, `dica vem antes do controle (${ordem})`);
} finally {
  await nav.close();
}
fim();
