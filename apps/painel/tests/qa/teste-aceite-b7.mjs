import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3009';

const VIEWPORTS = [
  { width: 320, height: 568, name: '320x568' },
  { width: 375, height: 812, name: '375x812' },
  { width: 667, height: 375, name: '667x375_landscape' },
  { width: 768, height: 1024, name: '768x1024' },
  { width: 1024, height: 768, name: '1024x768' },
  { width: 1440, height: 900, name: '1440x900' },
];

const sessionData = {
  userId: 'qa-tester',
  email: 'operador@sintetica.ai',
  role: 'operator',
  createdAt: Date.now(),
  expiresAt: Date.now() + 12 * 60 * 60 * 1000,
};
const sessionToken = Buffer.from(JSON.stringify(sessionData)).toString('base64url');

async function runAceiteTests() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const report = {
    viewportsTested: [],
    horizontalOverflows: [],
    smallTouchTargets: [],
    keyboardNav: {
      paletteOpen: false,
      paletteEsc: false,
      paletteTrap: false,
      drawerOpen: false,
      drawerEsc: false,
      drawerInert: false,
    },
    reducedMotion: {
      passed: false,
      details: '',
    },
    axeSummary: {
      login: { critical: 0, serious: 0, moderate: 0 },
      comando: { critical: 0, serious: 0, moderate: 0 },
      vitrine: { critical: 0, serious: 0, moderate: 0 },
    },
    clsLogin: 0,
    clsComando: 0,
  };

  console.log('=== INICIANDO BATERIA DE ACEITE B7 ===\n');

  // 1. Testes de Responsividade em 6 Viewports (incluindo paisagem 667x375)
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
    });
    await context.addCookies([
      { name: 'sintetica_session', value: sessionToken, domain: 'localhost', path: '/' },
    ]);

    const page = await context.newPage();
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });

    // Checa scroll horizontal
    const scrollDiff = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    report.viewportsTested.push(vp.name);
    if (scrollDiff > 0) {
      report.horizontalOverflows.push({ viewport: vp.name, overflow: scrollDiff });
    }

    // Checa alvos de toque na navegação
    const smallTargets = await page.evaluate(() => {
      const small = [];
      const navElements = document.querySelectorAll(
        'nav[aria-label="Menu principal"] a, nav[aria-label="Menu principal"] button, header button, .s-mobile-bottom-nav a, .s-mobile-bottom-nav button, .s-mobile-menu-trigger'
      );
      for (const el of navElements) {
        if (!el.checkVisibility()) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          if (rect.width < 44 || rect.height < 44) {
            small.push({
              text: (el.textContent || '').trim().slice(0, 25),
              w: Math.round(rect.width),
              h: Math.round(rect.height),
            });
          }
        }
      }
      return small;
    });

    if (smallTargets.length > 0) {
      report.smallTouchTargets.push({ viewport: vp.name, targets: smallTargets });
    }

    await page.close();
    await context.close();
  }

  // 2. Testes de Teclado, Foco Preso e Esc na Paleta e Gaveta
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addCookies([
      { name: 'sintetica_session', value: sessionToken, domain: 'localhost', path: '/' },
    ]);
    const page = await context.newPage();
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });

    // Testa atalho ⌘K / Ctrl+K
    await page.keyboard.press('Control+k');
    await page.waitForTimeout(300);
    const dialogVisible = await page.locator('div[role="dialog"][aria-label*="Paleta de Comandos"]').isVisible();
    report.keyboardNav.paletteOpen = dialogVisible;

    // Testa Esc
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    const dialogClosed = !(await page.locator('div[role="dialog"]').isVisible());
    report.keyboardNav.paletteEsc = dialogClosed;

    // Testa foco devolvido ao botão
    const activeTagName = await page.evaluate(() => document.activeElement?.tagName);
    report.keyboardNav.paletteTrap = activeTagName === 'BUTTON';

    // Testa celular para gaveta (375px)
    await page.setViewportSize({ width: 375, height: 812 });
    await page.reload({ waitUntil: 'networkidle' });
    const maisBtn = page.locator('.s-mobile-bottom-nav button:has-text("Mais")');
    if (await maisBtn.isVisible()) {
      await maisBtn.click();
      await page.waitForTimeout(300);
      const drawerVisible = await page.locator('div[role="dialog"]:has-text("Navegação e Opções")').isVisible();
      report.keyboardNav.drawerOpen = drawerVisible;

      const mainInert = await page.locator('#conteudo-principal').getAttribute('inert');
      report.keyboardNav.drawerInert = mainInert !== null;

      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
      const drawerClosed = !(await page.locator('div[role="dialog"]:has-text("Navegação e Opções")').isVisible());
      report.keyboardNav.drawerEsc = drawerClosed;
    }

    await page.close();
    await context.close();
  }

  // 3. Teste prefers-reduced-motion
  {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });

    // Verifica que o vídeo do login não está reproduzindo (pausado)
    const videoPaused = await page.evaluate(() => {
      const v = document.querySelector('video');
      return v ? v.paused : true;
    });

    // Verifica estilos computados de animação
    const animationRules = await page.evaluate(() => {
      const el = document.querySelector('.s-card');
      const cs = el ? window.getComputedStyle(el) : null;
      return {
        transform: cs ? cs.transform : 'none',
      };
    });

    report.reducedMotion.passed = videoPaused && (animationRules.transform === 'none' || animationRules.transform === '');
    report.reducedMotion.details = `Vídeo pausado: ${videoPaused}, Transform: ${animationRules.transform}`;

    await page.close();
    await context.close();
  }

  // 4. Auditoria Axe (Login, Centro de Comando e Vitrine)
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });

    // Login
    const pLogin = await context.newPage();
    await pLogin.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
    const rLogin = await new AxeBuilder({ page: pLogin }).analyze();
    for (const v of rLogin.violations) {
      if (v.impact === 'critical') report.axeSummary.login.critical++;
      else if (v.impact === 'serious') report.axeSummary.login.serious++;
      else report.axeSummary.login.moderate++;
    }
    await pLogin.close();

    // Autenticado
    await context.addCookies([
      { name: 'sintetica_session', value: sessionToken, domain: 'localhost', path: '/' },
    ]);

    // Comando
    const pComando = await context.newPage();
    await pComando.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    const rComando = await new AxeBuilder({ page: pComando }).analyze();
    for (const v of rComando.violations) {
      if (v.impact === 'critical') report.axeSummary.comando.critical++;
      else if (v.impact === 'serious') report.axeSummary.comando.serious++;
      else report.axeSummary.comando.moderate++;
    }
    await pComando.close();

    // Vitrine
    const pKit = await context.newPage();
    await pKit.goto(`${BASE_URL}/_kit`, { waitUntil: 'networkidle' });
    const rKit = await new AxeBuilder({ page: pKit }).analyze();
    for (const v of rKit.violations) {
      if (v.impact === 'critical') report.axeSummary.vitrine.critical++;
      else if (v.impact === 'serious') report.axeSummary.vitrine.serious++;
      else report.axeSummary.vitrine.moderate++;
    }
    await pKit.close();

    await context.close();
  }

  // 5. Medição de CLS do Login
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.addInitScript(() => {
      window.__cls = 0;
      new PerformanceObserver((entryList) => {
        for (const entry of entryList.getEntries()) {
          if (!entry.hadRecentInput) window.__cls += entry.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    report.clsLogin = await page.evaluate(() => window.__cls);
    await page.close();
    await context.close();
  }

  await browser.close();

  const outPath = join('C:/dev/Sintetica-wt/painel-polimento-visual/docs/diario/execucoes/qa-report.json');
  writeFileSync(outPath, JSON.stringify(report, null, 2), 'utf8');

  console.log('\n=== RESULTADO FINAL DO RELATÓRIO QA ===');
  console.log('Viewports sem rolagem lateral:', report.horizontalOverflows.length === 0 ? '✔ PASSOU' : '✖ FALHOU', report.horizontalOverflows);
  console.log('Alvos de toque < 44px:', report.smallTouchTargets.length === 0 ? '✔ PASSOU' : '✖ FALHOU', report.smallTouchTargets);
  console.log('Navegação por teclado (Paleta + Gaveta):', report.keyboardNav);
  console.log('Prefers-reduced-motion:', report.reducedMotion);
  console.log('Axe Critical/Serious (Login):', report.axeSummary.login);
  console.log('Axe Critical/Serious (Comando):', report.axeSummary.comando);
  console.log('Axe Critical/Serious (Vitrine):', report.axeSummary.vitrine);
  console.log('CLS do Login:', report.clsLogin, '(meta < 0.05)');
}

runAceiteTests().catch((e) => {
  console.error(e);
  process.exit(1);
});
