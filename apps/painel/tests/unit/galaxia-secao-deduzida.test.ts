// Execução sem marca de seção (de antes da marcação): a seção sai da branch e do resumo, só quando não há dúvida.
import { describe, expect, it } from 'vitest';
import { mapearFrota, secaoPelaPista, type SecaoDoProjeto } from '../../features/agentes/frota/frota-api';

const sec = (slug: string, nome: string, pastas: string[] = [], projeto = 'iocus'): SecaoDoProjeto => ({
  projeto, slug, nome, tipo: 'module', estado: 'active', resumo: null, porque: '', origem: 'repo', pastas, arquivos: 1, commits: 1,
  commits30d: 0, ultimoCommit: null, agentes: 0, agentesTrabalhando: 0, deploy: [], execucoesAbertas: 0, ultimasExecucoes: [],
});
const IOCUS = [sec('admin', 'Admin', ['admin']), sec('admin-apk', 'Admin no Android', ['admin-apk']), sec('app', 'App e WebApp', ['app']), sec('site', 'Site', ['site'])];
const K2CON = [sec('sistema-de-parcerias', 'Sistema de Parcerias', ['apps/parceiros', 'services/parceiros-api'], 'k2con'), sec('portal', 'Portal K2CON', ['apps/portal'], 'k2con')];

describe('seção pela pista', () => {
  it('acha pela branch, pelo nome e pela pasta', () => {
    expect(secaoPelaPista(['claude/iocus-admin-filtros'], IOCUS)).toBe('admin');
    expect(secaoPelaPista([null, 'Corrigindo o Site do IOCUS'], IOCUS)).toBe('site');
    expect(secaoPelaPista(['vps/k2con-parceiros-login'], K2CON)).toBe('sistema-de-parcerias');
    expect(secaoPelaPista(['', 'Ajuste no Sistema de Parcerias'], K2CON)).toBe('sistema-de-parcerias');
  });
  it('a chave dentro de outra não conta ("admin" dentro de "admin-apk")', () => {
    expect(secaoPelaPista(['iocus/admin-apk-build'], IOCUS)).toBe('admin-apk');
  });
  it('só palavra inteira; dúvida ou nada = sem seção', () => {
    expect(secaoPelaPista(['claude/administrativo'], IOCUS)).toBeNull();
    expect(secaoPelaPista(['iocus-site-e-app'], IOCUS)).toBeNull();
    expect(secaoPelaPista([null, null], IOCUS)).toBeNull();
  });
  it('a frota marca a execução sem seção e respeita a marcada', () => {
    const f = mapearFrota({
      items: [
        { slug: 'a', kind: 'claude_code', name: 'A', status: 'busy', project: { slug: 'iocus', name: 'IOCUS' }, current_run: { id: 'r1', state: 'working', branch: 'claude/iocus-admin-x' } },
        { slug: 'b', kind: 'claude_code', name: 'B', status: 'busy', project: { slug: 'iocus', name: 'IOCUS' }, current_run: { id: 'r2', state: 'working', branch: 'claude/iocus-admin-x', section: 'site' } },
        { slug: 'c', kind: 'claude_code', name: 'C', status: 'busy', project: { slug: 'k2con', name: 'K2CON' }, current_run: { id: 'r3', state: 'working', branch: 'claude/admin' } },
      ],
      projects: [],
      sections: [
        { project: { slug: 'iocus' }, slug: 'admin', name: 'Admin', kind: 'admin', status: 'active', porque: 'x', repo_paths: ['admin'] },
        { project: { slug: 'iocus' }, slug: 'site', name: 'Site', kind: 'site', status: 'active', porque: 'x', repo_paths: ['site'] },
      ],
    });
    const [a, b, c] = f.agentes;
    expect(a.execucao).toMatchObject({ secao: 'admin', secaoDeduzida: true });
    expect(b.execucao).toMatchObject({ secao: 'site' });
    expect(b.execucao?.secaoDeduzida).toBeUndefined();
    expect(c.execucao?.secao).toBeNull();
  });
});
