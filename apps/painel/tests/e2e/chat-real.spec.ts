// Chat ligado à pilha REAL: painel-api (Rust) + Postgres + agente falso que fala o contrato de eventos.
// Aceite B9-1 (texto em pedaços, camada, ferramentas, cartão; aprovar/recusar mudam o estado na API) e B9-5 (queda e retomada).
import { abrirChat, enviarNoChat, entrar, expect, semearPacket, sql, test, ultimaConversa, urls } from './apoio';

test.describe.configure({ mode: 'serial' });

test.beforeEach(async ({ page }) => {
  await entrar(page);
});

test('login real pelo formulário: a API cria a sessão e o BFF guarda os dois cookies HttpOnly', async ({ page, context }) => {
  await context.clearCookies();
  await page.goto('/login');
  await page.getByLabel('Identificador ou E-mail').fill(process.env.PAINEL_E2E_USUARIO!);
  await page.getByLabel('Senha de Acesso').fill(process.env.PAINEL_E2E_SENHA!);
  await page.getByRole('button', { name: 'Acessar centro de comando' }).click();
  await expect(page).not.toHaveURL(/\/login/);
  const cookies = await context.cookies();
  const nomes = cookies.map((c) => c.name);
  expect(nomes).toContain('sintetica_session');
  expect(nomes).toContain('painel_session');
  expect(cookies.filter((c) => ['sintetica_session', 'painel_session'].includes(c.name)).every((c) => c.httpOnly)).toBe(true);
  // A sessão da API existe no banco.
  expect(Number(sql('select count(*) from painel.panel_sessions'))).toBeGreaterThan(0);
});

test('texto chega em pedaços (antes do done); camada, ferramentas e custo vêm do servidor', async ({ page }) => {
  await abrirChat(page);
  const t0 = Date.now();
  await enviarNoChat(page, 'Quero um resumo dos projetos');

  // O primeiro pedaço aparece com a resposta ainda em andamento (botão de parar visível, texto final ausente).
  await expect(page.getByText('Primeiro pedaço.')).toBeVisible();
  const tPrimeiro = Date.now() - t0;
  await expect(page.getByTestId('chat-composer-stop-btn')).toBeVisible();
  await expect(page.getByText('Fim da resposta a:')).toHaveCount(0);

  // ... e o resto vem depois, até o done (botão de enviar volta).
  await expect(page.getByText('Fim da resposta a: Quero um resumo dos projetos')).toBeVisible();
  const tFim = Date.now() - t0;
  await expect(page.getByTestId('chat-composer-send-btn')).toBeVisible();
  expect(tFim - tPrimeiro, `primeiro texto em ${tPrimeiro} ms, fim em ${tFim} ms`).toBeGreaterThan(800);

  // Camada e modelo do evento `layer`.
  const camada = page.getByTestId('agent-layer-indicator');
  await expect(camada).toContainText('claude-opus-5-5');
  await expect(camada).toContainText('esforço medium');
  // Ferramenta do evento tool_call/tool_result (leitura delegada ao scout).
  const ferramenta = page.getByTestId('tool-item-listar_projetos');
  await expect(ferramenta).toBeVisible();
  await expect(ferramenta).toContainText('Lê os projetos ativos no banco do painel');
  await ferramenta.getByText('listar_projetos').click(); // expande: o resultado do tool_result fica no detalhe
  await expect(ferramenta).toContainText('Projetos lidos');
  // Chip de uso: custo e teto do evento `usage`.
  await expect(page.getByTestId('usage-chip-btn')).toContainText('$0.01');
  await expect(page.getByTestId('usage-chip-btn')).toContainText('$1.20');

  // O que a API gravou: mensagem do usuário e a resposta do manager inteira.
  const id = ultimaConversa();
  await expect
    .poll(() => sql(`select string_agg(role, ',' order by created_at) from painel.chat_messages where thread_id = '${id}'`))
    .toBe('user,assistant');
  expect(sql(`select content->0->>'text' from painel.chat_messages where thread_id = '${id}' and role = 'assistant'`)).toContain(
    'Primeiro pedaço. Segundo pedaço. Terceiro pedaço. Quarto pedaço.',
  );
  // A conversa ganhou o título da primeira mensagem na lista.
  await expect(page.getByTestId(`thread-item-${id}`)).toContainText('Quero um resumo dos projetos');
});

test('o histórico gravado volta ao recarregar a página, sem duplicar', async ({ page }) => {
  await abrirChat(page);
  const id = ultimaConversa();
  await expect(page.getByTestId(`thread-item-${id}`)).toBeVisible();
  await expect(page.getByTestId('chat-message-body')).toHaveCount(2);
  await expect(page.getByTestId('chat-message-body').first()).toContainText('Quero um resumo dos projetos');
  await expect(page.getByTestId('chat-message-body').last()).toContainText('Fim da resposta a:');
});

test('cartão de confirmação vem do servidor; aprovar cria o comando na API e o resultado volta no turno', async ({ page }) => {
  const { codigo } = await semearPacket();
  await abrirChat(page);
  await page.getByTestId('chat-new-thread-btn').click();
  await enviarNoChat(page, `despachar:${codigo}`);

  const cartao = page.locator('[data-testid^="confirmation-card-"]');
  await expect(cartao).toBeVisible();
  await expect(cartao).toContainText(`Despachar o packet ${codigo}`);
  await expect(cartao).toHaveAttribute('data-status', 'pending');
  await expect(cartao).toContainText('Expira em');
  await expect(page.getByTestId('routing-graph-container')).toBeVisible();

  const thread = ultimaConversa();
  expect(sql(`select status from painel.pending_actions where thread_id = '${thread}'`)).toBe('pending');
  expect(sql(`select count(*) from painel.commands where thread_id = '${thread}'`)).toBe('0');
  expect(sql(`select status from painel.packets where code = '${codigo}'`)).toBe('draft');
  await expect(page.getByTestId(`thread-item-${thread}`)).toContainText('Aguardando');

  await page.getByTestId('confirmation-approve-btn').click();

  await expect(cartao).toHaveAttribute('data-status', 'approved');
  await expect(page.getByTestId('confirmation-resolved-note')).toContainText('Comando start_task criado para grok-bot-1.');
  // A continuação do agente (depois do action_result) chega no mesmo clique.
  await expect(page.getByText('Decisão approved (painel: executed)')).toBeVisible();

  // Estado na API: ação executada, comando criado, packet despachado.
  expect(sql(`select status from painel.pending_actions where thread_id = '${thread}'`)).toBe('executed');
  expect(sql(`select kind || ':' || coalesce(created_by,'') from painel.commands where thread_id = '${thread}'`)).toBe('start_task:panel_agent');
  expect(sql(`select status from painel.packets where code = '${codigo}'`)).toBe('dispatched');
  await expect(page.getByTestId(`thread-item-${thread}`)).not.toContainText('Aguardando');
  // Recarregar não traz o cartão de volta (a ação já foi decidida) e o histórico não duplica a continuação.
  await page.reload();
  await expect(page.locator('[data-testid^="confirmation-card-"]')).toHaveCount(0);
  await expect(page.getByText('Decisão approved (painel: executed)')).toHaveCount(1);
});

test('recusar não cria comando e o packet continua rascunho', async ({ page }) => {
  const { codigo } = await semearPacket();
  await abrirChat(page);
  await page.getByTestId('chat-new-thread-btn').click();
  await enviarNoChat(page, `despachar:${codigo}`);
  const cartao = page.locator('[data-testid^="confirmation-card-"]');
  await expect(cartao).toBeVisible();
  const thread = ultimaConversa();

  await page.getByTestId('confirmation-reject-btn').click();

  await expect(cartao).toHaveAttribute('data-status', 'rejected');
  await expect(page.getByText('Decisão rejected (painel: rejected)')).toBeVisible();
  expect(sql(`select status from painel.pending_actions where thread_id = '${thread}'`)).toBe('rejected');
  expect(sql(`select count(*) from painel.commands where thread_id = '${thread}'`)).toBe('0');
  expect(sql(`select status from painel.packets where code = '${codigo}'`)).toBe('draft');
});

test('queda do stream no meio: mostra o que a API gravou, sem mensagem duplicada, e o chat continua usável', async ({ page }) => {
  await abrirChat(page);
  await page.getByTestId('chat-new-thread-btn').click();
  await enviarNoChat(page, 'queda no meio do turno');

  const aviso = page.getByTestId('chat-aviso');
  await expect(aviso).toContainText('Mostrando o que o servidor gravou');
  const corpos = page.getByTestId('chat-message-body');
  await expect(corpos).toHaveCount(2);
  await expect(corpos.nth(1)).toHaveText(/Iniciando análise preliminar… Conectando ao gateway do Fly…/);

  const thread = ultimaConversa();
  expect(sql(`select count(*) from painel.chat_messages where thread_id = '${thread}'`)).toBe('2');
  // Nenhuma mensagem local sobrou: todas as que estão na tela vieram do servidor.
  expect(await page.locator('[data-testid^="chat-message-local-"]').count()).toBe(0);

  // Recarregar mostra o mesmo (2 mensagens), e dá para conversar de novo na mesma conversa.
  await page.reload();
  await expect(page.getByTestId('chat-message-body')).toHaveCount(2);
  await enviarNoChat(page, 'e agora, tudo certo?');
  await expect(page.getByText('Fim da resposta a: e agora, tudo certo?')).toBeVisible();
  await expect(page.getByTestId('chat-message-body')).toHaveCount(4);
});

test('parar a resposta libera o chat na hora; o que o servidor terminou de gravar aparece depois', async ({ page }) => {
  await abrirChat(page);
  await page.getByTestId('chat-new-thread-btn').click();
  await enviarNoChat(page, 'lento por favor');
  await expect(page.getByText('parte-lenta-1 ')).toBeVisible();
  await page.getByTestId('chat-composer-stop-btn').click();
  await expect(page.getByTestId('chat-composer-send-btn')).toBeVisible({ timeout: 3000 });
  // O servidor segue até o fim (20 partes) e grava; a tela busca o gravado sem duplicar.
  await expect(page.getByText('parte-lenta-20')).toBeVisible({ timeout: 40_000 });
  await expect(page.getByTestId('chat-message-body')).toHaveCount(2);
});

test('erro do agente (teto de custo) aparece como erro na mensagem, sem tentar recuperar', async ({ page }) => {
  await abrirChat(page);
  await page.getByTestId('chat-new-thread-btn').click();
  await enviarNoChat(page, 'erro de teste');
  await expect(page.getByTestId('chat-aviso')).toContainText('O teto de custo da conversa foi atingido.');
  await expect(page.getByTestId('chat-composer-send-btn')).toBeVisible();
});

test('conversas: criar, listar e alternar mantém cada histórico no lugar', async ({ page }) => {
  await abrirChat(page);
  await page.getByTestId('chat-new-thread-btn').click();
  await enviarNoChat(page, 'alfa');
  await expect(page.getByText('Fim da resposta a: alfa')).toBeVisible();
  const a = ultimaConversa();

  await page.getByTestId('chat-new-thread-btn').click();
  await expect(page.getByTestId('chat-message-body')).toHaveCount(0);
  await enviarNoChat(page, 'beta');
  await expect(page.getByText('Fim da resposta a: beta')).toBeVisible();
  const b = ultimaConversa();
  expect(a).not.toBe(b);

  await page.getByTestId(`thread-item-${a}`).click();
  await expect(page.getByText('Fim da resposta a: alfa')).toBeVisible();
  await expect(page.getByText('Fim da resposta a: beta')).toHaveCount(0);
  await page.getByTestId(`thread-item-${b}`).click();
  await expect(page.getByText('Fim da resposta a: beta')).toBeVisible();
  // O banco tem as duas conversas, cada uma com suas duas mensagens.
  expect(sql(`select count(*) from painel.chat_messages where thread_id in ('${a}','${b}')`)).toBe('4');
  expect(urls.web()).toContain('127.0.0.1');
});
