// Apoio das especificações e2e: login real, consulta ao banco da pilha, semear dados pela API, controle da API.
import { test as base, expect, type Page } from '@playwright/test';
import { spawnSync } from 'node:child_process';

export { expect };

const env = (nome: string): string => {
  const v = process.env[nome];
  if (!v) throw new Error(`Variável ${nome} ausente: rode pelo playwright.config.ts (o global-setup sobe a pilha).`);
  return v;
};

export const urls = {
  web: () => env('PAINEL_E2E_WEB_URL'),
  api: () => env('PAINEL_E2E_API_URL'),
  controle: () => env('PAINEL_E2E_CONTROLE_URL'),
};

// O baseURL só existe depois que o global-setup escolhe as portas.
export const test = base.extend({
  baseURL: async ({}, use) => {
    await use(urls.web());
  },
});

/** Consulta direta ao Postgres da pilha (a "consulta ao banco" dos critérios de aceite). */
export function sql(consulta: string): string {
  const r = spawnSync('docker', ['exec', '-i', env('PAINEL_E2E_CONTAINER'), 'psql', '-U', 'postgres', '-tA', '-v', 'ON_ERROR_STOP=1', '-c', consulta], {
    encoding: 'utf8',
  });
  if (r.status !== 0) throw new Error('consulta SQL falhou: ' + (r.stderr ?? '').trim().slice(0, 300));
  return r.stdout.trim();
}

/** Entra pelo mesmo caminho do formulário (POST /api/auth/login -> API real); os cookies ficam no contexto do navegador. */
export async function entrar(page: Page): Promise<void> {
  // A abertura do Vega (uma vez por sessão) cobre a tela por alguns segundos; estes testes são do chat e das telas.
  await page.addInitScript(() => sessionStorage.setItem('sintetica:vega:abertura:vista', '1'));
  const r = await page.context().request.post(`${urls.web()}/api/auth/login`, {
    data: { username: env('PAINEL_E2E_USUARIO'), password: env('PAINEL_E2E_SENHA') },
  });
  expect(r.ok(), `login real falhou (${r.status()})`).toBe(true);
}

/** Chamada direta à porta interna da API (como o agente real faria), para semear dados. */
async function interno(rota: string, corpo: unknown): Promise<Record<string, unknown>> {
  const r = await fetch(`${urls.api()}/v1/interno/${rota}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env('PAINEL_E2E_CHAVE_INTERNA')}`,
      'X-Painel-Session': 'e2e-semente',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(corpo),
  });
  const j = (await r.json()) as Record<string, unknown>;
  if (!r.ok) throw new Error(`porta interna ${rota} respondeu ${r.status}: ${JSON.stringify(j).slice(0, 200)}`);
  return j;
}

export const sufixo = () => Math.random().toString(36).slice(2, 8);

/** Projeto + rascunho de packet (assignee claude_code) pela API; devolve o código do packet. */
export async function semearPacket(): Promise<{ projeto: string; codigo: string }> {
  const projeto = `e2e-${sufixo()}`;
  const r = await fetch(`${urls.api()}/v1/painel/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: projeto, name: `Projeto ${projeto}`, kind: 'internal' }),
  });
  if (!r.ok) throw new Error(`não criou o projeto (${r.status})`);
  const packet = {
    project: projeto,
    title: 'Packet de teste e2e',
    assignee: { tool: 'claude_code', reason: 'teste e2e' },
    repo: 'gabrielsilva-sintetica/sintetica',
    branch: 'feat/teste-e2e',
    ref_commit: 'a105a12',
    objective_md: 'Provar o chat ligado à API de verdade.',
    read: ['CLAUDE.md'],
    touch: ['apps/painel/**'],
    do_not_touch: ['supabase/**'],
    invariants: ['Nada de segredo em log'],
    acceptance: [{ id: 'T-1', check: 'os testes passam', verify: 'command', command: 'npm test' }],
    budget_hint: { layer: 'worker', max_minutes: 30 },
  };
  const criado = await interno('packets', { schema: 'a2a.packet.v1', status: 'draft', packet });
  return { projeto, codigo: String(criado.code) };
}

export async function matarApi(): Promise<void> {
  const r = await fetch(`${urls.controle()}/matar-api`, { method: 'POST' });
  if (!r.ok) throw new Error('não consegui derrubar a API: ' + (await r.text()));
}

export async function subirApi(): Promise<void> {
  const r = await fetch(`${urls.controle()}/subir-api`, { method: 'POST' });
  if (!r.ok) throw new Error('não consegui subir a API: ' + (await r.text()));
}

// ---------------------------------------------------------------- tela do chat
export async function abrirChat(page: Page): Promise<void> {
  await page.goto('/chat');
  await expect(page.getByTestId('chat-page-root')).toBeVisible();
  await expect(page.getByTestId('chat-composer-textarea')).toBeEnabled();
}

export async function enviarNoChat(page: Page, texto: string): Promise<void> {
  await page.getByTestId('chat-composer-textarea').fill(texto);
  await page.getByTestId('chat-composer-send-btn').click();
}

/** Id da conversa mais recente no banco (para conferir o que a API gravou). */
export const ultimaConversa = () => sql('select id from painel.chat_threads order by created_at desc limit 1');

export const MARCAS_DE_DEMONSTRACAO = [
  'Despacho de tarefas e roteamento da Onda B',
  'Auditoria de limites e rodízio de contas Grok Bot',
  'PKT-2026-10-28-RUST-API',
  'Modo Demonstração',
  'dados de demonstração',
];
