import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const PORT = 3020;
const BASE_URL = `http://localhost:${PORT}`;
const OUT_DIR = 'C:/dev/Sintetica-wt/frota-antigravity/docs/diario/execucoes/capturas/d1c';
mkdirSync(OUT_DIR, { recursive: true });

const sessionData = {
  userId: 'operador-d1c',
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
    await waitUrl(`${BASE_URL}/agentes`);
    const browser = await chromium.launch({ channel: 'msedge', headless: true });

    // 1. Desktop 1440x900
    console.log('--- Desktop 1440x900 ---');
    const ctxDesktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await ctxDesktop.addCookies([
      { name: 'sintetica_session', value: sessionToken, domain: 'localhost', path: '/', httpOnly: true, sameSite: 'Lax' },
    ]);
    const pageD = await ctxDesktop.newPage();
    await pageD.goto(`${BASE_URL}/agentes?demo=1`, { waitUntil: 'networkidle' });
    await pageD.waitForTimeout(1000);

    // Clica na aba Galáxia
    const btnGalaxiaD = pageD.locator('button:has-text("Galáxia")');
    await btnGalaxiaD.click();
    await pageD.waitForTimeout(1000);

    // 01: Galáxia Geral Desktop (com novo céu em camadas)
    await pageD.screenshot({ path: join(OUT_DIR, '01-galaxia-geral-1440.png') });
    console.log('-> 01-galaxia-geral-1440.png capturado');

    // 02: Planeta focado Desktop (câmera viaja, gaveta lateral com logos e ícones)
    const planetaD = pageD.locator('[aria-label^="Planeta "]').first();
    const countD = await planetaD.count();
    console.log('Planetas encontrados:', countD);
    if (countD > 0) {
      await planetaD.click({ force: true });
      await pageD.waitForTimeout(1000);
      await pageD.screenshot({ path: join(OUT_DIR, '02-galaxia-planeta-foco-1440.png') });
      console.log('-> 02-galaxia-planeta-foco-1440.png capturado');

      // Limpar foco
      const btnLimpar = pageD.locator('button:has-text("Ver todos os planetas")');
      if (await btnLimpar.count()) await btnLimpar.click();
      await pageD.waitForTimeout(400);
    }

    // 03: Cartão Flutuante Desktop (hover com ícone vetorial da peça ao lado do nome)
    const luaD = pageD.locator('[aria-label*="Abrir conversa do Vega"]').first();
    if (await luaD.count()) {
      await luaD.hover({ force: true });
      await pageD.waitForTimeout(800);
      await pageD.screenshot({ path: join(OUT_DIR, '03-galaxia-cartao-flutuante-1440.png') });
      console.log('-> 03-galaxia-cartao-flutuante-1440.png capturado');
    }

    // 04: Mapa de sistemas Desktop (se botão existir)
    const btnMapaD = pageD.locator('button:has-text("Mapa Estelar")');
    if (await btnMapaD.count()) {
      await btnMapaD.click();
      await pageD.waitForTimeout(800);
      await pageD.screenshot({ path: join(OUT_DIR, '04-galaxia-mapa-sistemas-1440.png') });
      console.log('-> 04-galaxia-mapa-sistemas-1440.png capturado');
      const btnVoltarD = pageD.locator('button:has-text("Voltar ao Sistema")');
      if (await btnVoltarD.count()) await btnVoltarD.click();
      await pageD.waitForTimeout(400);
    }

    await pageD.close();
    await ctxDesktop.close();

    // 2. Mobile 375x812
    console.log('--- Mobile 375x812 ---');
    const ctxMobile = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
    await ctxMobile.addCookies([
      { name: 'sintetica_session', value: sessionToken, domain: 'localhost', path: '/', httpOnly: true, sameSite: 'Lax' },
    ]);
    const pageM = await ctxMobile.newPage();
    await pageM.goto(`${BASE_URL}/agentes?demo=1`, { waitUntil: 'networkidle' });
    await pageM.waitForTimeout(1000);

    // Clica na aba Galáxia no mobile
    const btnGalaxiaM = pageM.locator('button:has-text("Galáxia")');
    await btnGalaxiaM.click();
    await pageM.waitForTimeout(1000);

    // 01: Galáxia Geral Mobile
    await pageM.screenshot({ path: join(OUT_DIR, '01-galaxia-geral-375.png') });
    console.log('-> 01-galaxia-geral-375.png capturado');

    // 02: Planeta focado Mobile com gaveta de baixo (bottom sheet)
    const planetaM = pageM.locator('[aria-label^="Planeta "]').first();
    const countM = await planetaM.count();
    console.log('Planetas encontrados no mobile:', countM);
    if (countM > 0) {
      await planetaM.click({ force: true });
      await pageM.waitForTimeout(1000);
      await pageM.screenshot({ path: join(OUT_DIR, '02-galaxia-planeta-foco-375.png') });
      console.log('-> 02-galaxia-planeta-foco-375.png capturado');

      // Limpar foco no mobile
      const btnLimparM = pageM.locator('button:has-text("Ver todos os planetas")');
      if (await btnLimparM.count()) await btnLimparM.click();
      await pageM.waitForTimeout(400);
    }

    // 04: Mapa de sistemas Mobile
    const btnMapaM = pageM.locator('button:has-text("Mapa Estelar")');
    if (await btnMapaM.count()) {
      await btnMapaM.click();
      await pageM.waitForTimeout(800);
      await pageM.screenshot({ path: join(OUT_DIR, '04-galaxia-mapa-sistemas-375.png') });
      console.log('-> 04-galaxia-mapa-sistemas-375.png capturado');
    }

    // Rolagem horizontal deve ser rigorosamente zero
    const scrollX = await pageM.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    console.log('Scroll horizontal no mobile (deve ser 0):', scrollX);

    await pageM.close();
    await ctxMobile.close();
    await browser.close();
    console.log('Todas as capturas da Rodada 2 finalizadas com sucesso!');
  } finally {
    server.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
