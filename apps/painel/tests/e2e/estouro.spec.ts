// Medidor de estouro (receita do Spider §7.5): abre cada tela em 375 e 768 e falha se algum elemento
// sair da largura da janela sem um ancestral que o recorte, ou se o documento ganhar rolagem horizontal.
// Roda só na VPS, contra `next dev` com PAINEL_MOCK=1 (login de demonstração, sem API). O critério é a medida, não screenshot.
import { expect, test, type Page } from '@playwright/test';

const TELAS = ['/', '/spider', '/vega', '/vega?aba=conexoes'];
const LARGURAS = [375, 768];

type Estouro = { alvo: string; esquerda: number; direita: number };

async function medir(page: Page): Promise<{ docLargura: number; janela: number; fora: Estouro[]; corpos: number }> {
  return page.evaluate(() => {
    const janela = document.documentElement.clientWidth;
    const recorta = (el: Element) => {
      const s = getComputedStyle(el);
      return [s.overflowX, s.overflow].some((v) => v === 'hidden' || v === 'clip' || v === 'auto' || v === 'scroll');
    };
    const nome = (el: Element) => {
      const id = el.id ? `#${el.id}` : '';
      const cls = typeof el.className === 'string' ? el.className : (el.className as SVGAnimatedString).baseVal;
      const corpo = el.getAttribute('data-corpo');
      return `${el.tagName.toLowerCase()}${id}${cls ? '.' + cls.trim().split(/\s+/).slice(0, 2).join('.') : ''}${corpo ? `[data-corpo=${corpo}]` : ''}`;
    };
    const fora: Estouro[] = [];
    for (const el of Array.from(document.body.querySelectorAll('*'))) {
      const s = getComputedStyle(el);
      if (s.display === 'none' || s.visibility === 'hidden' || s.position === 'fixed') continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.right <= janela + 0.5 && r.left >= -0.5) continue;
      let recortado = false;
      for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
        if (recorta(a)) {
          recortado = true;
          break;
        }
      }
      if (!recortado) fora.push({ alvo: nome(el), esquerda: Math.round(r.left), direita: Math.round(r.right) });
    }
    return {
      docLargura: document.documentElement.scrollWidth,
      janela,
      fora,
      corpos: document.querySelectorAll('[data-corpo]').length,
    };
  });
}

// O BFF em PAINEL_MOCK=1 não serve `fleet` (404) e o cliente não está em demonstração: sem isto a galáxia fica vazia
// e a medida de `/` daria zero falso. A frota abaixo é só do teste (formato cru de GET fleet, lido por mapearFrota).
const agente = (slug: string, extra: Record<string, unknown>) => ({ slug, name: slug, kind: 'grok_bot', status: 'online', surface: 'browser', ...extra });
const FROTA = {
  projects: [
    { slug: 'proj-a', name: 'Projeto A', kind: 'internal' },
    { slug: 'proj-b', name: 'Projeto B', kind: 'client' },
  ],
  items: [
    agente('task-giver', { name: 'Task Giver', role: 'task_giver', camada: 'diretor' }),
    agente('bot-a1', { name: 'Bot A1', role: 'task_bot', project: { slug: 'proj-a', name: 'Projeto A' } }),
    agente('bot-b1', { name: 'Bot B1', role: 'task_bot', status: 'busy', project: { slug: 'proj-b', name: 'Projeto B' } }),
    agente('cc-a', { name: 'Claude Code A', kind: 'claude_code', role: 'hosted', surface: 'cloud_vm', parent: { slug: 'bot-a1', name: 'Bot A1', role: 'task_bot' }, project: { slug: 'proj-a', name: 'Projeto A' } }),
  ],
};

test.beforeEach(async ({ page }) => {
  await page.route('**/api/fleet', (rota) => rota.fulfill({ json: FROTA }));
  // A abertura do Vega (uma vez por sessão) cobre a tela por alguns segundos.
  await page.addInitScript(() => sessionStorage.setItem('sintetica:vega:abertura:vista', '1'));
  const r = await page.context().request.post('/api/auth/login', { data: { username: 'e2e', password: 'e2e-estouro' } });
  expect(r.ok(), `login de demonstração falhou (${r.status()}); PAINEL_MOCK=1 ligado?`).toBe(true);
});

for (const largura of LARGURAS) {
  for (const tela of TELAS) {
    test(`sem estouro em ${largura}px: ${tela}`, async ({ page }) => {
      await page.setViewportSize({ width: largura, height: 800 });
      await page.goto(tela, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('body')).toBeVisible();
      await page.waitForLoadState('networkidle').catch(() => undefined);
      // Medir cedo dá zero falso: a galáxia só tem corpos depois que a frota chega.
      if (tela === '/') await expect.poll(() => page.locator('[data-corpo]').count(), { message: 'corpos da galáxia' }).toBeGreaterThan(0);
      else await page.locator('[data-corpo]').first().waitFor({ timeout: 5_000 }).catch(() => undefined);
      await page.waitForTimeout(500);

      const m = await medir(page);
      expect(m.fora, `elementos fora de ${m.janela}px sem recorte`).toEqual([]);
      expect(m.docLargura, 'scrollWidth do documento').toBeLessThanOrEqual(m.janela);
    });
  }
}
