// Mede quadros por segundo da carta comercial (/clientes/comercial) com 40 naves, em L0 e L2, 5 s cada.
// Uso (em apps/painel): PAINEL_MOCK=1 npx next dev -p 3111 & ; node tests/e2e/medir-carta.mjs [http://localhost:3111]
// O mock do BFF não serve o CRM: as rotas /api/crm e /api/clients são respondidas aqui com 40 negócios gerados.
import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://localhost:3111';
const N = 40;
const etapas = ['inbound', 'contacted', 'follow_up', 'proposal', 'closed'];
const agora = new Date().toISOString();
const slugs = Array.from({ length: N }, (_, i) => `empresa-${i + 1}`);
const deals = slugs.map((slug, i) => ({
  id: `d${i}`, slug: `neg-${i}`, title: `Negócio ${i + 1}`, stage: etapas[i % 5], outcome: 'open', temperature: 'warm', priority: 3,
  ticket_cents: 500000, ticket_kind: 'one_off', position: i, stage_changed_at: agora, created_at: agora, updated_at: agora,
  client: { id: `c${i}`, slug, name: `Empresa ${i + 1}`, status: 'prospect' },
  open_tasks: 0, overdue_tasks: 0,
}));
const clientes = slugs.map((slug, i) => ({ id: `c${i}`, slug, name: `Empresa ${i + 1}`, status: 'prospect', created_at: agora, updated_at: agora, activities: [] }));
const json = (route, corpo) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(corpo) });

const navegador = await chromium.launch({ headless: true, channel: process.env.PAINEL_E2E_CHANNEL || undefined });
const pagina = await (await navegador.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await pagina.route('**/api/crm', (r) => json(r, { deals }));
await pagina.route('**/api/clients', (r) => json(r, { items: clientes }));
await pagina.route('**/api/clients/*', (r) => json(r, clientes.find((c) => r.request().url().endsWith(c.slug)) ?? clientes[0]));
// login de demonstração (PAINEL_MOCK=1 aceita qualquer usuário e senha)
const login = await pagina.request.post(`${base}/api/auth/login`, { data: { username: 'medicao', password: 'medicao' } });
if (!login.ok()) throw new Error(`login do mock falhou: ${login.status()} ${await login.text()}`);
await pagina.goto(`${base}/clientes/comercial`, { waitUntil: 'domcontentloaded', timeout: 120_000 });
await pagina.waitForSelector('[data-nivel]', { timeout: 120_000 });
await pagina.waitForTimeout(3000);

const medir = (ms) => pagina.evaluate((dur) => new Promise((ok) => {
  let q = 0; const t0 = performance.now();
  const f = (t) => { q++; if (t - t0 < dur) requestAnimationFrame(f); else ok({ qps: +(q * 1000 / (t - t0)).toFixed(1), videos: document.querySelectorAll('video').length, tocando: [...document.querySelectorAll('video')].filter((v) => !v.paused).length }); };
  requestAnimationFrame(f);
}), ms);

const nivel = () => pagina.getAttribute('[data-nivel]', 'data-nivel');
await pagina.locator('[data-nivel]').scrollIntoViewIfNeeded();
const caixa = await pagina.locator('[data-nivel]').boundingBox();
const meio = { x: caixa.x + caixa.width / 2, y: caixa.y + caixa.height / 2 };
await pagina.mouse.move(meio.x, meio.y);

const nodes = await pagina.evaluate(() => document.querySelectorAll('svg *').length);
const l0 = await medir(5000);
console.log(`L0 (nível ${await nivel()}), ${nodes} nós SVG:`, l0);

for (let i = 0; i < 40 && (await nivel()) !== '2'; i++) { await pagina.mouse.wheel(0, -100); await pagina.waitForTimeout(60); }
await pagina.waitForTimeout(2000);
const l2 = await medir(5000);
console.log(`L2 (nível ${await nivel()}):`, l2);
await navegador.close();
