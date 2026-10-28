#!/usr/bin/env node
// Cria o arquivo de uma migration nova (coluna ou tabela de verdade) com timestamp e esqueleto seguro.
// Uso (a partir de qualquer pasta do repositório):
//   node supabase/scripts/nova-migration.mjs "<nome da mudança>"            só cria o arquivo
//   node supabase/scripts/nova-migration.mjs "<nome>" --aplicar              cria e aplica no Supabase remoto (supabase db push)
//   node supabase/scripts/nova-migration.mjs --aplicar                       só aplica o que estiver pendente
//   --simular   mostra o que faria (comandos e NOMES de variáveis) sem criar nem executar nada
//   --dir <pasta>   pasta das migrations (padrão: supabase/migrations deste repositório; usado nos testes)
// `--aplicar` usa SUPABASE_PROJECT_REF e SUPABASE_DB_PASSWORD, lidos de .env.local na raiz do repositório (ou do ambiente).
// Os VALORES nunca são impressos. A CLI do Supabase mostra as migrations pendentes e pergunta antes de aplicar.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
export const RAIZ_PADRAO = path.resolve(aqui, '..', '..');
export const VERSAO_CLI = '2.121.0'; // a mesma de docs/integracoes/supabase.md

/** "Tabela de Notas (v2)!" -> "tabela_de_notas_v2" (snake_case, sem acento, até 60 caracteres). */
export function nomeParaArquivo(nome) {
  const limpo = String(nome ?? '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '')
    .slice(0, 60).replace(/_+$/g, '');
  return limpo;
}

function carimbo(d) {
  const p = (n, t = 2) => String(n).padStart(t, '0');
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}`;
}

/** Timestamp UTC (AAAAMMDDHHMMSS) sempre maior que o da última migration da pasta: a ordem das migrations nunca se inverte. */
export function proximoTimestamp(dir, agora = new Date()) {
  let atual = carimbo(agora);
  const existentes = fs.existsSync(dir) ? fs.readdirSync(dir).map(f => f.match(/^(\d{14})_/)?.[1]).filter(Boolean).sort() : [];
  const ultimo = existentes.at(-1);
  if (ultimo && ultimo >= atual) {
    const d = new Date(Date.UTC(+ultimo.slice(0, 4), +ultimo.slice(4, 6) - 1, +ultimo.slice(6, 8), +ultimo.slice(8, 10), +ultimo.slice(10, 12), +ultimo.slice(12, 14)) + 1000);
    atual = carimbo(d);
  }
  return atual;
}

export function esqueleto(nome, timestamp) {
  return `-- Migration ${timestamp}: ${nome}
-- Regras (CLAUDE.md, docs/integracoes/supabase.md):
--   * Aditiva: nunca edite uma migration já aplicada no remoto. Mudou de ideia? Migration nova.
--   * Tabela nova: RLS ligada, sem policy e sem privilégio para anon, authenticated e service_role (bloco abaixo).
--   * O Grok e o agente do chat só chegam ao banco por funções (RPC). Função nova para eles: revoke e grant execute
--     SÓ para service_role, função por função. Nunca "revoke ... on all functions": isso tiraria os grants do contrato 01b.
--   * Nenhum segredo aqui. Texto humano em PT-BR; tabelas, colunas e valores de enum em inglês snake_case.
--   * Depois de aplicada: commit e push na hora (migration aplicada é infra viva) e uma linha em docs/ambiente/MUDANCAS_INFRA.md.
-- Antes de criar coluna ou tabela, confira a árvore de decisão em docs/integracoes/supabase-guia-de-uso.md:
-- campo novo costuma caber em metadata ou tags, e "tabela nova de dados" costuma caber numa coleção (upsert_collection).

set search_path = painel, public;

-- ---- exemplo: coluna nova (apague o que não usar)
-- alter table painel.tasks add column if not exists exemplo text;

-- ---- exemplo: tabela nova (apague o que não usar)
-- create table painel.exemplo (
--   id         uuid primary key default gen_random_uuid(),
--   slug       text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{0,62}$'),
--   title      text not null,
--   created_at timestamptz not null default now(),
--   updated_at timestamptz not null default now()
-- );
-- create trigger trg_exemplo_updated before update on painel.exemplo for each row execute function painel.set_updated_at();
-- alter table painel.exemplo enable row level security;
-- revoke all on painel.exemplo from public, anon, authenticated, service_role;

-- ---- exemplo: função para o Grok / agente (corpo {"p": <json>} pelo PostgREST)
-- create or replace function painel.exemplo_fn(p jsonb) returns jsonb
-- language plpgsql security definer set search_path = painel, public as $fn$
-- begin
--   return jsonb_build_object('ok', true);
-- end $fn$;
-- revoke all on function painel.exemplo_fn(jsonb) from public, anon, authenticated, service_role;
-- grant execute on function painel.exemplo_fn(jsonb) to service_role;
`;
}

/** Lê KEY=VALOR de um arquivo .env (sem expandir nada). Devolve {} se o arquivo não existir. */
export function carregarEnv(arquivo) {
  if (!fs.existsSync(arquivo)) return {};
  const env = {};
  for (const linha of fs.readFileSync(arquivo, 'utf8').split(/\r?\n/)) {
    const t = linha.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i < 1) continue;
    let valor = t.slice(i + 1).trim();
    if ((valor.startsWith('"') && valor.endsWith('"')) || (valor.startsWith("'") && valor.endsWith("'"))) valor = valor.slice(1, -1);
    env[t.slice(0, i).trim()] = valor;
  }
  return env;
}

/** Comandos de `--aplicar`. Só NOMES de variáveis entram no plano; os valores ficam em `env`, que nunca é impresso. */
export function planoDeAplicacao(env) {
  const faltam = ['SUPABASE_PROJECT_REF', 'SUPABASE_DB_PASSWORD'].filter(n => !env[n]);
  if (faltam.length) {
    throw new Error(`Faltam variáveis para aplicar: ${faltam.join(', ')}. Coloque em .env.local na raiz do repositório (nunca no Git) ou no ambiente.`);
  }
  const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  return [
    { cmd: npx, args: ['--yes', `supabase@${VERSAO_CLI}`, 'link', '--project-ref', '$SUPABASE_PROJECT_REF'], valorArg: env.SUPABASE_PROJECT_REF },
    { cmd: npx, args: ['--yes', `supabase@${VERSAO_CLI}`, 'db', 'push'], valorArg: null }
  ];
}

function lerArgs(argv) {
  const flags = { aplicar: false, simular: false, dir: null };
  const resto = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--aplicar') flags.aplicar = true;
    else if (a === '--simular') flags.simular = true;
    else if (a === '--dir') flags.dir = argv[++i];
    else resto.push(a);
  }
  return { flags, nome: resto.join(' ').trim() };
}

export function executar(argv, { raiz = RAIZ_PADRAO, saida = console.log } = {}) {
  const { flags, nome } = lerArgs(argv);
  const dir = flags.dir ? path.resolve(flags.dir) : path.join(raiz, 'supabase', 'migrations');
  const resultado = { arquivo: null, aplicar: flags.aplicar, simulado: flags.simular };

  if (!nome && !flags.aplicar) {
    throw new Error('Informe o nome da mudança. Exemplo: node supabase/scripts/nova-migration.mjs "tabela de relatorios"');
  }
  if (nome) {
    const slug = nomeParaArquivo(nome);
    if (!slug) throw new Error('O nome precisa ter letras ou números.');
    const ts = proximoTimestamp(dir);
    const arquivo = path.join(dir, `${ts}_${slug}.sql`);
    resultado.arquivo = arquivo;
    if (!flags.simular) {
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(arquivo, esqueleto(nome, ts), { encoding: 'utf8', flag: 'wx' });
    }
  }

  if (flags.aplicar) {
    const env = { ...carregarEnv(path.join(raiz, '.env.local')), ...Object.fromEntries(Object.entries(process.env).filter(([k]) => k.startsWith('SUPABASE_'))) };
    const plano = flags.simular
      ? [{ cmd: 'npx', args: ['--yes', `supabase@${VERSAO_CLI}`, 'link', '--project-ref', '$SUPABASE_PROJECT_REF'] },
         { cmd: 'npx', args: ['--yes', `supabase@${VERSAO_CLI}`, 'db', 'push'] }]
      : planoDeAplicacao(env);
    resultado.comandos = plano.map(p => `${p.cmd.replace(/\.cmd$/, '')} ${p.args.join(' ')}`);
    resultado.variaveis = ['SUPABASE_PROJECT_REF', 'SUPABASE_DB_PASSWORD'];
    if (!flags.simular) {
      console.error('[nova-migration] Aplicando no Supabase remoto. A CLI vai listar as migrations pendentes e pedir confirmação.');
      for (const passo of plano) {
        const args = passo.args.map(a => (a === '$SUPABASE_PROJECT_REF' ? passo.valorArg : a));
        const r = spawnSync(passo.cmd, args, { stdio: 'inherit', shell: process.platform === 'win32', env: { ...process.env, SUPABASE_DB_PASSWORD: env.SUPABASE_DB_PASSWORD } });
        if (r.status !== 0) throw new Error(`Falhou: ${passo.cmd.replace(/\.cmd$/, '')} ${passo.args.join(' ')} (código ${r.status}). Veja a mensagem acima.`);
      }
      resultado.aplicada = true;
      resultado.proximo = 'Commit e push da migration agora (migration aplicada é infra viva) e uma linha em docs/ambiente/MUDANCAS_INFRA.md.';
    }
  }
  saida(JSON.stringify(resultado, null, 2));
  return resultado;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    executar(process.argv.slice(2));
  } catch (err) {
    console.error(JSON.stringify({ error: 'nova_migration_falhou', message: err.message }));
    process.exit(1);
  }
}
