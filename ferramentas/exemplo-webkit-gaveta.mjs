// EXEMPLO genérico: a mesma gaveta de filtros (<details>) no WebKit, o motor do Safari, a 1440 e a 375 px — suporte a
// `::details-content`, resumo oculto no desktop, campo escondido no celular (doc 19 §4). Config: a de
// exemplo-verificar-gaveta-de-filtros.mjs (usa "lista", "gaveta", "campo" e "login" opcional).
// Precisa do WebKit do Playwright: `npx playwright install webkit`.
import { BASE, CFG, DESKTOP, CELULAR, motor, fim, entrar } from "./exemplo-qa-comum.mjs";

const navegador = await motor("webkit");
const p = await (await navegador.newContext({ viewport: DESKTOP })).newPage();
const erros = [];
p.on("console", (m) => m.type() === "error" && erros.push(m.text()));
await entrar(p);
const medir = () => p.evaluate(([g, c]) => {
  const d = document.querySelector(g), i = d.querySelector(c);
  return { suporte: CSS.supports("selector(::details-content)"), aberto: d.open, resumo: getComputedStyle(d.querySelector("summary")).display,
    campoVisivel: typeof i.checkVisibility === "function" ? i.checkVisibility() : i.offsetParent !== null };
}, [CFG.gaveta, CFG.campo]);
await p.goto(BASE + CFG.lista);
console.log("webkit desktop:", JSON.stringify(await medir()));
await p.setViewportSize(CELULAR);
await p.goto(BASE + CFG.lista);
console.log("webkit 375 px:", JSON.stringify(await medir()));
await p.click(`${CFG.gaveta} > summary`);
console.log("webkit 375 px aberto:", JSON.stringify(await medir()));
console.log("webkit versão:", navegador.version(), "· erros de console:", erros.length ? erros.slice(0, 3) : "nenhum");
await navegador.close();
fim();
