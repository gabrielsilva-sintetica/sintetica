// EXEMPLO genérico: `:user-invalid` (aviso escondido antes e durante a digitação, visível ao sair do campo, some ao
// corrigir; borda comparada com a cor de erro depois da transição) e movimento reduzido com emulação de mídia
// (`transition-property` perde `transform` e mantém `color`). Config (JSON):
// { "paginaFormulario": "/cadastro", "campoEmail": "#email", "textoAviso": "Confira este campo", "classeErro": "text-destructive",
//   "emailInvalido": "nome@", "emailValido": "nome@empresa.com.br", "paginaMovimento": "/", "login": { ... opcional } }
import { BASE, CFG, DESKTOP, motor, ok, pausa, fim } from "./exemplo-qa-comum.mjs";

const nav = await motor();
try {
  const anon = await (await nav.newContext({ viewport: DESKTOP })).newPage();
  await anon.goto(BASE + CFG.paginaFormulario);
  const estado = () => anon.evaluate(([sel, texto]) => {
    const i = document.querySelector(sel);
    const aviso = [...(i.closest("div, fieldset, p") ?? document).querySelectorAll("p, small, span")].find((p) => p.textContent.includes(texto));
    return { borda: getComputedStyle(i).borderTopColor, aviso: aviso ? aviso.checkVisibility() : null };
  }, [CFG.campoEmail, CFG.textoAviso]);
  const antes = await estado();
  await anon.click(CFG.campoEmail);
  await anon.keyboard.type(CFG.emailInvalido);
  const digitando = await estado();
  await anon.keyboard.press("Tab");
  await pausa(500); // a borda tem transição de cor: medir depois dela
  const depois = await estado();
  const corErro = await anon.evaluate((c) => { const t = document.createElement("i"); t.className = c; document.body.append(t); const v = getComputedStyle(t).color; t.remove(); return v; }, CFG.classeErro);
  ok(depois.borda === corErro, `borda ao sair = cor de erro (${depois.borda} × ${corErro})`);
  ok(antes.aviso !== true && digitando.aviso !== true && depois.aviso === true && depois.borda !== antes.borda,
    `:user-invalid — antes ${JSON.stringify(antes)}, digitando ${JSON.stringify(digitando)}, ao sair ${JSON.stringify(depois)}`);
  await anon.click(CFG.campoEmail, { clickCount: 3 });
  await anon.keyboard.type(CFG.emailValido);
  await anon.keyboard.press("Tab");
  const corrigido = await estado();
  ok(corrigido.aviso !== true, `corrigido: aviso some (${JSON.stringify(corrigido)})`);

  const rm = await (await nav.newContext({ reducedMotion: "reduce" })).newPage();
  await rm.goto(BASE + (CFG.paginaMovimento ?? "/"));
  const prop = await rm.evaluate(() => getComputedStyle(document.querySelector("a, button")).transitionProperty);
  ok(!/transform|all/.test(prop) && /color/.test(prop), `movimento reduzido: transition-property = ${prop}`);
} finally {
  await nav.close();
}
fim();
