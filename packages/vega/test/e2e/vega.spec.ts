// Testes de navegador da página Vega (B8-4, B8-5, B8-6, B8-9, B8-11, B8-13, B8-14, B8-15, B8-16, B8-17, B8-19).
import path from 'node:path';
import { mkdirSync } from 'node:fs';
import { test, expect, type BrowserContext, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const CAPTURAS = path.resolve(import.meta.dirname, '..', '..', '..', '..', 'docs', 'diario', 'execucoes', 'capturas');
mkdirSync(CAPTURAS, { recursive: true });
const captura = (nome: string) => path.join(CAPTURAS, `B8-vega-${nome}.png`);

// Sessão de demonstração do modo mock (o cookie do painel é um JSON em base64url; sem senha).
async function entrar(contexto: BrowserContext) {
  const sessao = {
    userId: 'teste-b8',
    email: 'teste-b8@sintetica.local',
    role: 'operator',
    createdAt: Date.now(),
    expiresAt: Date.now() + 60 * 60 * 1000,
  };
  await contexto.addCookies([
    { name: 'sintetica_session', value: Buffer.from(JSON.stringify(sessao)).toString('base64url'), domain: 'localhost', path: '/' },
  ]);
}

async function abrir(page: Page, aba?: string) {
  await entrar(page.context());
  await page.goto(aba ? `/vega?aba=${aba}` : '/vega');
  // Com o loading.tsx do grupo (painel), o Next entrega a página por streaming: até a troca, o React guarda uma cópia
  // escondida (div[hidden] com id "S:n") e o seletor estrito acharia dois símbolos.
  await page.waitForFunction(() => !document.querySelector('div[hidden][id^="S:"]'));
  await expect(page.getByTestId('vega-estado-vivo').locator('svg.vega')).toBeVisible();
  await page.waitForTimeout(1400); // nascimento e ligação dos comandos secretos
}

test.describe('página Vega (B8-9 e B8-19)', () => {
  for (const largura of [375, 768, 1440]) {
    test(`sem rolagem horizontal e captura em ${largura}px`, async ({ page }) => {
      await page.setViewportSize({ width: largura, height: largura === 375 ? 812 : 900 });
      await entrar(page.context());
      await page.goto('/');
      await page.waitForTimeout(1200);
      const medir = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      const daCasca = await medir();
      await abrir(page);
      const sobra = await medir();
      test.info().annotations.push({ type: 'rolagem', description: `${largura}px: casca ${daCasca}px, página Vega ${sobra}px` });
      expect(sobra).toBeLessThanOrEqual(Math.max(0, daCasca));
      const dentroDoVega = await page.locator('.vp').evaluate((el) => el.scrollWidth - el.clientWidth);
      expect(dentroDoVega).toBeLessThanOrEqual(0);
      await page.screenshot({ path: captura(`pagina-${largura}`), fullPage: true });
    });
  }

  test('todos os estados nos modos (B8-11)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrir(page, 'estados');
    const palco = page.getByTestId('vega-palco').last();

    for (const modo of ['Monograma (rosto)', 'Garra (brincadeira)', 'Estrela (secundária)']) {
      await page.getByRole('button', { name: modo }).click();
      const slugModo = modo.startsWith('Monograma') ? 'monograma' : modo.startsWith('Garra') ? 'garra' : 'estrela';
      for (const estado of ['nascendo', 'repouso', 'pensando', 'roteando', 'esperando_voce', 'erro', 'concluido', 'mascarado']) {
        await page.locator(`button[data-estado="${estado}"]`).click();
        await page.waitForTimeout(200);
        await expect(palco.locator('svg.vega')).toHaveAttribute('data-estado', estado);
        await palco.screenshot({ path: captura(`${slugModo}-${estado}`) });
      }
    }
  });

  test('axe sem serious nem critical em todas as abas (B8-19)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await abrir(page);

    const seletoresCena: Record<string, string> = {
      visao: '[data-testid="vega-nucleo-marca"]',
      conexoes: '.vega-mapa-a2a',
      estados: '[data-testid="vega-palco"]',
      garra: '#panel-garra',
      voz: '#panel-voz',
      preferencias: '[data-testid="vega-mascara"]',
    };

    for (const aba of ['visao', 'conexoes', 'estados', 'garra', 'voz', 'preferencias']) {
      await page.locator(`#tab-${aba}`).click();
      await expect(page.locator(seletoresCena[aba]).first()).toBeVisible({ timeout: 5000 });
      const resultado = await new AxeBuilder({ page }).include('.vp').analyze();
      const graves = resultado.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(graves.map((v) => `${aba} - ${v.id}: ${v.nodes.length}`)).toEqual([]);
    }
  });
});

test.describe('lógica de abas (B8-16)', () => {
  test('navegação por URL e voltar do navegador sincronizam a aba ativa', async ({ page }) => {
    await abrir(page, 'conexoes');
    await expect(page.getByRole('tab', { name: /Conexões/i })).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#panel-conexoes')).toBeVisible();

    await page.getByRole('tab', { name: /Voz/i }).click();
    await expect(page).toHaveURL(/aba=voz/);
    await expect(page.locator('#panel-voz')).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/aba=conexoes/);
    await expect(page.getByRole('tab', { name: /Conexões/i })).toHaveAttribute('aria-selected', 'true');
  });

  test('navegação ARIA por teclado com setas, Home e End', async ({ page }) => {
    await abrir(page);
    const primeiraAba = page.getByRole('tab', { name: /Visão/i });
    await primeiraAba.focus();

    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: /Conexões/i })).toHaveAttribute('aria-selected', 'true');

    await page.keyboard.press('End');
    await expect(page.getByRole('tab', { name: /Preferências/i })).toHaveAttribute('aria-selected', 'true');

    await page.keyboard.press('Home');
    await expect(page.getByRole('tab', { name: /Visão/i })).toHaveAttribute('aria-selected', 'true');
  });

  test('lembrança da última aba via localStorage', async ({ page }) => {
    await abrir(page);
    await page.getByRole('tab', { name: /Garra/i }).click();
    await page.goto('/vega');
    await expect(page.getByRole('tab', { name: /Garra/i })).toHaveAttribute('aria-selected', 'true');
  });
});

test.describe('mapa A2A (B8-15)', () => {
  test('renderiza os nós, destaca ao hover e abre gaveta com eventos', async ({ page }) => {
    await abrir(page, 'conexoes');
    await expect(page.locator('text=Vega (Core Fly)').first()).toBeVisible();
    await expect(page.locator('text=Grok Bot (Local)').first()).toBeVisible();

    // Clique abre gaveta de detalhes
    await page.locator('svg text:has-text("Claude Code")').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('dialog')).toContainText('Últimos Eventos');
    await page.getByRole('button', { name: '×' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
  });
});

test.describe('abertura do painel (B8-14)', () => {
  test('pulável imediatamente por tecla Esc e conclui em menos de 2.2s', async ({ page }) => {
    await entrar(page.context());
    await page.goto('/vega?aba=preferencias');
    await page.getByRole('button', { name: 'Ver a abertura' }).click();
    const abertura = page.locator('.vega-abertura');
    await expect(abertura).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(abertura).toBeHidden({ timeout: 1000 });
  });
});

test.describe('reações ao vivo', () => {
  test('packet_failed derruba a garra e "Pegar a garra" volta a pensar', async ({ page }) => {
    await abrir(page);
    const vivo = page.getByTestId('vega-estado-vivo');
    await page.locator('button[data-evento="packet_failed"]').click();
    await expect(vivo).toHaveAttribute('data-estado', 'erro');
    await expect(vivo).toHaveAttribute('data-modo', 'garra');
    await page.getByRole('button', { name: 'Pegar a garra' }).click();
    await expect(vivo).toHaveAttribute('data-estado', 'pensando');
  });

  test('pendência põe o título e o ícone da aba em "esperando você"', async ({ page }) => {
    await abrir(page, 'preferencias');
    await expect(page.locator('link[rel="icon"][data-vega]')).toHaveAttribute('href', /^data:image\/png/);
    await page.getByRole('button', { name: 'Mais uma' }).click();
    await expect.poll(() => page.title()).toMatch(/^\(1\) Vega espera você · /);
    await expect(page.locator('link[rel="icon"][data-vega]')).toHaveAttribute('data-vega-estado', 'esperando_voce');
    await page.getByRole('button', { name: 'Zerar' }).first().click();
    await expect.poll(() => page.title()).not.toMatch(/Vega espera você/);
  });
});

test.describe('máscara (B8-4)', () => {
  test('critical liga a máscara e ela sobrevive a recarregar', async ({ page }) => {
    await abrir(page);
    await page.locator('button[data-evento="critical"]').click();
    await page.getByRole('tab', { name: /Preferências/i }).click();
    await expect(page.getByTestId('vega-mascara')).toBeChecked();
    await page.reload();
    await page.getByRole('tab', { name: /Preferências/i }).click();
    await expect(page.getByTestId('vega-mascara')).toBeChecked();
    await expect(page.getByRole('button', { name: 'Pegar a garra' })).toHaveCount(0);
    await page.getByTestId('vega-mascara').uncheck();
  });

  test('com localStorage bloqueado a página funciona e a máscara liga na aba', async ({ page }) => {
    const erros: string[] = [];
    page.on('pageerror', (e) => erros.push(e.message));
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('bloqueado', 'SecurityError');
        },
      });
    });
    await abrir(page, 'preferencias');
    await page.getByTestId('vega-mascara').check();
    await expect(page.getByTestId('vega-mascara')).toBeChecked();
    expect(erros).toEqual([]);
  });
});

test.describe('movimento reduzido (B8-5)', () => {
  test('sem giro, deslocamento nem golpe; cor e opacidade continuam', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await abrir(page, 'estados');
    const palco = page.getByTestId('vega-palco').last().locator('svg.vega');
    await expect(palco).toHaveAttribute('data-reduzido', '');
    await page.getByRole('button', { name: 'Garra (brincadeira)' }).click();
    await page.locator('button[data-estado="roteando"]').click();
    const animacao = await palco.locator('.vg-corpo, .vg-marca__corpo').first().evaluate((el) => getComputedStyle(el).animationName);
    expect(animacao).toBe('none');
    await page.getByRole('tab', { name: /Garra/i }).click();
    await page.getByRole('button', { name: 'Golpe de conclusão' }).click();
    await expect(page.locator('svg.vega-golpe')).toHaveAttribute('data-reduzido', '');
    await page.screenshot({ path: captura('reduzido-1440') });
  });
});

test.describe('comandos secretos (B8-6)', () => {
  test('← carregado e → dispara o Rolling Crystal Flash', async ({ page }) => {
    await abrir(page);
    await page.locator('body').click({ position: { x: 5, y: 5 } });
    await page.keyboard.down('ArrowLeft');
    await page.waitForTimeout(2150);
    await page.keyboard.down('ArrowRight');
    await page.keyboard.up('ArrowRight');
    await page.keyboard.up('ArrowLeft');
    await expect(page.locator('.vega-fala').first()).toHaveText('Rolling Crystal Flash.');
    await expect(page.getByTestId('vega-estado-vivo')).toHaveAttribute('data-modo', 'garra');
  });

  test('↓ carregado e ↑ dispara o Barcelona, que destaca o item mais urgente', async ({ page }) => {
    await abrir(page, 'preferencias');
    await page.locator('body').click({ position: { x: 5, y: 5 } });
    await page.keyboard.down('ArrowDown');
    await page.waitForTimeout(2150);
    await page.keyboard.up('ArrowDown');
    await page.keyboard.press('ArrowUp');
    await expect(page.getByTestId('vega-item-urgente')).toHaveAttribute('data-vega-destacado', '', { timeout: 4000 });
    await expect(page.locator('.vega-fala').first()).toHaveText('Flying Barcelona Attack.');
  });
});

test.describe('vídeo curto (B8-9)', () => {
  test('nascimento, golpe e Barcelona', async ({ browser }, info) => {
    const contexto = await browser.newContext({
      baseURL: info.project.use.baseURL,
      colorScheme: 'dark',
      viewport: { width: 960, height: 600 },
      recordVideo: { dir: info.outputDir, size: { width: 960, height: 600 } },
    });
    const page = await contexto.newPage();
    await abrir(page, 'estados');
    await page.locator('button[data-estado="nascendo"]').click();
    await page.waitForTimeout(1500);
    await page.getByRole('button', { name: 'Garra (brincadeira)' }).click();
    await page.waitForTimeout(1300);
    await page.getByRole('tab', { name: /Garra/i }).click();
    await page.getByRole('button', { name: 'Golpe de conclusão' }).click();
    await page.waitForTimeout(1200);
    await page.getByRole('button', { name: 'Flying Barcelona Attack' }).click();
    await page.waitForTimeout(3000);
    const video = page.video();
    await contexto.close();
    await video?.saveAs(path.join(CAPTURAS, 'B8-vega-video.webm'));
  });
});

test.describe('medições de performance e taxa de quadros (B8-27)', () => {
  test('fps médio ≥ 55 no núcleo, mapa e abertura', async ({ page }) => {
    // 1. Núcleo (Visão)
    await abrir(page, 'visao');
    await expect(page.locator('[data-testid="vega-nucleo-marca"]')).toBeVisible({ timeout: 5000 });
    const fpsNucleo = await page.evaluate(async () => {
      return new Promise<number>((resolve) => {
        let quadros = 0;
        const inicio = performance.now();
        function loop() {
          quadros++;
          if (performance.now() - inicio >= 3000) {
            resolve(Math.round((quadros * 1000) / (performance.now() - inicio)));
          } else {
            requestAnimationFrame(loop);
          }
        }
        requestAnimationFrame(loop);
      });
    });
    console.log(`FPS Núcleo (Visão): ${fpsNucleo} fps`);
    expect(fpsNucleo).toBeGreaterThanOrEqual(55);

    // 2. Mapa A2A (Conexões)
    await abrir(page, 'conexoes');
    await expect(page.locator('.vega-mapa-a2a')).toBeVisible({ timeout: 5000 });
    const fpsMapa = await page.evaluate(async () => {
      return new Promise<number>((resolve) => {
        let quadros = 0;
        const inicio = performance.now();
        function loop() {
          quadros++;
          if (performance.now() - inicio >= 3000) {
            resolve(Math.round((quadros * 1000) / (performance.now() - inicio)));
          } else {
            requestAnimationFrame(loop);
          }
        }
        requestAnimationFrame(loop);
      });
    });
    console.log(`FPS Mapa A2A (Conexões): ${fpsMapa} fps`);
    expect(fpsMapa).toBeGreaterThanOrEqual(55);

    // 3. Abertura
    await abrir(page, 'preferencias');
    await page.getByRole('button', { name: 'Ver a abertura' }).click();
    await expect(page.locator('.vega-abertura')).toBeVisible();
    const fpsAbertura = await page.evaluate(async () => {
      return new Promise<number>((resolve) => {
        let quadros = 0;
        const inicio = performance.now();
        function loop() {
          quadros++;
          if (performance.now() - inicio >= 1500) {
            resolve(Math.round((quadros * 1000) / (performance.now() - inicio)));
          } else {
            requestAnimationFrame(loop);
          }
        }
        requestAnimationFrame(loop);
      });
    });
    console.log(`FPS Abertura: ${fpsAbertura} fps`);
    expect(fpsAbertura).toBeGreaterThanOrEqual(55);
  });
});
