import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3009';
const DEST_DIR = process.argv[2] || 'antes';
const OUT_DIR = join('C:/dev/Sintetica-wt/painel-polimento-visual/docs/diario/execucoes/capturas', DEST_DIR);
mkdirSync(OUT_DIR, { recursive: true });

const VIEWPORTS = [
  { width: 320, height: 568, name: '320' },
  { width: 375, height: 812, name: '375' },
  { width: 768, height: 1024, name: '768' },
  { width: 1024, height: 768, name: '1024' },
  { width: 1440, height: 900, name: '1440' },
];

const sessionData = {
  userId: 'diagnostico-user',
  email: 'operador@sintetica.ai',
  role: 'operator',
  createdAt: Date.now(),
  expiresAt: Date.now() + 12 * 60 * 60 * 1000,
};
const sessionToken = Buffer.from(JSON.stringify(sessionData)).toString('base64url');

async function run() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const results = {
    viewports: {},
    horizontalOverflows: [],
    smallTouchTargets: [],
  };

  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
    });

    // 1. Login (sem cookie de auth)
    const pageLogin = await context.newPage();
    await pageLogin.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
    const loginImg = join(OUT_DIR, `login-${vp.name}.png`);
    await pageLogin.screenshot({ path: loginImg, fullPage: true });

    const loginScroll = await pageLogin.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (loginScroll > 0) {
      results.horizontalOverflows.push({ page: 'login', viewport: vp.name, overflow: loginScroll });
    }
    await pageLogin.close();

    // 2. Autenticado: Centro de Comando e Vitrine
    await context.addCookies([
      {
        name: 'sintetica_session',
        value: sessionToken,
        domain: 'localhost',
        path: '/',
        httpOnly: true,
        sameSite: 'Lax',
      },
    ]);

    // Centro de comando
    const pageComando = await context.newPage();
    await pageComando.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    const comandoImg = join(OUT_DIR, `comando-${vp.name}.png`);
    await pageComando.screenshot({ path: comandoImg, fullPage: true });

    const comandoScroll = await pageComando.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (comandoScroll > 0) {
      results.horizontalOverflows.push({ page: 'comando', viewport: vp.name, overflow: comandoScroll });
    }

    // Touch targets in nav
    const touchTargets = await pageComando.evaluate(() => {
      const targets = [];
      const linksAndButtons = document.querySelectorAll('nav a, nav button, header button, .s-sidebar button');
      for (const el of linksAndButtons) {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          if (rect.width < 44 || rect.height < 44) {
            targets.push({
              tag: el.tagName,
              text: (el.textContent || '').trim().slice(0, 30),
              width: Math.round(rect.width),
              height: Math.round(rect.height),
            });
          }
        }
      }
      return targets;
    });

    if (touchTargets.length > 0) {
      results.smallTouchTargets.push({ viewport: vp.name, targets: touchTargets });
    }
    await pageComando.close();

    // Vitrine
    const pageKit = await context.newPage();
    await pageKit.goto(`${BASE_URL}/_kit`, { waitUntil: 'networkidle' });
    const kitImg = join(OUT_DIR, `kit-${vp.name}.png`);
    await pageKit.screenshot({ path: kitImg, fullPage: true });

    const kitScroll = await pageKit.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (kitScroll > 0) {
      results.horizontalOverflows.push({ page: '_kit', viewport: vp.name, overflow: kitScroll });
    }
    await pageKit.close();
    await context.close();
  }

  await browser.close();
  const summaryPath = join(OUT_DIR, 'diagnostico-resumo.json');
  writeFileSync(summaryPath, JSON.stringify(results, null, 2), 'utf8');
  console.log(`Diagnóstico concluído e salvo em ${summaryPath}`);
  console.log('Overflows detectados:', results.horizontalOverflows);
  console.log('Touch targets < 44px encontrados:', results.smallTouchTargets.length);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
