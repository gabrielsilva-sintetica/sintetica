// Créditos da API: leitura da resposta, aviso de saldo e permissão no menu.
import { describe, expect, it } from 'vitest';
import { itemVisivel, NAV_ITEMS } from '@painel/ui';
import { avisoDoSaldo, dolares, mapearResumo, type Resumo } from '../../features/creditos/api';
import { mapearUsuario } from '../../lib/usuario';

const base: Resumo = {
  alertaSaldoUsd: 10, alertaDias: 3, recargas: [], totalCarregadoUsd: 0, primeiraRecarga: null, gastoDesdeUsd: 0,
  saldoUsd: null, mediaDiariaUsd: 0, diasRestantes: null, gastoHojeUsd: 0, gastoMesUsd: 0, porDia: [], porFinalidade: [], porModelo: [], porConta: [],
};

describe('créditos da API', () => {
  it('lê a resposta da API e ignora o que vier torto', () => {
    const r = mapearResumo({
      config: { alerta_saldo_usd: 15, alerta_dias: 2.5 },
      recargas: [{ id: 'a1', valor_usd: 50, carregado_em: '2026-11-01', nota: 'auto', por: 'Fernando' }, { sem: 'id' }, 7],
      total_carregado_usd: 50, primeira_recarga: '2026-11-01', gasto_desde_primeira_usd: 12.5, saldo_estimado_usd: 37.5,
      media_diaria_7d_usd: 2.5, dias_restantes: 15, gasto_hoje_usd: 1.2, gasto_mes_usd: 30,
      por_dia: [{ dia: '2026-11-01', usd: 1.2 }, 'x'], por_finalidade: [{ nome: 'chat', usd: 5, chamadas: 9 }], por_modelo: [], por_conta: [{ nome: 'vega', usd: 4, chamadas: 7 }, { sem: 'nome' }],
    });
    expect(r.alertaSaldoUsd).toBe(15);
    expect(r.recargas).toEqual([{ id: 'a1', valorUsd: 50, data: '2026-11-01', nota: 'auto', por: 'Fernando' }]);
    expect(r.saldoUsd).toBe(37.5);
    expect(r.porDia).toEqual([{ dia: '2026-11-01', usd: 1.2 }]);
    expect(r.porFinalidade[0]).toEqual({ nome: 'chat', usd: 5, chamadas: 9 });
    expect(r.porConta[0]).toEqual({ nome: 'vega', usd: 4, chamadas: 7 });
    expect(mapearResumo(null).porConta).toEqual([]);
    expect(mapearResumo(null).saldoUsd).toBeNull();
    expect(mapearResumo(null).alertaDias).toBe(3);
  });

  it('o aviso sobe de nível conforme o saldo e os dias de crédito', () => {
    expect(avisoDoSaldo(base).nivel).toBe('sem-recarga');
    expect(avisoDoSaldo({ ...base, saldoUsd: 0 }).nivel).toBe('acabando');
    expect(avisoDoSaldo({ ...base, saldoUsd: 8, diasRestantes: 40 }).nivel).toBe('acabando');
    expect(avisoDoSaldo({ ...base, saldoUsd: 50, diasRestantes: 2 }).nivel).toBe('acabando');
    expect(avisoDoSaldo({ ...base, saldoUsd: 50, diasRestantes: 8 }).nivel).toBe('atencao');
    expect(avisoDoSaldo({ ...base, saldoUsd: 50, diasRestantes: 30 }).nivel).toBe('ok');
    expect(avisoDoSaldo({ ...base, saldoUsd: 50, diasRestantes: null }).nivel).toBe('ok');
    expect(dolares(1234.5)).toBe('US$ 1234,50');
  });

  it('o item do menu aparece só para o admin e para quem tem acesso (e some no foco CRM)', () => {
    const item = NAV_ITEMS.find((i) => i.id === 'creditos')!;
    expect(item.href).toBe('/creditos');
    expect(itemVisivel(item, null)).toBe(false);
    expect(itemVisivel(item, { admin: false })).toBe(false);
    expect(itemVisivel(item, { admin: false, creditos: true })).toBe(true);
    expect(itemVisivel(item, { admin: true })).toBe(true);
    expect(itemVisivel(item, { admin: false, creditos: true, foco: 'crm' })).toBe(false);
  });

  it('o usuário atual traz a permissão de créditos', () => {
    expect(mapearUsuario({ id: 'u1', username: 'Fernando', role: 'operator', creditos: true })?.creditos).toBe(true);
    expect(mapearUsuario({ id: 'u2', username: 'Bruno Sabino', role: 'operator' })?.creditos).toBe(false);
  });
});
