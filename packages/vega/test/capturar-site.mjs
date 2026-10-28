import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CAPTURAS = path.resolve(__dirname, '..', '..', '..', 'docs', 'diario', 'execucoes', 'capturas');
const SITE_DIR = 'C:\\dev\\sintetica_site';
const PORT = 3119;

async function waitUrl(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {
      // wait
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Timeout aguardando ${url}`);
}

async function main() {
  console.log('Iniciando sintetica_site na porta', PORT);
  const server = spawn('npm', ['run', 'start', '--', '-p', String(PORT)], {
    cwd: SITE_DIR,
    shell: true,
    stdio: 'ignore',
  });

  try {
    await waitUrl(`http://localhost:${PORT}`);
    console.log('Site ativo, abrindo navegador...');

    let browser;
    try {
      browser = await chromium.launch();
    } catch {
      browser = await chromium.launch({ channel: 'chrome' });
    }

    for (const width of [1440, 375]) {
      const context = await browser.newContext({
        viewport: { width, height: width === 375 ? 812 : 900 },
        colorScheme: 'dark',
      });
      const page = await context.newPage();
      await page.goto(`http://localhost:${PORT}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(1500); // aguarda animações de entrada assentarem

      // Captura da página completa do site
      await page.screenshot({
        path: path.join(CAPTURAS, `site-pagina-${width}.png`),
        fullPage: true,
      });

      // Hero
      const hero = page.locator('section').first();
      if (await hero.count()) {
        await hero.screenshot({ path: path.join(CAPTURAS, `site-hero-${width}.png`) });
      }

      // Órbita do agente
      const orbit = page.locator('.agent-orbit, [class*="agent"]').first();
      if (await orbit.count()) {
        await orbit.screenshot({ path: path.join(CAPTURAS, `site-orbita-${width}.png`) });
      }

      // Escopo / sistemas
      const scope = page.locator('.scope-explorer, [class*="scope"], [class*="system"]').first();
      if (await scope.count()) {
        await scope.screenshot({ path: path.join(CAPTURAS, `site-escopo-${width}.png`) });
      }

      console.log(`Capturas do site em ${width}px concluídas.`);
      await context.close();
    }

    await browser.close();
    console.log('Todas as capturas do site foram salvas.');
  } finally {
    if (process.platform === 'win32') {
      spawn('taskkill', ['/pid', String(server.pid), '/f', '/t'], { shell: true });
    } else {
      server.kill('SIGTERM');
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
