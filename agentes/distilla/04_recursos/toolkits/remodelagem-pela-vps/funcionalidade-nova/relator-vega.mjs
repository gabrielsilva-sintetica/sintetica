#!/usr/bin/env node
// Relator da frota da VPS para o painel (Supabase, schema painel) — o Vega e o Gabriel acompanham por lá.
// Uso: node relator-vega.mjs <pasta-da-frente> <config.json>   (roda em tmux ao lado do orquestrador)
// A cada 2 min: demanda + uma tarefa por chat (status, branch, sessão, commits, o que está fazendo),
// eventos novos do orquestrador, push da branch de integração e link do preview; no FIM, os MDs de entrega.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const [, , FRENTE, CONFIG] = process.argv;
const cfg = JSON.parse(fs.readFileSync(CONFIG, 'utf8'));
const CLI = '/home/sintetica/build/sintetica/agentes/grokbot/cli/bin/a2a.js';
const L = path.join(FRENTE, 'logs');
const ESTADO = path.join(FRENTE, 'relator.estado.json');
const st = fs.existsSync(ESTADO) ? JSON.parse(fs.readFileSync(ESTADO, 'utf8')) : { linhas: 0, push: '', enviados: [] };
const env = { ...process.env, A2A_AGENT_SLUG: cfg.agente };

function a2a(args, entrada) {
  try {
    return execFileSync('node', [CLI, ...args], { env, input: entrada, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
  } catch (e) {
    log(`a2a ${args.slice(0, 3).join(' ')} falhou: ${(e.stderr || e.message).slice(0, 300)}`);
    return '';
  }
}
function sh(cmd, cwd) {
  try { return execFileSync('bash', ['-lc', cmd], { cwd, encoding: 'utf8' }).trim(); } catch { return ''; }
}
function log(m) { fs.appendFileSync(path.join(L, 'relator.log'), `${new Date().toISOString()} ${m}\n`); }
function tarefa(dados) {
  const f = path.join(L, '.relator-tarefa.json');
  fs.writeFileSync(f, JSON.stringify(dados));
  // upsert_task cru pelo stdin do CLI (aceita JSON completo, inclusive description_md e metadata)
  return a2a(['tarefa', 'upsert', '--arquivo', f]);
}

function ultimaFala(slug) {
  const f = path.join(L, `${slug}.jsonl`);
  if (!fs.existsSync(f)) return '';
  const linhas = fs.readFileSync(f, 'utf8').trim().split('\n').slice(-400).reverse();
  for (const l of linhas) {
    try {
      const j = JSON.parse(l);
      if (j.type === 'assistant') {
        const t = (j.message?.content || []).filter((c) => c.type === 'text').map((c) => c.text).join(' ').trim();
        if (t) return t.slice(0, 700);
      }
      if (j.type === 'result' && j.result) return String(j.result).slice(0, 700);
    } catch { /* linha parcial */ }
  }
  return '';
}

function statusDo(slug) {
  const e = path.join(L, `${slug}.estado`);
  if (fs.existsSync(e)) {
    const v = fs.readFileSync(e, 'utf8').trim();
    if (v === 'success') return 'review';
    return 'failed';
  }
  return fs.existsSync(path.join(L, `${slug}.jsonl`)) ? 'running' : 'ready';
}

function ciclo() {
  const logOrq = fs.existsSync(path.join(L, 'orquestrador.log')) ? fs.readFileSync(path.join(L, 'orquestrador.log'), 'utf8').trim().split('\n') : [];
  const fim = fs.existsSync(path.join(FRENTE, 'FIM'));
  const mesclados = new Set(logOrq.filter((l) => l.includes('mesclado ')).map((l) => l.split('mesclado ')[1].trim()));

  // preview: push da branch de integração quando ela anda, e o link do preview da Vercel
  const wtInt = path.join(FRENTE, cfg.worktree_integracao);
  const head = sh('git rev-parse HEAD', wtInt);
  if (head && head !== st.push) {
    const r = sh(`git push -q origin ${cfg.branch_integracao} 2>&1; echo $?`, wtInt);
    if (r.endsWith('0')) { st.push = head; st.preview = ''; log(`push ${cfg.branch_integracao} ${head.slice(0, 7)}`); }
  }
  if (st.push && !st.preview) {
    const url = sh(`. /home/sintetica/build/.iocus-gh.env; d=$(curl -s -H "Authorization: Bearer $GH_TOKEN" "https://api.github.com/repos/${cfg.repo}/deployments?sha=${st.push}" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const a=JSON.parse(s).filter(x=>/admin/.test(x.environment));console.log(a[0]?.id||"")})'); [ -n "$d" ] && curl -s -H "Authorization: Bearer $GH_TOKEN" "https://api.github.com/repos/${cfg.repo}/deployments/$d/statuses" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const a=JSON.parse(s);const ok=a.find(x=>x.state==="success");console.log(ok?.environment_url||"")})'`);
    if (url) { st.preview = url; log(`preview ${url}`); }
  }

  // demanda
  const feitos = cfg.chats.filter((c) => statusDo(c.slug) === 'review').length;
  a2a(['demanda', 'upsert', '--projeto', cfg.projeto, '--slug', cfg.demanda, '--titulo', cfg.titulo,
    '--status', fim ? 'done' : 'in_progress', '--prioridade', '1', '--conceito', 'frontend',
    '--metadata', JSON.stringify({ branch: cfg.branch_integracao, preview_url: st.preview || null, chats_concluidos: `${feitos}/${cfg.chats.length}`, vps_tmux: cfg.tmux, ultima_linha_orquestrador: logOrq.at(-1) || null })]);

  // uma tarefa por chat
  for (const c of cfg.chats) {
    let status = statusDo(c.slug);
    const branch = c.branch;
    if (mesclados.has(branch) || (fim && c.slug === 'integracao')) status = 'done';
    const wt = path.join(FRENTE, c.worktree);
    const commits = sh(`git log --oneline origin/main..HEAD 2>/dev/null | head -12`, wt);
    const sid = fs.existsSync(path.join(L, `${c.slug}.sid`)) ? fs.readFileSync(path.join(L, `${c.slug}.sid`), 'utf8').trim() : null;
    const brief = fs.existsSync(path.join(FRENTE, 'briefs', `${c.slug}.md`)) ? fs.readFileSync(path.join(FRENTE, 'briefs', `${c.slug}.md`), 'utf8') : '';
    tarefa({
      project: cfg.projeto, slug: `${cfg.demanda}-${c.slug}`, title: c.nome, demand: cfg.demanda,
      status, priority: 1, branch, source: 'system', tags: cfg.tags,
      progress: status === 'done' ? 100 : status === 'review' ? 90 : status === 'running' ? Math.min(80, 10 + commits.split('\n').filter(Boolean).length * 6) : 0,
      ref_commit: sh('git rev-parse --short HEAD', wt) || null,
      description_md: `Chat do Claude Code da VPS (\`claude -p\`, sessão \`${sid || '—'}\`, tmux \`${cfg.tmux}\`).\n\n${brief}`,
      metadata: {
        executor: 'claude-code-vps', sessao: sid, worktree: wt, preview_url: st.preview || null,
        fazendo_agora: ultimaFala(c.slug) || null, commits: commits || null,
        verificacao: (logOrq.filter((l) => l.includes(`verificação ${c.slug}:`)).at(-1) || '').split(': ').pop() || null,
      },
    });
  }

  // eventos: cada linha nova do orquestrador vira um evento na linha do tempo
  const novas = logOrq.slice(st.linhas);
  for (const l of novas) {
    a2a(['progresso', '--current-step', `${cfg.titulo_curto}: ${l.replace(/^\S+ /, '')}`.slice(0, 280), '--state', /VERMELHA|desistiu|esgotado|CONFLITO/.test(l) ? 'error' : (/FIM/.test(l) ? 'idle' : 'working'), '--tool', 'claude_code']);
  }
  st.linhas = logOrq.length;

  // no fim: MDs de entrega como continuidade
  if (fim) {
    const docs = sh(`ls ${cfg.docs_entrega}/*.md 2>/dev/null`, wtInt).split('\n').filter(Boolean);
    for (const d of docs) {
      if (st.enviados.includes(d)) continue;
      a2a(['continuidade', 'enviar', d, '--projeto', cfg.projeto, '--repo', cfg.repo, '--commit-sha', head]);
      st.enviados.push(d);
    }
  }
  fs.writeFileSync(ESTADO, JSON.stringify(st));
  return fim && st.enviados.length > 0;
}

log('relator iniciado');
for (;;) {
  let acabou = false;
  try { acabou = ciclo(); } catch (e) { log(`erro no ciclo: ${e.message}`); }
  if (acabou) { log('FIM enviado ao painel'); break; }
  await new Promise((r) => setTimeout(r, 120000));
}
