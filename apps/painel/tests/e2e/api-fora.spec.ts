// API fora do ar (aceite B9-2): as telas mostram erro com "Tentar de novo" e NENHUMA mostra dado de demonstração.
// Cada teste devolve a API ao ar no fim (afterEach), então a ordem entre as especificações não importa.
import { abrirChat, entrar, expect, MARCAS_DE_DEMONSTRACAO, matarApi, subirApi, test } from './apoio';

test.describe.configure({ mode: 'serial' });

const TELAS = ['/tarefas', '/projetos', '/agentes', '/execucoes', '/colab', '/continuidade', '/conexoes', '/custos'];

test.beforeEach(async ({ page }) => {
  await entrar(page);
});

test.afterEach(async () => {
  await subirApi().catch(() => undefined);
});

async function semMarcasDeDemonstracao(page: import('@playwright/test').Page) {
  const texto = (await page.locator('body').innerText()).toLowerCase();
  for (const marca of MARCAS_DE_DEMONSTRACAO) expect(texto, `a tela mostra "${marca}"`).not.toContain(marca.toLowerCase());
}

test('chat: matar a API no meio -> erro com "Tentar de novo", sem conversa de demonstração; voltando a API, recupera', async ({ page }) => {
  const mocks: string[] = [];
  page.on('response', (r) => {
    if (r.headers()['x-painel-mock'] === '1') mocks.push(r.url());
  });

  await abrirChat(page);
  await matarApi();

  // Mandar mensagem com a API fora: erro no envelope, "Tentar de novo" no aviso, nada inventado na tela.
  await page.getByTestId('chat-composer-textarea').fill('alguém aí?');
  await page.getByTestId('chat-composer-send-btn').click();
  const aviso = page.getByTestId('chat-aviso');
  await expect(aviso).toBeVisible();
  await expect(aviso.getByRole('button', { name: 'Tentar de novo' })).toBeVisible();
  await semMarcasDeDemonstracao(page);

  // Recarregar a página com a API fora: o chat inteiro vira estado de erro com "Tentar de novo".
  await page.reload();
  const erro = page.getByTestId('chat-error-state');
  await expect(erro).toBeVisible();
  await expect(erro.getByRole('button', { name: 'Tentar de novo' })).toBeVisible();
  await expect(page.getByTestId('thread-item-thread-01-planejamento')).toHaveCount(0);
  await semMarcasDeDemonstracao(page);

  // Tentar de novo ainda com a API fora continua mostrando o erro (e não vira dado de exemplo).
  await erro.getByRole('button', { name: 'Tentar de novo' }).click();
  await expect(erro).toBeVisible();
  await semMarcasDeDemonstracao(page);

  // A API volta: "Tentar de novo" recupera sem recarregar a página.
  await subirApi();
  await erro.getByRole('button', { name: 'Tentar de novo' }).click();
  await expect(page.getByTestId('chat-error-state')).toHaveCount(0);
  await expect(page.getByTestId('chat-composer-textarea')).toBeEnabled();
  expect(mocks, 'nenhuma resposta do BFF pode ser de demonstração').toEqual([]);
});

test('todas as telas: com a API fora, erro com "Tentar de novo" e nenhuma marca de demonstração', async ({ page }) => {
  const mocks: string[] = [];
  page.on('response', (r) => {
    if (r.headers()['x-painel-mock'] === '1') mocks.push(r.url());
  });
  await matarApi();

  for (const rota of ['/chat', ...TELAS]) {
    await test.step(rota, async () => {
      await page.goto(rota);
      await expect(page.getByRole('button', { name: /Tentar de novo/i }).first(), `${rota} sem "Tentar de novo"`).toBeVisible({ timeout: 45_000 });
      await semMarcasDeDemonstracao(page);
    });
  }
  expect(mocks, 'nenhuma resposta do BFF pode ser de demonstração').toEqual([]);
});
