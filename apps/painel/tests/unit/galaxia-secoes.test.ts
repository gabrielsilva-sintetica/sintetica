// Seções dos projetos como bases na superfície (galáxia viva, frente 2): dado do repositório → posição com porquê, sem
// sorteio (critério em features/agentes/frota/POSICOES.md, "Seções dos projetos").
import { describe, expect, it } from 'vitest';
import { mapearFrota } from '../../features/agentes/frota/frota-api';
import { montarGalaxia, secoesNoPlaneta } from '../../features/agentes/frota/galaxia';
import { buscarNaGalaxia, corposDoSistema } from '../../features/agentes/frota/busca-galaxia';

const secao = (projeto: string, slug: string, name: string, kind: string, extra: Record<string, unknown> = {}) => ({
  project: { slug: projeto, name: projeto }, slug, name, kind, status: 'active', porque: `${slug} no repositório.`, source_kind: 'repo', ...extra,
});

function frota() {
  return mapearFrota({
    items: [
      { slug: 'grok-task-giver', kind: 'grok_bot', name: 'Task Giver', role: 'task_giver', status: 'online' },
      {
        slug: 'distilla-admin', kind: 'claude_code', name: 'Distilla no Admin', role: 'hosted', camada: 'gerente', status: 'busy',
        parent: { slug: 'grok-task-giver', name: 'Task Giver', role: 'task_giver' }, project: { slug: 'iocus', name: 'IOCUS' },
        section: { slug: 'admin', name: 'Admin', kind: 'admin' }, current_run: { state: 'working', section: 'admin' },
      },
    ],
    projects: [
      { slug: 'iocus', name: 'IOCUS', kind: 'client' },
      { slug: 'k2con', name: 'K2CON', kind: 'client' },
    ],
    sections: [
      secao('iocus', 'admin', 'Admin', 'admin', { commits_30d: 63, files: 374, commits: 243 }),
      secao('iocus', 'app', 'App e WebApp', 'app', { commits_30d: 86, files: 324, commits: 373 }),
      secao('iocus', 'site', 'Site', 'site', { commits_30d: 11, files: 135, commits: 25 }),
      secao('iocus', 'velho', 'Velho', 'module', { status: 'archived' }),
      secao('k2con', 'sistema-de-parcerias', 'Sistema de Parcerias', 'portal', { commits_30d: 27, files: 187 }),
      secao('k2con', 'marketing', 'Marketing', 'module', { status: 'planned', source_kind: 'context' }),
    ],
  });
}

describe('seções dos projetos na galáxia', () => {
  it('lê as seções e a seção do agente da API', () => {
    const f = frota();
    expect(f.secoes).toHaveLength(6);
    const d = f.agentes.find((a) => a.slug === 'distilla-admin')!;
    expect(d.secaoDoProjeto?.slug).toBe('admin');
    expect(d.execucao?.secao).toBe('admin');
  });

  it('IOCUS com Admin, App e WebApp e Site; K2CON com o Sistema de Parcerias; arquivada fica de fora', () => {
    const s = montarGalaxia(frota())[0]!;
    const iocus = s.planetas.find((p) => p.chave === 'iocus')!;
    const k2con = s.planetas.find((p) => p.chave === 'k2con')!;
    expect(iocus.secoes!.map((b) => b.s.slug).sort()).toEqual(['admin', 'app', 'site']);
    expect(k2con.secoes!.map((b) => b.s.slug)).toContain('sistema-de-parcerias');
    expect(iocus.secoes!.find((b) => b.s.slug === 'admin')!.corpo).toBe('secoes/iocus--admin');
  });

  it('a maior seção é o núcleo; as outras no anel por tipo; a forma vem do tamanho; obra na borda', () => {
    const f = frota();
    const lista = secoesNoPlaneta('iocus', f.secoes!, f.agentes, 80);
    const de = (slug: string) => lista.find((b) => b.s.slug === slug)!;
    const raio = (b: { x: number; y: number }) => Math.hypot(b.x, b.y);
    expect(de('admin').escala).toBe('regiao');
    expect(raio(de('admin'))).toBeCloseTo(0);
    expect(de('app').escala).toBe('cidade');
    expect(de('site').escala).toBe('complexo');
    // app vem antes de site na ordem dos tipos: começa no alto
    expect(de('app').x).toBeCloseTo(0);
    expect(de('app').y).toBeLessThan(0);
    expect(de('site').y).toBeGreaterThan(0);
    for (const b of lista) expect(raio(b) + b.tamanho / 2).toBeLessThanOrEqual(40 * 0.97);
    const k = secoesNoPlaneta('k2con', f.secoes!, [], 80);
    expect(k.find((b) => b.s.slug === 'sistema-de-parcerias')!.escala).toBe('regiao');
    const mkt = k.find((b) => b.s.slug === 'marketing')!;
    expect(mkt.escala).toBe('obra');
    expect(raio(mkt)).toBeCloseTo(0.84 * 40);
    expect(mkt.porque).toMatch(/borda/);
  });

  it('marca a seção onde o agente trabalha', () => {
    const s = montarGalaxia(frota())[0]!;
    const admin = s.planetas.find((p) => p.chave === 'iocus')!.secoes!.find((b) => b.s.slug === 'admin')!;
    expect(admin.ativo).toBe(true);
    expect(admin.agentes).toEqual(['distilla-admin']);
  });

  it('é determinístico e todo corpo tem porquê', () => {
    const a = JSON.stringify(montarGalaxia(frota())[0]!.planetas.map((p) => p.secoes));
    const b = JSON.stringify(montarGalaxia(frota())[0]!.planetas.map((p) => p.secoes));
    expect(a).toBe(b);
    for (const p of montarGalaxia(frota())[0]!.planetas) for (const sc of p.secoes ?? []) expect(sc.porque.length).toBeGreaterThan(20);
  });

  it('API antiga sem seções: planetas sem bases', () => {
    const f = mapearFrota({ items: [], projects: [{ slug: 'iocus', name: 'IOCUS', kind: 'client' }] });
    expect(montarGalaxia(f)[0]!.planetas.find((p) => p.chave === 'iocus')!.secoes).toEqual([]);
  });

  it('a busca acha as seções, pelo nome e pelo projeto, e leva à base delas', () => {
    const s = montarGalaxia(frota())[0]!;
    const corpos = corposDoSistema(s);
    expect(corpos.filter((c) => c.tipo === 'secao')).toHaveLength(5);
    const admin = buscarNaGalaxia(corpos, 'admin').find((c) => c.tipo === 'secao')!;
    expect(admin.secao).toEqual({ corpo: 'secoes/iocus--admin', projeto: 'iocus' });
    const planeta = s.planetas.find((p) => p.chave === 'iocus')!;
    const base = planeta.secoes!.find((b) => b.s.slug === 'admin')!;
    expect(admin.x).toBeCloseTo(planeta.x + base.x);
    expect(admin.y).toBeCloseTo(planeta.y + base.y);
    expect(admin.foco).toBe('iocus');
    // pelo nome do projeto: o sub carrega "em IOCUS"
    expect(buscarNaGalaxia(corpos, 'parcerias')[0]!.secao?.corpo).toBe('secoes/k2con--sistema-de-parcerias');
    expect(buscarNaGalaxia(corpos, 'site').some((c) => c.secao?.corpo === 'secoes/iocus--site')).toBe(true);
  });
});
