// Chat por projeto: pastas na lista e o projeto como contexto da mensagem (o Chat mostra só o pedido).
import { describe, expect, it } from 'vitest';
import { pastasDasConversas } from '../../features/chat/components/ChatThreadList';
import { mapearConversaDaLista, mensagemDoProjeto } from '../../features/chat/lib/chat-api';
import { textoVisivel } from '../../lib/foco-do-vega';
import type { ChatThread } from '../../features/chat/types';

const conversa = (id: string, updatedAt: string, project?: string): ChatThread => ({
  id,
  title: id,
  createdAt: updatedAt,
  updatedAt,
  messageCount: 1,
  status: 'active',
  project,
});

describe('Chat: pastas por projeto', () => {
  it('"Geral" primeiro, depois as pastas pela conversa mais recente, com o nome do projeto', () => {
    const pastas = pastasDasConversas(
      [conversa('a', '2026-10-28T10:00:00Z'), conversa('b', '2026-10-28T11:00:00Z', 'k2con'), conversa('c', '2026-10-28T12:00:00Z', 'iocus'), conversa('d', '2026-10-28T09:00:00Z', 'k2con')],
      [{ slug: 'k2con', nome: 'K2CON', tipo: 'client' }],
    );
    expect(pastas.map((p) => p.nome)).toEqual(['Geral', 'iocus', 'K2CON']);
    expect(pastas[2].conversas.map((t) => t.id)).toEqual(['b', 'd']);
    expect(pastas[0].conversas.map((t) => t.id)).toEqual(['a']);
  });

  it('a lista da API traz o projeto da conversa', () => {
    expect(mapearConversaDaLista({ id: 'x', title: 'T', project: 'k2con', created_at: 'a' }).project).toBe('k2con');
    expect(mapearConversaDaLista({ id: 'y', title: 'T', created_at: 'a' }).project).toBeUndefined();
  });

  it('a mensagem leva o projeto ao Vega e o Chat mostra só o pedido', () => {
    const m = mensagemDoProjeto('  O que está atrasado?  ', { slug: 'k2con', nome: 'K2CON' });
    expect(m.startsWith('[Contexto do painel] Conversa do projeto K2CON (slug k2con).')).toBe(true);
    expect(textoVisivel(m)).toBe('O que está atrasado?');
  });
});
