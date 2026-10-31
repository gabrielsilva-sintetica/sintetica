import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { acoesDeConserto, lerVariavel, relatorioEmMarkdown, rpc, varreduraEmMarkdown } from '../lib.mjs';

const relatorio = {
  dias: 3,
  total: { chamadas: 173, conversas: 29, usd: 46.07, cache_lido_pct: 80.1, frias: 28, usd_frias: 30.58 },
  por_dia: [{ dia: '2026-10-30', chamadas: 102, conversas: 14, usd: 29.88, cache_lido_pct: 76.9, frias: 15 }],
  por_modelo: [{ modelo: 'claude-opus-5-5', purpose: 'chat', chamadas: 109, usd: 32.91 }],
  por_tipo_de_conversa: [{ tipo: 'rotina', conversas: 2, chamadas: 23, usd: 6.24 }],
  conversas: [
    { inicio: '10-30 07:30', titulo: 'Rotina: clientes', chamadas: 12, usd: 3.68, primeira_gravou: 192171, primeira_leu: 0, fria: true },
    { inicio: '10-30 17:31', titulo: 'Teste 2/2', chamadas: 1, usd: 0.04, primeira_gravou: 399, primeira_leu: 210364, fria: false },
  ],
};

describe('relatório de custo', () => {
  it('resume total, frias e tabelas em Markdown', () => {
    const md = relatorioEmMarkdown(relatorio);
    assert.match(md, /US\$ 46\.07 em 173 chamadas e 29 conversas/);
    assert.match(md, /28, US\$ 30\.58 \(66% do gasto\)/);
    assert.match(md, /\| 2026-10-30 \| 102 \| 14 \| 29\.88 \| 76\.9% \| 15 \|/);
    assert.match(md, /Conversas que começaram com o cache frio \(1\)/);
    assert.ok(!md.includes('Teste 2/2'), 'conversa quente não entra na lista de frias');
  });
  it('relatório vazio não quebra', () => {
    assert.match(relatorioEmMarkdown({ dias: 1 }), /US\$ 0\.00 em 0 chamadas/);
  });
});

describe('varredura de saúde', () => {
  const v = {
    gerado_em: '2026-10-30T21:00:00Z',
    resumo: { alerta: 1, aviso: 1, info: 1 },
    achados: [
      { check: 'custo_do_dia', gravidade: 'info', alvo: 'llm_usage', detalhe: 'hoje US$ 3', conserto: 'ia' },
      { check: 'agente_preso', gravidade: 'aviso', alvo: 'Galáxia', detalhe: 'sem sinal há 16h', conserto: 'codigo:marcar_offline' },
      { check: 'rotina_travada', gravidade: 'alerta', alvo: 'clientes-diario', detalhe: 'rodando desde ontem', conserto: 'codigo:destravar_rotina' },
    ],
  };
  it('ordena por gravidade e diz quem conserta', () => {
    const linhas = varreduraEmMarkdown(v).split('\n').filter((l) => l.startsWith('- '));
    assert.match(linhas[0], /ALERTA/);
    assert.match(linhas[1], /aviso/);
    assert.match(linhas[2], /precisa de IA ou de gente/);
  });
  it('só aplica consertos por código, sem repetir', () => {
    assert.deepEqual(acoesDeConserto([...v.achados, v.achados[1]]), ['marcar_offline', 'destravar_rotina']);
    assert.deepEqual(acoesDeConserto([{ conserto: 'ia' }]), []);
  });
});

describe('rpc e credenciais', () => {
  it('chama o PostgREST com o perfil painel e devolve o JSON', async () => {
    let visto;
    const fetchImpl = async (url, init) => {
      visto = { url, init };
      return { ok: true, status: 200, text: async () => '{"ok":true}' };
    };
    const r = await rpc('saude_varredura', {}, { fetchImpl, env: { A2A_SUPABASE_URL: 'https://x.supabase.co/', A2A_SUPABASE_KEY: 'k' } });
    assert.deepEqual(r, { ok: true });
    assert.equal(visto.url, 'https://x.supabase.co/rest/v1/rpc/saude_varredura');
    assert.equal(visto.init.headers['Content-Profile'], 'painel');
  });
  it('erro do banco vira exceção com o status', async () => {
    const fetchImpl = async () => ({ ok: false, status: 404, text: async () => '{"message":"não existe"}' });
    await assert.rejects(rpc('x', {}, { fetchImpl, env: { A2A_SUPABASE_URL: 'u', A2A_SUPABASE_KEY: 'k' } }), /404.*não existe/);
  });
  it('sem credencial, avisa o nome da variável', async () => {
    const casa = mkdtempSync(path.join(os.tmpdir(), 'vazia-'));
    await assert.rejects(rpc('x', {}, { env: {}, home: casa }), /A2A_SUPABASE_URL/);
  });
  it('lê a variável do arquivo ~/.a2a/env quando não está no ambiente', () => {
    const casa = mkdtempSync(path.join(os.tmpdir(), 'casa-'));
    mkdirSync(path.join(casa, '.a2a'));
    writeFileSync(path.join(casa, '.a2a', 'env'), 'A2A_SUPABASE_URL="https://abc.supabase.co"\nOUTRA=1\n');
    assert.equal(lerVariavel('A2A_SUPABASE_URL', { env: {}, home: casa }), 'https://abc.supabase.co');
    assert.equal(lerVariavel('NAO_TEM', { env: {}, home: casa }), undefined);
  });
});

import { analisarWorktree, lerWorktrees } from '../rituais.mjs';

describe('rituais por worktree', () => {
  it('lê a lista de worktrees do git', () => {
    const saida = 'worktree C:/dev/Sintetica\nHEAD abc\nbranch refs/heads/main\n\nworktree C:/dev/Sintetica/.claude/worktrees/x\nHEAD def\nbranch refs/heads/claude/x\n';
    assert.deepEqual(lerWorktrees(saida), [
      { caminho: 'C:/dev/Sintetica', branch: 'main' },
      { caminho: 'C:/dev/Sintetica/.claude/worktrees/x', branch: 'claude/x' },
    ]);
  });
  it('vê o MD de execução e a memória no diff e no status', () => {
    const r = analisarWorktree({
      caminho: 'C:/dev/x', branch: 'claude/x', status: ' M src/a.rs\n?? docs/memorias/2026-10-30--claude-code--x.md', aFrente: 2, atras: 1,
      diffNomes: 'docs/diario/execucoes/MET-metodo--MD_EXECUCAO.md\nsrc/b.rs', ultimoCommit: '2026-10-30T10:00:00-03:00',
    });
    assert.equal(r.worktree, 'x');
    assert.equal(r.sujo, 2);
    assert.equal(r.md_execucao_tocado, true);
    assert.equal(r.memoria_tocada, true);
    assert.equal(r.mesclada, false);
  });
  it('worktree limpa e sem commit à frente está mesclada; a principal nunca', () => {
    const base = { caminho: 'C:/dev/y', branch: 'claude/y', status: '', diffNomes: '', aFrente: 0, atras: 5, ultimoCommit: '' };
    assert.equal(analisarWorktree(base).mesclada, true);
    assert.equal(analisarWorktree({ ...base, principal: true }).mesclada, false);
    assert.equal(analisarWorktree(base).md_execucao_tocado, false);
  });
});
