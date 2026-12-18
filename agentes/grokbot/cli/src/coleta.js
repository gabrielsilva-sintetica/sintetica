// Coleta sem modelo (03/11/2026): o próprio programa (ouvinte) junta o que dá para saber da máquina e manda ao painel,
// em vez de pedir ao Grok Bot para ler e gravar (cada passo do modelo gasta crédito). Só lê arquivo local e roda `git`.
//  - máquina: host, uptime, carga e memória;
//  - bots vivos: cada execução do `a2a` deixa `~/.a2a/atividade/<slug>.json` (instante e comando); "vivo" = rodou há menos de 15 min;
//  - repositórios: branch, último commit e arquivos alterados dos clones locais (`repos` no ouvinte.json, ou os clones que
//    estiverem direto na pasta pessoal);
//  - o registro de tarefas (`registro_tarefas`): as tarefas em andamento desta máquina ganham branch e último commit do clone local.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

export const VIVO_ATE_S = 15 * 60;

export function dirAtividade(configDir) {
  return path.join(configDir, 'atividade');
}

/** Chamado pela CLI a cada execução (nunca derruba o comando): é o sinal de "este bot está rodando". */
export function registrarAtividade(configDir, slug, comando, versao) {
  try {
    const d = dirAtividade(configDir);
    fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, `${String(slug).replace(/[^a-zA-Z0-9_-]/g, '_')}.json`), JSON.stringify({ slug, ultima_execucao: new Date().toISOString(), comando, versao }));
  } catch {
    // sem disco ou sem permissão: o comando segue
  }
}

export function lerBotsLocais(configDir, agora = Date.now()) {
  const d = dirAtividade(configDir);
  let arquivos = [];
  try {
    arquivos = fs.readdirSync(d).filter((f) => f.endsWith('.json'));
  } catch {
    return [];
  }
  const bots = [];
  for (const f of arquivos) {
    try {
      const a = JSON.parse(fs.readFileSync(path.join(d, f), 'utf8'));
      const haS = Math.round((agora - Date.parse(a.ultima_execucao)) / 1000);
      bots.push({ slug: a.slug, ultima_execucao: a.ultima_execucao, comando: a.comando, ha_s: haS, vivo: haS < VIVO_ATE_S });
    } catch {
      // arquivo ilegível: ignora
    }
  }
  return bots.sort((x, y) => x.ha_s - y.ha_s);
}

const git = (repo, args) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', timeout: 5000, stdio: ['ignore', 'pipe', 'ignore'] }).trim();

export function estadoDoRepo(repo) {
  try {
    const [sha, commitEm, assunto] = git(repo, ['log', '-1', '--format=%h%x09%cI%x09%s']).split('\t');
    let branch = '';
    try { branch = git(repo, ['rev-parse', '--abbrev-ref', 'HEAD']); } catch { /* repositório sem commit */ }
    const sujos = git(repo, ['status', '--porcelain']).split('\n').filter(Boolean).length;
    return { nome: path.basename(repo), caminho: repo, branch, sha, commit_em: commitEm, assunto: (assunto ?? '').slice(0, 120), sujos };
  } catch {
    return null;
  }
}

/** Os repositórios a observar: os do ouvinte.json (`repos`) ou os clones direto na pasta pessoal (no máximo 12). */
export function acharRepos(cfg, casa = os.homedir()) {
  const lista = Array.isArray(cfg.repos) && cfg.repos.length ? cfg.repos : null;
  let caminhos = lista;
  if (!caminhos) {
    caminhos = [];
    try {
      for (const e of fs.readdirSync(casa, { withFileTypes: true })) {
        if (e.isDirectory() && !e.name.startsWith('.') && fs.existsSync(path.join(casa, e.name, '.git'))) caminhos.push(path.join(casa, e.name));
      }
    } catch {
      // pasta pessoal ilegível
    }
  }
  return caminhos.slice(0, 12).map(estadoDoRepo).filter(Boolean);
}

export function coletarMaquina({ configDir, cfg = {}, host = os.hostname(), agora = Date.now(), casa = os.homedir() }) {
  const mem = os.totalmem();
  return {
    host,
    plataforma: `${os.platform()} ${os.release()}`,
    uptime_s: Math.round(os.uptime()),
    carga_1m: Math.round(os.loadavg()[0] * 100) / 100,
    memoria_livre_mb: Math.round(os.freemem() / 1048576),
    memoria_total_mb: Math.round(mem / 1048576),
    bots_locais: lerBotsLocais(configDir, agora),
    repos: acharRepos(cfg, casa),
    coletado_em: new Date(agora).toISOString(),
  };
}

/**
 * Atualiza, no registro permanente, as tarefas em andamento DESTA máquina cujo repositório existe aqui: branch e o último commit
 * vão em `branch` e `metadata.coleta` (o texto `ultimo_ponto` é de quem registrou e não é tocado). Devolve quantas atualizou.
 */
export async function atualizarRegistroDeTarefas({ client, coleta, log = () => {} }) {
  const lista = await client.registroTarefasListar({ estado: 'em_andamento', limit: 200 });
  const meus = (Array.isArray(lista) ? lista : []).filter((r) => r.maquina === coleta.host && r.repo);
  let n = 0;
  for (const r of meus) {
    const nome = path.basename(String(r.repo).replace(/\.git$/, ''));
    const repo = coleta.repos.find((x) => x.nome === nome);
    if (!repo) continue;
    try {
      await client.registroTarefaGravar({
        id: r.id,
        ...(repo.branch && repo.branch !== 'HEAD' ? { branch: repo.branch } : {}),
        metadata: { coleta: { em: coleta.coletado_em, host: coleta.host, commit: repo.sha, commit_em: repo.commit_em, assunto: repo.assunto, arquivos_alterados: repo.sujos } },
      });
      n++;
    } catch (e) {
      log(`registro ${r.id} não atualizado: ${e.message}`);
    }
  }
  return n;
}
