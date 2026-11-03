// Anexos do chat do Vega: o corpo da mensagem leva anexos e opções só quando existem, e a conversa reaberta mostra os
// anexos gravados pela painel-api.
import { describe, expect, it } from 'vitest';
import { anexosDoConteudo, opcoesParaAApi, tamanhoLegivel, OPCOES_PADRAO } from '../../features/chat/lib/anexos';
import { mapearConversaCompleta } from '../../features/chat/lib/chat-api';

describe('anexos do chat', () => {
  it('opções padrão não vão no corpo; as ligadas vão com os nomes da API', () => {
    expect(opcoesParaAApi(OPCOES_PADRAO)).toBeUndefined();
    expect(opcoesParaAApi(undefined)).toBeUndefined();
    expect(opcoesParaAApi({ web: true, codigo: false, esforco: 'auto', agente: 'vega' })).toEqual({ web: true });
    expect(opcoesParaAApi({ web: false, codigo: true, esforco: 'max', agente: 'vega' })).toEqual({ codigo: true, esforco: 'max' });
    expect(opcoesParaAApi({ web: false, codigo: false, esforco: 'auto', agente: 'vega-gerenciado' })).toEqual({ agente: 'vega-gerenciado' });
  });

  it('lê os anexos gravados no content da mensagem', () => {
    const conteudo = [
      { type: 'text', text: 'Veja o anexo.' },
      { type: 'attachment', url: 'https://s/a.pdf', nome: 'a.pdf', tipo: 'application/pdf', tamanho: 2048 },
      { type: 'outra' },
    ];
    expect(anexosDoConteudo(conteudo)).toEqual([{ url: 'https://s/a.pdf', nome: 'a.pdf', tipo: 'application/pdf', tamanho: 2048 }]);
    const conversa = mapearConversaCompleta({
      id: 't1',
      title: 'x',
      messages: [{ id: 'm1', role: 'user', content: conteudo, created_at: '2026-10-30T19:00:00Z' }],
    });
    expect(conversa.messages[0]?.anexos?.[0]?.nome).toBe('a.pdf');
    expect(conversa.messages[0]?.content).toBe('Veja o anexo.');
  });

  it('tamanho legível', () => {
    expect(tamanhoLegivel(900)).toBe('900 B');
    expect(tamanhoLegivel(2048)).toBe('2 KB');
    expect(tamanhoLegivel(5 * 1024 * 1024)).toBe('5.0 MB');
  });
});
