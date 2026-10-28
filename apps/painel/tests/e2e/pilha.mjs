#!/usr/bin/env node
// Sobe e derruba a PILHA REAL local para os testes e2e do chat (B9-T6):
//   Postgres 16 (Docker, com as migrations reais) + painel-api (binário Rust) + agente FALSO + Next.js (next dev).
// Tudo em portas altas livres (>= 19000), com chaves geradas na hora e entregues só por variável de ambiente dos
// processos filhos (nada vai para arquivo, log ou saída). O que sobe é registrado em um arquivo de estado no
// diretório temporário (só PIDs e portas) para `down` limpar mesmo se o processo principal morrer.
//
// Uso:
//   node tests/e2e/pilha.mjs up       sobe a pilha e fica de pé até Ctrl+C (imprime só portas/URLs)
//   node tests/e2e/pilha.mjs down     derruba o que um `up` anterior deixou
//   import { subirPilha } from './pilha.mjs'   (usado pelo global-setup do Playwright)
//
// Variáveis opcionais (só nomes): PAINEL_API_BIN (caminho do painel-api), PAINEL_E2E_PORTA_BASE, PAINEL_E2E_SEM_NEXT.
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:net';
import { createServer as criarServidorHttp } from 'node:http';
import { randomBytes, argon2Sync } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, openSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const APP = resolve(AQUI, '../..'); // apps/painel
const RAIZ = resolve(APP, '../..'); // raiz do worktree
const ESTADO = join(tmpdir(), 'painel-e2e-pilha.json');
const WINDOWS = process.platform === 'win32';

const dorme = (ms) => new Promise((ok) => setTimeout(ok, ms));
const hex = (n) => randomBytes(n).toString('hex');

// ---------------------------------------------------------------- utilidades
function portaLivre(porta) {
  return new Promise((ok) => {
    const s = createServer();
    s.once('error', () => ok(false));
    s.listen(porta, '127.0.0.1', () => s.close(() => ok(true)));
  });
}

async function escolherPortas(quantas) {
  const base = Number(process.env.PAINEL_E2E_PORTA_BASE ?? 19000 + Math.floor(Math.random() * 600) * 3);
  const portas = [];
  for (let p = base; portas.length < quantas && p < 65000; p += 1) {
    if (await portaLivre(p)) portas.push(p);
  }
  if (portas.length < quantas) throw new Error('Não achei portas livres a partir de ' + base);
  return portas;
}

function docker(args, opcoes = {}) {
  return spawnSync('docker', args, { encoding: 'utf8', ...opcoes });
}

async function esperarHttp(url, { ate = 60_000, aceita = (s) => s >= 200 && s < 500, passo = 400 } = {}) {
  const limite = Date.now() + ate;
  let ultimo = 'sem resposta';
  while (Date.now() < limite) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (aceita(r.status)) return r.status;
      ultimo = `HTTP ${r.status}`;
    } catch (e) {
      ultimo = e instanceof Error ? e.message : String(e);
    }
    await dorme(passo);
  }
  throw new Error(`${url} não ficou de pé em ${Math.round(ate / 1000)} s (${ultimo})`);
}

function matarArvore(pid) {
  if (!pid) return;
  try {
    if (WINDOWS) spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' });
    else process.kill(-pid, 'SIGKILL');
  } catch {
    try {
      process.kill(pid, 'SIGKILL');
    } catch {
      /* já morreu */
    }
  }
}

function achar(candidatos) {
  return candidatos.find((c) => c && existsSync(c));
}

function binarioDaApi() {
  const exe = WINDOWS ? 'painel-api.exe' : 'painel-api';
  // PAINEL_API_BIN aponta para um binário já pronto. Sem isso, usa o do próprio worktree (e compila se faltar, ou
  // se PAINEL_E2E_REBUILD=1), para o teste nunca rodar contra uma API de outra versão do código.
  const informado = process.env.PAINEL_API_BIN;
  if (informado) {
    if (!existsSync(informado)) throw new Error('PAINEL_API_BIN aponta para um arquivo que não existe');
    return informado;
  }
  const doWorktree = achar([join(RAIZ, 'target', 'debug', exe)]);
  if (doWorktree && process.env.PAINEL_E2E_REBUILD !== '1') return doWorktree;
  console.log('[pilha] compilando o painel-api (cargo build -p painel-api)…');
  const r = spawnSync('cargo', ['build', '-p', 'painel-api'], { cwd: RAIZ, stdio: 'inherit' });
  if (r.status !== 0) throw new Error('cargo build -p painel-api falhou');
  return join(RAIZ, 'target', 'debug', exe);
}

/** Hash argon2id no formato PHC que a painel-api (crate argon2, parâmetros padrão) verifica. */
function hashDeSenha(senha) {
  const sal = randomBytes(16);
  const memoria = 19456;
  const passes = 2;
  const tag = argon2Sync('argon2id', { message: Buffer.from(senha), nonce: sal, parallelism: 1, tagLength: 32, memory: memoria, passes });
  const b64 = (b) => b.toString('base64').replace(/=+$/, '');
  return `$argon2id$v=19$m=${memoria},t=${passes},p=1$${b64(sal)}$${b64(tag)}`;
}

// ---------------------------------------------------------------- pilha
export async function subirPilha(opcoes = {}) {
  const semNext = opcoes.semNext ?? process.env.PAINEL_E2E_SEM_NEXT === '1';
  const pilha = { filhos: [], container: null, logs: join(tmpdir(), 'painel-e2e-logs') };
  mkdirSync(pilha.logs, { recursive: true });

  const [pgPorta, apiPorta, agentePorta, webPorta, controlePorta] = await escolherPortas(5);
  const chaveInterna = hex(24);
  const segredoSessao = hex(32);
  const chaveProxy = hex(16);
  const usuario = 'e2e-' + hex(3);
  const senha = hex(12);
  const nomeContainer = `painel-e2e-pg-${pgPorta}`;
  pilha.container = nomeContainer;

  const registrar = () =>
    writeFileSync(
      ESTADO,
      JSON.stringify({ container: pilha.container, pids: pilha.filhos.map((f) => f.pid).filter(Boolean), portas: { pg: pgPorta, api: apiPorta, agente: agentePorta, web: webPorta } }),
    );

  // `next dev` reescreve tsconfig.json e next-env.d.ts do app (por causa do distDir próprio): guarda e devolve no fim.
  const arquivosDoNext = ['tsconfig.json', 'next-env.d.ts'].map((n) => join(APP, n));
  const originais = new Map(arquivosDoNext.filter((f) => existsSync(f)).map((f) => [f, readFileSync(f)]));
  const restaurarArquivosDoNext = () => {
    for (const [f, conteudo] of originais) {
      try {
        if (!readFileSync(f).equals(conteudo)) writeFileSync(f, conteudo);
      } catch {
        /* arquivo sumiu: nada a devolver */
      }
    }
  };

  const derrubar = async () => {
    pilha.controle?.close();
    pilha.controle = null;
    for (const f of pilha.filhos) matarArvore(f.pid);
    pilha.filhos = [];
    await dorme(300); // o Next precisa soltar os arquivos antes de devolvermos os originais
    restaurarArquivosDoNext();
    if (pilha.container) docker(['rm', '-f', pilha.container]);
    pilha.container = null;
    try {
      rmSync(ESTADO, { force: true });
    } catch {
      /* nada */
    }
  };

  const iniciar = (nome, comando, args, { cwd, env }) => {
    const log = openSync(join(pilha.logs, `${nome}.log`), 'w');
    const filho = spawn(comando, args, { cwd, env: { ...process.env, ...env }, stdio: ['ignore', log, log], windowsHide: true, detached: !WINDOWS });
    filho.nome = nome;
    pilha.filhos.push(filho);
    registrar();
    return filho;
  };

  try {
    // 1) Postgres 16 em Docker + migrations reais
    const run = docker(['run', '-d', '--name', nomeContainer, '-e', 'POSTGRES_HOST_AUTH_METHOD=trust', '-p', `127.0.0.1:${pgPorta}:5432`, 'postgres:16']);
    if (run.status !== 0) throw new Error('docker run postgres:16 falhou: ' + (run.stderr || run.stdout).trim());
    registrar();
    const limitePg = Date.now() + 90_000;
    for (;;) {
      const logs = docker(['logs', nomeContainer]);
      const prontos = ((logs.stdout ?? '') + (logs.stderr ?? '')).split('ready to accept connections').length - 1;
      if (prontos >= 2 && docker(['exec', nomeContainer, 'pg_isready', '-U', 'postgres', '-q']).status === 0) break;
      if (Date.now() > limitePg) throw new Error('Postgres do Docker não ficou pronto em 90 s');
      await dorme(500);
    }
    const sqlArquivo = (arquivo) => {
      const r = docker(['exec', '-i', nomeContainer, 'psql', '-U', 'postgres', '-v', 'ON_ERROR_STOP=1', '-q'], { input: readFileSync(arquivo) });
      if (r.status !== 0) throw new Error(`psql falhou em ${arquivo}: ${(r.stderr || '').trim().slice(0, 400)}`);
    };
    sqlArquivo(join(RAIZ, 'supabase', 'tests', 'local_roles.sql'));
    const dirMig = join(RAIZ, 'supabase', 'migrations');
    for (const f of readdirSync(dirMig).filter((n) => n.endsWith('.sql')).sort()) sqlArquivo(join(dirMig, f));

    const sql = (consulta) => {
      const r = docker(['exec', '-i', nomeContainer, 'psql', '-U', 'postgres', '-tA', '-v', 'ON_ERROR_STOP=1', '-c', consulta]);
      if (r.status !== 0) throw new Error('consulta SQL falhou: ' + (r.stderr || '').trim().slice(0, 300));
      return r.stdout.trim();
    };

    // 2) Usuário do painel (senha gerada na hora; só o hash vai para o banco) e o agente que recebe os comandos.
    const hash = hashDeSenha(senha);
    const ins = docker(['exec', '-i', nomeContainer, 'psql', '-U', 'postgres', '-v', 'ON_ERROR_STOP=1', '-q'], {
      input: `INSERT INTO painel.panel_users (username, password_hash) VALUES ('${usuario}', '${hash}');\n` +
        `INSERT INTO painel.agents (slug, kind, display_name) VALUES ('grok-bot-1', 'grok_bot', 'Grok Bot') ON CONFLICT (slug) DO NOTHING;\n`,
    });
    if (ins.status !== 0) throw new Error('não consegui semear o usuário: ' + (ins.stderr || '').trim().slice(0, 300));

    const urls = {
      web: `http://127.0.0.1:${webPorta}`,
      api: `http://127.0.0.1:${apiPorta}`,
      agente: `http://127.0.0.1:${agentePorta}`,
    };

    // 3) Agente falso
    iniciar('agente-falso', process.execPath, [join(AQUI, 'agente-falso.mjs')], {
      cwd: AQUI,
      env: { PORT: String(agentePorta), PAINEL_API_URL: urls.api, PAINEL_INTERNAL_KEY: chaveInterna },
    });

    // 4) painel-api (binário real). cwd vazio: nenhum .env da máquina entra na história.
    const cwdApi = join(pilha.logs, 'api-cwd');
    mkdirSync(cwdApi, { recursive: true });
    const bin = binarioDaApi();
    const envApi = {
      HOST: '127.0.0.1',
      PORT: String(apiPorta),
      PAINEL_DATABASE_URL: `postgres://postgres@127.0.0.1:${pgPorta}/postgres`,
      PAINEL_INTERNAL_KEY: chaveInterna,
      PAINEL_SESSION_SECRET: segredoSessao,
      AGENTE_URL: urls.agente,
      PAINEL_AUTOAPROVAR: 'nenhum', // o cartão de confirmação espera o clique (o padrão em produção é o piloto ligado)
      RUST_LOG: 'warn',
    };
    const subirApi = () => {
      const f = iniciar('api', bin, [], { cwd: cwdApi, env: envApi });
      return f;
    };
    let api = subirApi();
    await esperarHttp(`${urls.api}/readyz`, { ate: 60_000, aceita: (s) => s === 200 });

    // 5) Next.js (dev, diretório próprio para não colidir com `next build`)
    let next = null;
    if (!semNext) {
      next = iniciar('next', process.execPath, [join(RAIZ, 'node_modules', 'next', 'dist', 'bin', 'next'), 'dev', '-p', String(webPorta), '-H', '127.0.0.1'], {
        cwd: APP,
        env: {
          PAINEL_API_URL: urls.api,
          PAINEL_PROXY_KEY: chaveProxy,
          NEXT_DIST_DIR: '.next/e2e',
          NEXT_TELEMETRY_DISABLED: '1',
          PAINEL_MOCK: '',
          NEXT_PUBLIC_PAINEL_DEMO: '',
        },
      });
      await esperarHttp(`${urls.web}/login`, { ate: 180_000, aceita: (s) => s === 200 });
    }

    const apiNoAr = () => fetch(`${urls.api}/readyz`, { signal: AbortSignal.timeout(1500) }).then((r) => r.status === 200, () => false);
    const matarApi = async () => {
      // Mata toda instância da API que esta pilha subiu (a de origem e as de "subir de novo").
      for (const f of pilha.filhos.filter((x) => x.nome === 'api')) matarArvore(f.pid);
      pilha.filhos = pilha.filhos.filter((x) => x.nome !== 'api');
      registrar();
      const limite = Date.now() + 10_000;
      while (Date.now() < limite && (await apiNoAr())) await dorme(150);
      if (await apiNoAr()) throw new Error('a API continua respondendo depois de morta');
    };
    const subirApiDeNovo = async () => {
      if (await apiNoAr()) return; // já está de pé: não sobe uma segunda cópia na mesma porta
      api = subirApi();
      await esperarHttp(`${urls.api}/readyz`, { ate: 60_000, aceita: (s) => s === 200 });
    };

    // Porta de controle: os testes rodam em outro processo e pedem aqui para derrubar/subir a API (API fora do ar).
    pilha.controle = criarServidorHttp(async (req, res) => {
      try {
        if (req.method === 'POST' && req.url === '/matar-api') await matarApi();
        else if (req.method === 'POST' && req.url === '/subir-api') await subirApiDeNovo();
        else {
          res.writeHead(404).end();
          return;
        }
        res.writeHead(200, { 'Content-Type': 'application/json' }).end('{"ok":true}');
      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'application/json' }).end(JSON.stringify({ ok: false, erro: e instanceof Error ? e.message : String(e) }));
      }
    });
    await new Promise((ok) => pilha.controle.listen(controlePorta, '127.0.0.1', ok));
    urls.controle = `http://127.0.0.1:${controlePorta}`;

    return {
      urls,
      usuario,
      senha,
      chaveInterna,
      container: nomeContainer,
      logs: pilha.logs,
      portas: { pg: pgPorta, api: apiPorta, agente: agentePorta, web: webPorta, controle: controlePorta },
      sql,
      matarApi,
      subirApiDeNovo,
      get next() {
        return next;
      },
      derrubar,
    };
  } catch (erro) {
    await derrubar();
    throw erro;
  }
}

export function derrubarDoEstado() {
  if (!existsSync(ESTADO)) return false;
  try {
    const e = JSON.parse(readFileSync(ESTADO, 'utf8'));
    for (const pid of e.pids ?? []) matarArvore(pid);
    if (e.container) docker(['rm', '-f', e.container]);
  } finally {
    rmSync(ESTADO, { force: true });
  }
  return true;
}

// ---------------------------------------------------------------- CLI
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const comando = process.argv[2];
  if (comando === 'down') {
    console.log(derrubarDoEstado() ? '[pilha] derrubada.' : '[pilha] nada a derrubar.');
  } else if (comando === 'up') {
    const p = await subirPilha();
    console.log(`[pilha] de pé: web ${p.urls.web} · api ${p.urls.api} · agente falso ${p.urls.agente} · postgres 127.0.0.1:${p.portas.pg} (${p.container})`);
    console.log(`[pilha] usuário de teste: ${p.usuario} (a senha existe só no ambiente deste processo). Logs em ${p.logs}. Ctrl+C derruba.`);
    const sair = async () => {
      await p.derrubar();
      process.exit(0);
    };
    process.on('SIGINT', sair);
    process.on('SIGTERM', sair);
    await new Promise(() => {});
  } else {
    console.log('uso: node tests/e2e/pilha.mjs up | down');
    process.exit(2);
  }
}
