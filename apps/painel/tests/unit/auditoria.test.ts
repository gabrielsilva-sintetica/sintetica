// Menu por perfil (Auditoria só ao admin; o comercial vê o CRM) e os mapeadores da tela Auditoria.
import { describe, expect, it } from 'vitest';
import { NAV_ITEMS, inicioDoPerfil, itemVisivel, itensDaSecao } from '@painel/ui';
import { aparelhoDo, haQuanto, mapearAcao, mapearUsuarioDoPainel } from '../../features/auditoria/api';
import { mapearUsuario } from '../../lib/usuario';

const ids = (perfil: Parameters<typeof itemVisivel>[1]) => NAV_ITEMS.filter((i) => itemVisivel(i, perfil)).map((i) => i.id);

describe('menu por perfil', () => {
  it('Auditoria só aparece para o admin', () => {
    expect(ids({ admin: true })).toContain('auditoria');
    expect(ids({ admin: false })).not.toContain('auditoria');
    expect(ids(null)).not.toContain('auditoria');
  });

  it('o comercial (foco CRM) vê Comercial, CRM, Carteira e Conversa e abre na carta comercial', () => {
    expect(ids({ admin: false, foco: 'crm' }).sort()).toEqual(['chat', 'clientes', 'comercial', 'crm', 'guia']);
    expect(itensDaSecao('operacao', { admin: false, foco: 'crm' })).toEqual([]);
    expect(inicioDoPerfil({ admin: false, foco: 'crm' })).toBe('/clientes/comercial');
    expect(inicioDoPerfil({ admin: true })).toBe('/');
  });
});

describe('mapeadores da Auditoria', () => {
  it('lê o usuário atual e os usuários do painel', () => {
    const u = mapearUsuario({ id: 'u1', username: 'Bruno Sabino', role: 'operator', focus: 'crm', vega: { limit_day_usd: 5, limit_month_usd: null, spent_day_usd: 1.2, spent_month_usd: 3 } });
    expect(u).toEqual({ id: 'u1', username: 'Bruno Sabino', admin: false, foco: 'crm', avatar: null, titulo: null, creditos: false, vega: { limiteDia: 5, limiteMes: null, gastoDia: 1.2, gastoMes: 3 } });
    expect(mapearUsuario({ id: 'u2', username: 'Fernando', role: 'operator', avatar: 'data:image/webp;base64,AAAA' })?.avatar).toBe('data:image/webp;base64,AAAA');
    const p = mapearUsuarioDoPainel({ id: 'u1', username: 'gabriel', role: 'admin', online: true, user_agent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0) Safari/605.1', sessions: 2, actions_today: 7, vega: {} });
    expect(p?.admin).toBe(true);
    expect(p?.aparelho).toBe('Safari · iPhone');
    expect(p?.vega.gastoDia).toBe(0);
    expect(mapearAcao({ id: 3, ts: '2026-10-29T01:00:00Z', username: 'gabriel', kind: 'crm', summary: 'Moveu um negócio', status: 200 })?.tipo).toBe('crm');
  });

  it('aparelho e tempo relativo', () => {
    expect(aparelhoDo('Mozilla/5.0 (Windows NT 10.0; Win64) AppleWebKit Chrome/130 Safari/537')).toBe('Chrome · Windows');
    expect(aparelhoDo('Mozilla/5.0 (Linux; Android 15) Chrome/130 Safari/537')).toBe('Chrome · Tablet Android');
    expect(aparelhoDo(null)).toBeNull();
    const agora = Date.parse('2026-10-29T12:00:00Z');
    expect(haQuanto('2026-10-29T11:59:30Z', agora)).toBe('agora');
    expect(haQuanto('2026-10-29T11:30:00Z', agora)).toBe('há 30 min');
    expect(haQuanto('2026-10-29T09:00:00Z', agora)).toBe('há 3 h');
    expect(haQuanto(null, agora)).toBe('nunca');
  });
});
