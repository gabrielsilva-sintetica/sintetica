// Pinça em toque emulado (hasTouch) na carta comercial (/clientes/comercial), em 375 e 768 (retrato e tablet):
//  1) a pinça de L0 até L3 passa um nível por vez (sem salto), a cada passo de 4 px entre os dedos;
//  2) o cartão do corpo em foco não cobre o corpo (centro do palco, onde o foco é escolhido).
// Uso (em apps/painel): PAINEL_MOCK=1 npx next dev -p 3111 & ; node tests/e2e/toque-carta.mjs [http://localhost:3111]
// Sai com código 1 se algo falhar. Mesmo mock de CRM de medir-carta.mjs (40 negócios).
import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://localhost:3111';
const N = 40;
const etapas = ['inbound', 'contacted', 'follow_up', 'proposal', 'closed'];
const agora = new Date().toISOString();
const slugs = Array.from({ length: N }, (_, i) => `empresa-${i + 1}`);
const deals = slugs.map((slug, i) => ({
  id: `d${i}`, slug: `neg-${i}`, title: `Negócio ${i + 1}`, stage: etapas[i % 5], outcome: 'open', temperature: 'warm', priority: 3,
  ticket_cents: 500000, ticket_kind: 'one_off', position: i, stage_changed_at: agora, created_at: agora, updated_at: agora,
  client: { id: `c${i}`, slug, name: `Empresa ${i + 1}`, status: 'prospect' }, open_tasks: 0, overdue_tasks: 0,
}));
const clientes = slugs.map((slug, i) => ({ id: `c${i}`, slug, name: `Empresa ${i + 1}`, status: 'prospect', created_at: agora, updated_at: agora, activities: [] }));
const json = (route, corpo) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(corpo) });

const navegador = await chromium.launch({ headless: true, channel: process.env.PAINEL_E2E_CHANNEL || undefined });
let falhas = 0;
const confere = (ok, msg) => { console.log(`${ok ? 'OK   ' : 'FALHA'} ${msg}`); if (!ok) falhas++; };

for (const largura of [375, 768]) {
  const altura = largura === 375 ? 812 : 1024;
  const ctx = await navegador.newContext({ viewport: { width: largura, height: altura }, hasTouch: true, isMobile: true });
  const pagina = await ctx.newPage();
  await pagina.route('**/api/crm', (r) => json(r, { deals }));
  await pagina.route('**/api/clients', (r) => json(r, { items: clientes }));
  await pagina.route('**/api/clients/*', (r) => json(r, clientes.find((c) => r.request().url().endsWith(c.slug)) ?? clientes[0]));
  const login = await pagina.request.post(`${base}/api/auth/login`, { data: { username: 'toque', password: 'toque' } });
  if (!login.ok()) throw new Error(`login do mock falhou: ${login.status()}`);
  await pagina.goto(`${base}/clientes/comercial`, { waitUntil: 'domcontentloaded', timeout: 120_000 });
  await pagina.waitForSelector('[data-nivel]', { timeout: 120_000 });
  await pagina.waitForTimeout(2500);
  await pagina.locator('[data-nivel]').scrollIntoViewIfNeeded();
  const nivel = async () => Number(await pagina.getAttribute('[data-nivel]', 'data-nivel'));
  const caixa = await pagina.locator('[data-nivel]').boundingBox();
  const cx = Math.round(caixa.x + caixa.width / 2), cy = Math.round(caixa.y + caixa.height / 2);
  const cdp = await ctx.newCDPSession(pagina);
  const toque = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, id) => ({ x: p.x, y: p.y, id })) });
  // a pinça é em volta de uma nave (a mais próxima do centro que cabe na tela): o foco só existe onde há corpo no centro
  const alvo = await pagina.evaluate(({ cx, cy }) => {
    const palcoEl = document.querySelector('[data-nivel]');
    const b = palcoEl.getBoundingClientRect();
    let melhor = null;
    for (const el of palcoEl.querySelectorAll('g[data-corpo]')) {
      const r = el.getBoundingClientRect();
      const x = r.x + r.width / 2, y = r.y + r.height / 2;
      if (x < b.x + 40 || x > b.right - 40 || y < b.y + 40 || y > b.bottom - 40) continue;
      const d = Math.hypot(x - cx, y - cy);
      if (!melhor || d < melhor.d) melhor = { x, y, d, nome: el.getAttribute('data-corpo') };
    }
    return melhor;
  }, { cx, cy });
  const px = Math.round(alvo.x), py = Math.round(alvo.y);
  console.log(`  ${largura}: pinça em volta de ${alvo.nome} (${px},${py}); centro do palco (${cx},${cy})`);
  const dedos = (d) => [{ x: px - d / 2, y: py }, { x: px + d / 2, y: py }];

  // L1: o rótulo da fase ("04 Em proposta") e o nome da nave não se sobrepõem (caixas sem interseção).
  // Nome e rótulo só aparecem no foco, mas a geometria existe sempre: mede todos os pares fase × nave.
  const medeRotulosL1 = async () => {
    await pagina.waitForTimeout(600);
    const r = await pagina.evaluate(() => {
      const palco = document.querySelector('[data-nivel]');
      const cx = (g) => [...g.children].find((c) => c.tagName === 'g' && /rotulo/.test(c.getAttribute('class') ?? ''));
      const caixas = (g, r = cx(g)) => [...r?.querySelectorAll('text') ?? []].map((t) => t.getBoundingClientRect()).filter((b) => b.width > 0);
      const fases = [...palco.querySelectorAll('g[data-corpo^="portal:"]')].map((g) => ({ n: g.getAttribute('data-corpo'), c: caixas(g) })).filter((f) => f.c.length);
      const naves = [...palco.querySelectorAll('g[data-nave]')].map((g) => ({ n: g.getAttribute('data-corpo'), c: caixas(g, g.querySelector('g[class*="rotulo"]')) })).filter((v) => v.c.length);
      const cruza = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5;
      const batidas = [];
      for (const f of fases) for (const v of naves) if (f.c.some((a) => v.c.some((b) => cruza(a, b)))) batidas.push(`${f.n} × ${v.n}`);
      return { fases: fases.length, naves: naves.length, batidas };
    });
    confere(r.fases > 0 && r.naves > 0 && r.batidas.length === 0, `${largura}: L1 rótulo da fase × nome da nave sem sobreposição (${r.fases} fases, ${r.naves} naves${r.batidas.length ? '; batem: ' + r.batidas.slice(0, 5).join(', ') : ''})`);
  };
  const vistos = [await nivel()];
  const max = Math.min(caixa.width - 20, 330);
  let d = 60;
  confere(vistos[0] === 0, `${largura}: começa em L0 (nível ${vistos[0]})`);
  // várias pinças (o palco é pequeno): cada uma abre os dedos de 60 px até `max`, solta, e recomeça
  // `teto`: primeiro para em L1 (mede os rótulos), depois segue até L3
  let teto = 1, medidoL1 = false;
  for (let g = 0; g < 16 && (await nivel()) < 3; g++) {
    if (!medidoL1 && (await nivel()) >= 1) { await medeRotulosL1(); medidoL1 = true; teto = 3; }
    d = 60;
    await toque('touchStart', dedos(d));
    for (; d < max && (await nivel()) < teto; d += 4) {
      await toque('touchMove', dedos(d));
      await pagina.waitForTimeout(25);
      const n = await nivel();
      if (n !== vistos[vistos.length - 1]) vistos.push(n);
    }
    await toque('touchEnd', []);
    await pagina.waitForTimeout(150);
    if (process.env.DEPURAR) console.log(`    gesto ${g}: dedos ${d}, nível ${await nivel()}`);
    const n = await nivel();
    if (n !== vistos[vistos.length - 1]) vistos.push(n);
  }
  if (!medidoL1) confere(false, `${largura}: não parou em L1 para medir os rótulos`);
  const unAUm = vistos.every((n, i) => i === 0 || Math.abs(n - vistos[i - 1]) === 1);
  confere(unAUm && vistos.at(-1) === 3, `${largura}: pinça L0→L3 um a um, sequência ${vistos.join('→')}`);

  // leva o corpo ao centro do palco com um arrasto de um dedo (o foco é o corpo no centro)
  {
    const pos = await pagina.evaluate((nome) => { const r = document.querySelector(`[data-nivel] g[data-corpo="${nome}"]`).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, alvo.nome);
    const dx = cx - pos.x, dy = cy - pos.y;
    const de = { x: Math.round(cx - dx / 2 + 0), y: Math.round(cy - dy / 2) };
    await toque('touchStart', [de]);
    for (let i = 1; i <= 10; i++) { await toque('touchMove', [{ x: de.x + (dx * i) / 10, y: de.y + (dy * i) / 10 }]); await pagina.waitForTimeout(20); }
    await toque('touchEnd', []);
  }
  // cartão x corpo em foco: o foco é o corpo no centro do palco
  await pagina.waitForTimeout(1200);
  const medida = await pagina.evaluate(() => {
    const palcoEl = document.querySelector('[data-nivel]');
    const c = palcoEl.querySelector('aside[class*="cartao"]');
    const palco = palcoEl.getBoundingClientRect();
    const foc = palcoEl.querySelector('[data-corpo][class*="focado"]') ?? palcoEl.querySelector('[class*="focado"]');
    const r = (e) => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
    return { cartao: c ? r(c) : null, foco: foc ? r(foc) : null, palco: { x: palco.x, y: palco.y, w: palco.width, h: palco.height } };
  });
  console.log(`  ${largura}: ${JSON.stringify(medida)}`);
  if (process.env.DEPURAR) console.log(await pagina.evaluate(() => [...document.querySelectorAll('aside')].map((a) => a.className + ' ' + a.getAttribute('aria-label')).join(' | ') + ' || focados: ' + [...document.querySelectorAll('[class*=focado]')].length + ' || nivel ' + document.querySelector('[data-nivel]').dataset.nivel));
  if (!medida.cartao) confere(false, `${largura}: cartão não apareceu no foco`);
  else if (!medida.foco) confere(false, `${largura}: corpo em foco não encontrado`);
  else {
    const a = medida.cartao, b = medida.foco;
    const ix = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
    const iy = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
    const frac = b.w * b.h ? (ix * iy) / (b.w * b.h) : 0;
    const centroLivre = !(cx >= a.x && cx <= a.x + a.w && cy >= a.y && cy <= a.y + a.h);
    confere(centroLivre && frac < 0.25, `${largura}: cartão não cobre o corpo em foco (sobreposição ${(frac * 100).toFixed(0)}%, centro do palco ${centroLivre ? 'livre' : 'coberto'})`);
  }
  await ctx.close();
}
await navegador.close();
process.exit(falhas ? 1 : 0);
