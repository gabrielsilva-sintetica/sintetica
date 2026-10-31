// e2e de Clientes (MD C2h, itens 2 e 4 da VPS): filtro de cidade e ferramenta no endereço (`useFiltrosDaCarteira`) e Ficha da
// empresa em blocos no celular. Roda contra `next dev` com PAINEL_MOCK=1; `/api/clients` é respondido por `page.route`.
import { expect, test, type Page } from '@playwright/test';

const cliente = (slug: string, name: string, city: string, tools: string[], extra: Record<string, unknown> = {}) => ({
  id: `id-${slug}`,
  slug,
  name,
  status: 'active',
  segment: 'Hotelaria',
  city,
  tools,
  tags: [],
  tasks: { total: 0, done: 0, running: 0, review: 0, blocked: 0 },
  open_tasks: 0,
  ...extra,
});

const FONTES = Array.from({ length: 6 }, (_, i) => ({ label: `Fonte ${i + 1}`, url: `https://exemplo${i + 1}.com.br/pagina` }));
const FAENOL = cliente('faenol', 'FAENOL', 'Belo Horizonte', ['Omnibees', 'Hotelogix'], {
  legal_name: 'FAENOL Hotéis Ltda',
  cnpj: '64.269.898/0001-80 ou 12.924.456/0001-27',
  metadata: { cnpj_duvida: 'O Doc 00 e o cadastro público divergem no CNPJ' },
  competitors: [{ name: 'Rede Alfa', url: 'https://alfa.com.br' }],
  sources: FONTES,
});
const CARTEIRA = [
  cliente('piemonte', 'Piemonte', 'Nova Lima', ['Omnibees']),
  cliente('colabor', 'Grupo Colabor', 'Nova Lima', ['Hotelogix']),
  FAENOL,
];

async function abrir(page: Page, caminho: string) {
  await page.route(/\/api\/clients(\?.*)?$/, (r) => r.fulfill({ json: { items: CARTEIRA } }));
  await page.route(/\/api\/clients\/faenol(\?.*)?$/, (r) => r.fulfill({ json: FAENOL }));
  await page.goto(caminho, { waitUntil: 'domcontentloaded' });
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('sintetica:vega:abertura:vista', '1'));
  const r = await page.context().request.post('/api/auth/login', { data: { username: 'e2e', password: 'e2e-clientes' } });
  expect(r.ok(), `login de demonstração falhou (${r.status()}); PAINEL_MOCK=1 ligado?`).toBe(true);
});

const nomes = (page: Page) => page.locator('h3 a[href^="/clientes/"]');

test('o filtro lido do endereço filtra a lista e marca os seletores; trocar o filtro muda o endereço', async ({ page }) => {
  await abrir(page, '/clientes?city=Nova%20Lima&tool=Omnibees');
  await expect(nomes(page)).toHaveText(['Piemonte']);
  const cidade = page.getByRole('combobox', { name: 'Filtrar por cidade' });
  const ferramenta = page.getByRole('combobox', { name: 'Filtrar por ferramenta que o cliente usa' });
  await expect(cidade).toContainText('Nova Lima');
  await expect(ferramenta).toContainText('Omnibees');

  // Trocar a ferramenta: o endereço troca `tool` e mantém `city`.
  await ferramenta.click();
  await page.getByRole('option', { name: /Hotelogix/ }).click();
  await expect(page).toHaveURL(/[?&]tool=Hotelogix/);
  expect(new URL(page.url()).searchParams.get('city')).toBe('Nova Lima');
  await expect(nomes(page)).toHaveText(['Grupo Colabor']);
  await expect(ferramenta).toContainText('Hotelogix');

  // Limpar a cidade: o parâmetro some do endereço e a lista cresce.
  await cidade.click();
  await page.getByRole('option', { name: /Todas as cidades/ }).click();
  await expect.poll(() => new URL(page.url()).searchParams.get('city')).toBeNull();
  expect(new URL(page.url()).searchParams.get('tool')).toBe('Hotelogix');
  await expect(nomes(page)).toHaveText(['FAENOL', 'Grupo Colabor']);
});

test('Ficha em 375px: blocos abrem e fecham e a dúvida de CNPJ fica à vista', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await abrir(page, '/clientes/faenol');
  const duvida = page.getByRole('note').filter({ hasText: 'divergem no CNPJ' });
  await expect(duvida).toBeVisible();

  const bloco = (titulo: string) => page.locator('details', { has: page.locator('summary', { hasText: titulo }) });
  const ferramentas = bloco('Ferramentas que usa');
  const fontes = bloco('Fontes que o Vega relê');
  await expect(ferramentas).toHaveAttribute('open', '');
  await expect(fontes).not.toHaveAttribute('open', '');
  await expect(fontes.locator('a').first()).toBeHidden();

  await fontes.locator('summary').click();
  await expect(fontes).toHaveAttribute('open', '');
  await expect(fontes.locator('a')).toHaveCount(6);
  await expect(fontes.locator('a').first()).toBeVisible();

  await ferramentas.locator('summary').click();
  await expect(ferramentas).not.toHaveAttribute('open', '');
  await expect(duvida).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});
