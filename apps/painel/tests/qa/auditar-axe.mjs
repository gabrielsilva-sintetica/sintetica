import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3009';

const sessionData = {
  userId: 'diagnostico-user',
  email: 'operador@sintetica.ai',
  role: 'operator',
  createdAt: Date.now(),
  expiresAt: Date.now() + 12 * 60 * 60 * 1000,
};
const sessionToken = Buffer.from(JSON.stringify(sessionData)).toString('base64url');

async function testAxe() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext();

  console.log('--- AUDITORIA AXE ---');

  // Login
  const p1 = await context.newPage();
  await p1.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
  const r1 = await new AxeBuilder({ page: p1 }).analyze();
  console.log('Login violations:', r1.violations.map(v => ({ id: v.id, impact: v.impact, desc: v.description, nodes: v.nodes.length })));
  await p1.close();

  // Autenticado
  await context.addCookies([{ name: 'sintetica_session', value: sessionToken, domain: 'localhost', path: '/' }]);
  const p2 = await context.newPage();
  await p2.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
  const r2 = await new AxeBuilder({ page: p2 }).analyze();
  console.log('Comando violations:', r2.violations.map(v => ({ id: v.id, impact: v.impact, desc: v.description, nodes: v.nodes.length })));
  await p2.close();

  const p3 = await context.newPage();
  await p3.goto(`${BASE_URL}/_kit`, { waitUntil: 'networkidle' });
  const r3 = await new AxeBuilder({ page: p3 }).analyze();
  console.log('Vitrine violations:', r3.violations.map(v => ({ id: v.id, impact: v.impact, desc: v.description, nodes: v.nodes.length })));
  await p3.close();

  await browser.close();
}

testAxe().catch(console.error);
