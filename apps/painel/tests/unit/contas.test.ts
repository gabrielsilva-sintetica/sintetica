import { describe, expect, it } from 'vitest';
import { NAV_ITEMS, itemVisivel } from '@painel/ui';
import {
  agruparPorTipo,
  mapearCatalogo,
  mapearResultado,
  mapearResumo,
  nomeDaConta,
  nomeValido,
  previaDosNomes,
  type ServicoDoCatalogo,
} from '../../features/contas/api';
import { AGENTES_PROPOSTOS, NOTA_DA_PROPOSTA } from '../../features/contas/proposta';

const RESUMO = {
  contas: [
    { label: 'claude-api-vega', provider: 'claude_api', servico: 'claude-api', servico_nome: 'Claude API (Anthropic)', estado: 'active', tipo: 'api_modelo', env_var: 'ANTHROPIC_API_KEY_VEGA', acesso_rotulo: 'anthropic-api-nova-chave-vega', segredo_no_cofre: true, usado_por: [{ slug: 'atlas', nome: 'Atlas (camada 1)', camada: 'diretor', maquina: 'Fly sintetica-atlas' }], gasto_30d_usd: 4.62, gasto_mes_usd: 4.62, ultimo_teste: { ok: true, http: 200, ms: 410, fonte: 'cofre', em: '2026-11-03T05:30:40Z' } },
    { label: 'claude-api-hermes', provider: 'claude_api', servico: 'claude-api', estado: 'pending_login', tipo: 'api_modelo', segredo_no_cofre: false, usado_por: [], credito_usd: '500', saldo_estimado_usd: 499.5 },
    { label: 'colab-1', provider: 'colab', estado: 'active', tipo: 'vm' },
    { label: 'grok-1', provider: 'grok', estado: 'limit_reached', tipo: 'assinatura', limit_resets_at: '2026-11-05T03:00:00Z' },
    { label: 'estranha', provider: 'x', estado: 'qualquer-coisa', tipo: 'inventado' },
    { sem: 'label' },
  ],
};

describe('contas: mapeadores', () => {
  it('lê o resumo, conta as vagas pendentes e ignora linha sem label', () => {
    const r = mapearResumo(RESUMO);
    expect(r.contas.map((c) => c.label)).toEqual(['claude-api-vega', 'claude-api-hermes', 'colab-1', 'grok-1', 'estranha']);
    expect(r.pendentes).toBe(1);
    const v = r.contas[0]!;
    expect(v.envVar).toBe('ANTHROPIC_API_KEY_VEGA');
    expect(v.segredoNoCofre).toBe(true);
    expect(v.usadoPor[0]).toEqual({ slug: 'atlas', nome: 'Atlas (camada 1)', camada: 'diretor', maquina: 'Fly sintetica-atlas' });
    expect(v.gasto30dUsd).toBe(4.62);
    expect(v.ultimoTeste).toMatchObject({ ok: true, http: 200, ms: 410, fonte: 'cofre' });
    const h = r.contas[1]!;
    expect(h.creditoUsd).toBe(500);
    expect(h.saldoEstimadoUsd).toBe(499.5);
    expect(h.segredoNoCofre).toBe(false);
  });

  it('estado e tipo desconhecidos viram desativada e outro, nunca quebram', () => {
    const e = mapearResumo(RESUMO).contas.find((c) => c.label === 'estranha')!;
    expect(e.estado).toBe('disabled');
    expect(e.tipo).toBe('outro');
    expect(mapearResumo(null)).toEqual({ contas: [], pendentes: 0 });
  });

  it('agrupa por tipo na ordem do assistente e esconde tipo vazio', () => {
    const g = agruparPorTipo(mapearResumo(RESUMO).contas);
    expect(g.map((x) => x.tipo)).toEqual(['api_modelo', 'vm', 'assinatura', 'outro']);
    expect(g[0]!.contas).toHaveLength(2);
  });

  it('lê o catálogo e o resultado do Atlas', () => {
    const c = mapearCatalogo({ servicos: [{ slug: 'claude-api', nome: 'Claude API', tipo: 'api_modelo', prefixo_label: 'claude-api', env_prefixo: 'ANTHROPIC_API_KEY_', tem_teste: true, campos: [{ id: 'conta', rotulo: 'Dona', tipo: 'texto', obrigatorio: false }], segredo_rotulo: 'Chave', segredo_obrigatorio: true }, { nome: 'sem slug' }] });
    expect(c).toHaveLength(1);
    expect(c[0]).toMatchObject({ slug: 'claude-api', temTeste: true, segredoRotulo: 'Chave', envPrefixo: 'ANTHROPIC_API_KEY_' });
    const r = mapearResultado({ ok: true, simulado: false, label: 'claude-api-hermes', estado: 'active', passos: [{ passo: 'teste', ok: true, detalhe: 'HTTP 200 em 380 ms', ms: 380 }, { detalhe: 'sem nome de passo' }], teste: { feito: true, ok: true, http: 200, ms: 380 } });
    expect(r.passos).toHaveLength(1);
    expect(r.estado).toBe('active');
    expect(r.teste).toEqual({ feito: true, ok: true, http: 200, ms: 380 });
  });

  it('a resposta nunca carrega segredo: nenhum campo do resultado ou das contas guarda a chave', () => {
    const r = mapearResultado({ ok: true, passos: [], segredo: 'sk-ant-xxx', senha: 'abc' });
    expect(JSON.stringify(r)).not.toMatch(/sk-ant|abc/);
    expect(JSON.stringify(mapearResumo({ contas: [{ label: 'a', segredo: 'sk-ant-yyy', senha: 'z' }] }))).not.toMatch(/sk-ant|"z"/);
  });
});

describe('contas: nomes do assistente', () => {
  const claude: ServicoDoCatalogo = { slug: 'claude-api', nome: 'Claude API', tipo: 'api_modelo', provider: 'claude_api', prefixoLabel: 'claude-api', envPrefixo: 'ANTHROPIC_API_KEY_', temTeste: true, campos: [], segredoRotulo: 'Chave', segredoObrigatorio: true, urlLogin: null, instrucoes: null, usadoPara: [] };
  it('valida o nome e mostra o que ele vira (mesma regra do banco)', () => {
    expect(nomeValido('hermes')).toBe(true);
    expect(nomeValido('bruno-2')).toBe(true);
    expect(nomeValido('Hermes AI')).toBe(false);
    expect(nomeValido('')).toBe(false);
    expect(previaDosNomes(claude, 'hermes')).toEqual({ label: 'claude-api-hermes', envVar: 'ANTHROPIC_API_KEY_HERMES' });
    expect(previaDosNomes(claude, 'bruno-2').envVar).toBe('ANTHROPIC_API_KEY_BRUNO_2');
    expect(previaDosNomes({ ...claude, envPrefixo: null }, 'x').envVar).toBeNull();
  });
  it('o nome da conta sai do label sem o prefixo do serviço', () => {
    expect(nomeDaConta('claude-api-hermes', 'claude-api')).toBe('hermes');
    expect(nomeDaConta('claude-api-vega', 'claude-api')).toBe('vega');
    expect(nomeDaConta('outro-nome', 'claude-api')).toBe('outro-nome');
  });
});

describe('contas: menu e proposta', () => {
  it('o item Contas é dos sócios (admin ou com acesso aos créditos), na seção Operação', () => {
    const item = NAV_ITEMS.find((i) => i.id === 'contas')!;
    expect(item).toMatchObject({ href: '/contas', section: 'operacao', iconName: 'key-round', somenteCreditos: true });
    expect(itemVisivel(item, { admin: true })).toBe(true);
    expect(itemVisivel(item, { admin: false, creditos: true })).toBe(true);
    expect(itemVisivel(item, { admin: false })).toBe(false);
    expect(itemVisivel(item, null)).toBe(false);
  });

  it('a proposta é marcada como proposta e não copia nenhum agente de hoje', () => {
    expect(NOTA_DA_PROPOSTA).toMatch(/Proposta, ainda não decidida/);
    expect(AGENTES_PROPOSTOS.length).toBeGreaterThanOrEqual(3);
    const hoje = ['VEGA', 'Edwin', 'Spider', 'Distilla', 'Atlas'];
    for (const a of AGENTES_PROPOSTOS) expect(hoje.some((h) => a.nome.toLowerCase().startsWith(h.toLowerCase()))).toBe(false);
  });
});
