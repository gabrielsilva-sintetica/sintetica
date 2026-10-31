// Agentes visíveis (galáxia viva): quem trabalha e trabalhou em cada seção vem do Git (metadata.rastro) e das execuções
// marcadas (recent_runs). Commit recente = nave agindo; depois, rastro que apaga com a idade. Nada sorteado.
import { describe, expect, it } from 'vitest';
import { mapearFrota } from '../../features/agentes/frota/frota-api';
import { acoesDaFrota, DURACAO_DA_IDA } from '../../features/agentes/frota/acoes';
import {
  acoesDoGit,
  AGORA_MS,
  haQuanto,
  RASTRO_MS,
  RASTROS_POR_SECAO,
  rastroDaSecao,
  rastrosNaGalaxia,
  textoDaPassagem,
} from '../../features/agentes/frota/rastros';

const AGORA = Date.parse('2026-10-31T21:10:00Z');
const iso = (msAtras: number) => new Date(AGORA - msAtras).toISOString();
const passagem = (id: string, msAtras: number, extra: Record<string, unknown> = {}) => ({
  id, sha: id.slice(0, 7), quem: 'Distilla', especialista: 'distilla', camada: 'gerente', ferramenta: 'claude_code',
  autor: 'iocusapp', branch: 'feat/admin-eventos', gesto: 'reconstruir', inicio: iso(msAtras + 600_000), fim: iso(msAtras),
  commits: 3, assuntos: ['fix(admin/crm): menu Mover ancorado ao botão'], arquivos: ['admin/src/app/parties/crm/page.tsx'],
  n_arquivos: 5, telas: ['/parties/crm'], ...extra,
});
const secao = (passagens: unknown[], recent_runs: unknown[] = []) => ({
  slug: 'admin', name: 'Admin', kind: 'admin', project: { slug: 'iocus', name: 'IOCUS' },
  metadata: { rastro: { gerado_em: iso(0), horas: 48, passagens } }, recent_runs,
});

describe('rastroDaSecao', () => {
  it('lê os commits e as execuções da seção, da mais recente', () => {
    const run = { id: 'r1', state: 'finished', summary: 'Concluído: revisão das 6 páginas de Eventos', started_at: iso(3 * 3600_000), ended_at: iso(2 * 3600_000), agent: { slug: 'vps-distilla-iocus', name: 'Distilla na VPS', kind: 'claude_code' } };
    const ps = rastroDaSecao(secao([passagem('aaaaaaaaaaaa', 5 * 60_000)], [run]));
    expect(ps.map((p) => p.origem)).toEqual(['commit', 'execucao']);
    expect(ps[0]).toMatchObject({ projeto: 'iocus', secao: 'admin', quem: 'Distilla', telas: ['/parties/crm'], commits: 3, nArquivos: 5 });
    expect(ps[1]).toMatchObject({ quem: 'Distilla', especialista: 'distilla', gesto: 'repensar', aberta: false });
  });

  it('linha sem rastro nem execuções: nada', () => {
    expect(rastroDaSecao({ slug: 'site', project: { slug: 'iocus' } })).toEqual([]);
    expect(rastroDaSecao(null)).toEqual([]);
  });

  it('chega pela frota (GET fleet → sections)', () => {
    const f = mapearFrota({ items: [], sections: [secao([passagem('bbbbbbbbbbbb', 60_000)])] });
    expect(f.rastros?.[0].id).toBe('commit:bbbbbbbbbbbb');
  });
});

describe('Git na galáxia', () => {
  const ps = rastroDaSecao(secao([
    passagem('agora0000000', 5 * 60_000),
    passagem('ha2h00000000', 2 * 3600_000, { branch: 'feat/admin-planta', quem: 'Claude Code', especialista: null, camada: 'worker' }),
    passagem('velha0000000', RASTRO_MS + 60_000, { branch: 'feat/admin-remodelagem' }),
  ]));

  it('commit há menos de 20 min põe a nave para trabalhar na seção (indo, depois agindo)', () => {
    const [ac] = acoesDoGit(ps, AGORA, new Map(), DURACAO_DA_IDA);
    expect(ac).toMatchObject({ slug: 'git:iocus/admin/feat/admin-eventos', projeto: 'iocus', secao: 'admin', especialista: 'distilla', fase: 'indo' });
    const depois = acoesDoGit(ps, AGORA + DURACAO_DA_IDA, new Map([[ac.slug, ac]]), DURACAO_DA_IDA);
    expect(depois[0].fase).toBe('agindo');
    expect(acoesDoGit(ps, AGORA + AGORA_MS, new Map(), DURACAO_DA_IDA)).toEqual([]);
  });

  it('quem parou de commitar vai embora pela frota (partindo), e fica o rastro', () => {
    const [ac] = acoesDoGit(ps, AGORA, new Map(), DURACAO_DA_IDA);
    const mais = AGORA + AGORA_MS;
    const sai = acoesDaFrota({ agentes: [], projetos: [] }, new Map([[ac.slug, { ...ac, fase: 'agindo' as const }]]), mais);
    expect(sai.get(ac.slug)?.fase).toBe('partindo');
    expect(rastrosNaGalaxia(ps, mais).map((r) => r.run)).toContain('commit:agora0000000');
  });

  it('rastro: só os de menos de 12 h, fora quem trabalha agora, no máximo 4 por seção', () => {
    expect(rastrosNaGalaxia(ps, AGORA).map((r) => r.run)).toEqual(['commit:ha2h00000000']);
    const muitas = rastroDaSecao(secao(Array.from({ length: 7 }, (_, i) => passagem(`p${i}`.padEnd(12, '0'), (i + 1) * 3600_000, { branch: `b${i}` }))));
    expect(rastrosNaGalaxia(muitas, AGORA)).toHaveLength(RASTROS_POR_SECAO);
    expect(rastrosNaGalaxia(muitas, AGORA).every((r) => r.fase === 'rastro')).toBe(true);
  });

  it('o rastro não marca ninguém como partindo nem vira ação da frota', () => {
    const rastro = rastrosNaGalaxia(ps, AGORA)[0];
    const novo = acoesDaFrota({ agentes: [], projetos: [] }, new Map([[rastro.slug, rastro]]), AGORA);
    expect(novo.size).toBe(0);
  });

  it('o foco diz quem, quando e o que mudou', () => {
    const t = textoDaPassagem(ps[1], AGORA);
    expect(t).toContain('Claude Code esteve aqui há 2 h (reconstruiu)');
    expect(t).toContain('Telas: /parties/crm');
    expect(t).toContain('3 commits, 5 arquivos');
    expect(t).toContain('Branch feat/admin-planta');
    expect(textoDaPassagem(ps[0], AGORA)).toMatch(/^Distilla: reconstruindo agora/);
    expect(haQuanto(90_000)).toBe('agora');
    expect(haQuanto(26 * 3600_000)).toBe('há 1 dia');
  });
});
