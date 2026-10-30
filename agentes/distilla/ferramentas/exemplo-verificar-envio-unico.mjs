// EXEMPLO genérico: envio único — com o POST retido pela interceptação, dois cliques no botão geram UMA requisição e
// o botão passa a dizer "Enviando…" (padrão do tópico de formulários; doc 19 §4). Config (JSON):
// { "pagina": "/contato", "formulario": "form", "botao": "form button[type=submit]", "rotulo": "Enviando…",
//   "campos": { "input[type=email]": "teste@exemplo.invalid" }, "login": { ... opcional, ver exemplo-qa-comum.mjs } }
import { BASE, CFG, DESKTOP, motor, ok, pausa, fim, entrar } from "./exemplo-qa-comum.mjs";

const nav = await motor();
try {
  const p = await (await nav.newContext({ viewport: DESKTOP })).newPage();
  await entrar(p);
  await p.goto(BASE + CFG.pagina);
  let posts = 0;
  await p.route("**/*", (r) => {
    const req = r.request();
    if (req.method() === "POST") { posts++; setTimeout(() => r.fulfill({ status: 204 }).catch(() => {}), 1500); return; } // retido 1,5 s; 204 = a página não navega
    r.continue();
  });
  for (const [seletor, valor] of Object.entries(CFG.campos ?? {})) await p.fill(seletor, valor);
  await p.click(CFG.botao, { noWaitAfter: true });
  await pausa(400); // passa os 300 ms de atraso do "Enviando…"
  const rotulo = (await p.textContent(CFG.botao)).trim();
  await p.$eval(CFG.botao, (b) => b.click());
  await pausa(500);
  ok(posts === 1, `envio único: ${posts} POST depois de dois cliques`);
  ok(rotulo === (CFG.rotulo ?? "Enviando…"), `envio único: botão mostra "${rotulo}"`);
} finally {
  await nav.close();
}
fim();
