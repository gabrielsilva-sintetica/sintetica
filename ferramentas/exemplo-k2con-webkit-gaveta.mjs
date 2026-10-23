// EXEMPLO (K2CON): gaveta de filtros no WebKit (motor do Safari), desktop e 375 px — doc 19 §4.
// Uso: K2CON_QA_SENHA=… node exemplo-k2con-webkit-gaveta.mjs <raiz-do-repo-k2con> <base>
import { pathToFileURL } from "node:url";

const [raiz, base] = process.argv.slice(2);
const { playwright } = await import(pathToFileURL(`${raiz}/scripts/qa/lib/deps.mjs`).href);
const navegador = await (await playwright()).webkit.launch();
const ctx = await navegador.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
const erros = [];
p.on("console", (m) => m.type() === "error" && erros.push(m.text()));
await p.goto(`${base}/entrar`);
await p.fill('input[type="email"]', "adm@t.invalid");
await p.fill('input[type="password"]', process.env.K2CON_QA_SENHA);
await Promise.all([p.waitForURL((u) => !u.pathname.startsWith("/entrar")), p.click('form[action="/api/entrar"] button')]);
const medir = () =>
  p.evaluate(() => {
    const d = document.querySelector("details[data-filtros]");
    const i = d.querySelector('input[name="busca"]');
    return {
      suporte: CSS.supports("selector(::details-content)"),
      aberto: d.open,
      resumo: getComputedStyle(d.querySelector("summary")).display,
      campoVisivel: typeof i.checkVisibility === "function" ? i.checkVisibility() : i.offsetParent !== null,
    };
  });
await p.goto(`${base}/admin/parceiros`);
console.log("webkit desktop:", JSON.stringify(await medir()));
await p.setViewportSize({ width: 375, height: 812 });
await p.goto(`${base}/admin/parceiros`);
console.log("webkit 375 px:", JSON.stringify(await medir()));
await p.click("details[data-filtros] > summary");
console.log("webkit 375 px aberto:", JSON.stringify(await medir()));
console.log("webkit versão:", navegador.version(), "· erros de console:", erros.length ? erros.slice(0, 3) : "nenhum");
await navegador.close();
