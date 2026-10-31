import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const PORT = 3022;
const BASE_URL = `http://localhost:${PORT}`;
const OUT_DIR = 'C:/dev/Sintetica-wt/frota-antigravity/docs/diario/execucoes/capturas/d1e';
mkdirSync(OUT_DIR, { recursive: true });

const sessionData = {
  userId: 'operador-d1e',
  email: 'operador@sintetica.ai',
  role: 'operator',
  createdAt: Date.now(),
  expiresAt: Date.now() + 12 * 60 * 60 * 1000,
};
const sessionToken = Buffer.from(JSON.stringify(sessionData)).toString('base64url');

async function waitUrl(url, timeoutMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status === 200 || res.status === 307 || res.status === 308) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timeout aguardando ${url}`);
}

async function main() {
  console.log('Iniciando Next.js em porta', PORT, '...');
  const server = spawn('npx.cmd', ['next', 'start', '-p', String(PORT)], {
    cwd: 'C:/dev/Sintetica-wt/frota-antigravity/apps/painel',
    env: { ...process.env, NEXT_PUBLIC_PAINEL_DEMO: '1', PORT: String(PORT) },
    stdio: 'ignore',
    shell: true,
  });

  try {
    await waitUrl(`${BASE_URL}/vms`);
    console.log('Servidor pronto. Abrindo navegador...');
    const browser = await chromium.launch({ channel: 'msedge', headless: true });

    // 1. Desktop 1440x900
    console.log('--- Desktop 1440x900 ---');
    const ctxDesktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await ctxDesktop.addCookies([
      { name: 'sintetica_session', value: sessionToken, domain: 'localhost', path: '/', httpOnly: true, sameSite: 'Lax' },
    ]);

    // VMs Desktop
    const pageVms = await ctxDesktop.newPage();
    await pageVms.goto(`${BASE_URL}/vms?demo=1`, { waitUntil: 'networkidle' });
    await pageVms.waitForTimeout(1000);
    await pageVms.screenshot({ path: `${OUT_DIR}/01-vms-desktop-1440x900.png` });
    console.log('Capturado: 01-vms-desktop-1440x900.png');

    // VMs Colab Tab
    const tabColab = pageVms.locator('button:has-text("Sessões Colab & CUs")');
    if (await tabColab.count()) {
      await tabColab.click();
      await pageVms.waitForTimeout(800);
      await pageVms.screenshot({ path: `${OUT_DIR}/02-vms-colab-tab-1440x900.png` });
      console.log('Capturado: 02-vms-colab-tab-1440x900.png');
    }

    // Workers Desktop
    const pageWorkers = await ctxDesktop.newPage();
    await pageWorkers.goto(`${BASE_URL}/workers?demo=1`, { waitUntil: 'networkidle' });
    await pageWorkers.waitForTimeout(1000);
    await pageWorkers.screenshot({ path: `${OUT_DIR}/03-workers-desktop-1440x900.png` });
    console.log('Capturado: 03-workers-desktop-1440x900.png');

    // 2. Tablet 768x1024
    console.log('--- Tablet 768x1024 ---');
    const ctxTablet = await browser.newContext({ viewport: { width: 768, height: 1024 } });
    await ctxTablet.addCookies([
      { name: 'sintetica_session', value: sessionToken, domain: 'localhost', path: '/', httpOnly: true, sameSite: 'Lax' },
    ]);
    const pageVmsT = await ctxTablet.newPage();
    await pageVmsT.goto(`${BASE_URL}/vms?demo=1`, { waitUntil: 'networkidle' });
    await pageVmsT.waitForTimeout(1000);
    await pageVmsT.screenshot({ path: `${OUT_DIR}/04-vms-tablet-768x1024.png` });
    console.log('Capturado: 04-vms-tablet-768x1024.png');

    const pageWorkersT = await ctxTablet.newPage();
    await pageWorkersT.goto(`${BASE_URL}/workers?demo=1`, { waitUntil: 'networkidle' });
    await pageWorkersT.waitForTimeout(1000);
    await pageWorkersT.screenshot({ path: `${OUT_DIR}/05-workers-tablet-768x1024.png` });
    console.log('Capturado: 05-workers-tablet-768x1024.png');

    // 3. Mobile 375x812
    console.log('--- Mobile 375x812 ---');
    const ctxMobile = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true });
    await ctxMobile.addCookies([
      { name: 'sintetica_session', value: sessionToken, domain: 'localhost', path: '/', httpOnly: true, sameSite: 'Lax' },
    ]);
    const pageVmsM = await ctxMobile.newPage();
    await pageVmsM.goto(`${BASE_URL}/vms?demo=1`, { waitUntil: 'networkidle' });
    await pageVmsM.waitForTimeout(1000);
    await pageVmsM.screenshot({ path: `${OUT_DIR}/06-vms-mobile-375x812.png` });
    console.log('Capturado: 06-vms-mobile-375x812.png');

    const pageWorkersM = await ctxMobile.newPage();
    await pageWorkersM.goto(`${BASE_URL}/workers?demo=1`, { waitUntil: 'networkidle' });
    await pageWorkersM.waitForTimeout(1000);
    await pageWorkersM.screenshot({ path: `${OUT_DIR}/07-workers-mobile-375x812.png` });
    console.log('Capturado: 07-workers-mobile-375x812.png');

    await browser.close();
    console.log('Capturas concluídas com sucesso em', OUT_DIR);
  } finally {
    server.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
