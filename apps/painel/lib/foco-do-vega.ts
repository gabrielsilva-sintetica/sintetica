'use client';

// O que está aberto na tela agora, para o Vega flutuante saber "sobre o que" o Gabriel está falando.
// Cada tela registra o seu foco com `useFocoDoVega` (ex.: o negócio aberto na gaveta do CRM, o cliente da página);
// a mensagem ao Vega leva a tela atual, o foco e o pedido (`montarMensagemComContexto`, testada).

import { useEffect, useSyncExternalStore } from 'react';

export interface FocoDoVega {
  /** O que é (aparece no chip do Vega): "Negócio", "Cliente", "Tarefa"… */
  tipo: string;
  /** Nome curto do que está aberto. */
  titulo: string;
  /** Identificadores e dados para o Vega agir direto (id, slug, etapa…). Só texto curto; nunca segredo. */
  dados: Record<string, string | number | null | undefined>;
}

export interface ContextoDaTela {
  rota: string;
  tela: string;
  secao?: string;
}

let foco: FocoDoVega | null = null;
const ouvintes = new Set<() => void>();

function avisar() {
  ouvintes.forEach((f) => f());
}

export function definirFoco(novo: FocoDoVega | null) {
  foco = novo;
  avisar();
}

function assinar(f: () => void) {
  ouvintes.add(f);
  return () => ouvintes.delete(f);
}

export function useFocoAtual(): FocoDoVega | null {
  return useSyncExternalStore(assinar, () => foco, () => null);
}

/** A tela diz ao Vega o que está aberto; ao fechar ou sair da tela, o foco some. */
export function useFocoDoVega(novo: FocoDoVega | null) {
  const chave = novo ? JSON.stringify(novo) : '';
  useEffect(() => {
    if (!novo) return;
    definirFoco(novo);
    return () => {
      if (foco && JSON.stringify(foco) === chave) definirFoco(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave]);
}

/** Mensagem que vai ao Vega: o pedido do Gabriel com o contexto da tela e do que está aberto. */
export function montarMensagemComContexto(texto: string, tela: ContextoDaTela, f: FocoDoVega | null, porVoz = false): string {
  const linhas = [`[Contexto do painel] Tela: ${tela.tela}${tela.secao ? ` (seção ${tela.secao})` : ''}, rota ${tela.rota}.`];
  if (f) {
    const dados = Object.entries(f.dados)
      .filter(([, v]) => v !== null && v !== undefined && v !== '')
      .map(([k, v]) => `${k}=${v}`)
      .join(', ');
    if (f.tipo === 'Agente') {
      linhas.push(`Conversa focada no agente "${f.titulo}"${dados ? ` (${dados})` : ''}.`);
      linhas.push(
        `Tudo o que for para ele vai com falar_com_agente (agent=${f.dados.agent_slug ?? '?'}), escrito completo: ele não vê esta conversa. Responda você mesmo só quando o pedido for para você (o que ele fez, resumo); leia antes ver_conversa_com_agente.`,
      );
    } else {
      linhas.push(`Aberto na tela: ${f.tipo} "${f.titulo}"${dados ? ` (${dados})` : ''}.`);
      linhas.push('Se o pedido for sobre "isto", "este card" ou "aqui", é sobre o que está aberto: aja direto nele com as ferramentas, sem pedir confirmação.');
    }
  }
  if (porVoz) {
    linhas.push(
      'Conversa por voz: a resposta é lida em voz alta. Fale como numa ligação, curto (até 3 frases), natural, sem listas, tabelas, títulos nem markdown; termine com uma pergunta quando fizer sentido.',
    );
  }
  linhas.push('', texto.trim());
  return linhas.join('\n');
}

/** Na conversa, a mensagem do Gabriel aparece sem o bloco de contexto que foi junto para o Vega. */
export function textoVisivel(conteudo: string): string {
  if (!conteudo.startsWith('[Contexto do painel]')) return conteudo;
  const corte = conteudo.indexOf('\n\n');
  return corte >= 0 ? conteudo.slice(corte + 2) : conteudo;
}

/** Evento que abre o Vega flutuante e já manda um pedido (botões de ação que precisam do Vega, ex.: montar packet). */
export const EVENTO_PEDIR_AO_VEGA = 'sintetica:vega-pedir';

export function pedirAoVega(texto: string) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<string>(EVENTO_PEDIR_AO_VEGA, { detail: texto }));
}

/** Agente da frota do Grok em foco (D1): o clique num agente abre uma conversa do Vega que fala com ele. */
export interface AgenteEmFoco {
  slug: string;
  nome: string;
  tipo: string;
  papel: string | null;
  onde: string | null;
  ref: string | null;
  bot: { slug: string; nome: string } | null;
  projeto: { slug: string; nome: string } | null;
}

/** Evento que abre o Vega flutuante numa conversa nova focada num agente da frota. */
export const EVENTO_FALAR_COM_AGENTE = 'sintetica:vega-agente';

export function falarComAgente(agente: AgenteEmFoco) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<AgenteEmFoco>(EVENTO_FALAR_COM_AGENTE, { detail: agente }));
}

/** O foco que vai em cada mensagem de uma conversa focada num agente. */
export function focoDoAgente(a: AgenteEmFoco): FocoDoVega {
  return {
    tipo: 'Agente',
    titulo: a.nome,
    dados: {
      agent_slug: a.slug,
      tipo: a.tipo,
      papel: a.papel,
      onde: a.onde,
      ref: a.ref,
      bot: a.bot ? `${a.bot.nome} (${a.bot.slug})` : a.tipo === 'grok_bot' ? 'ele mesmo' : null,
      projeto: a.projeto?.slug,
    },
  };
}

/** Evento que só abre o Vega flutuante (sem pedido nem foco), por exemplo no clique no sol da galáxia. */
export const EVENTO_ABRIR_VEGA = 'sintetica:vega-abrir';

export function abrirVega() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(EVENTO_ABRIR_VEGA));
}

/**
 * Conversa por voz com o Vega sobre algo da tela (pedido do Gabriel, 2026-10-30: "conversa bem natural por voz com o
 * agente sobre as interações e o comercial"). Abre o Vega flutuante numa conversa nova, presa a este foco mesmo que a
 * tela mude; o Vega lê cada resposta em voz alta e o microfone reabre sozinho quando ele termina de falar, até o
 * Gabriel encerrar ou ficar em silêncio. `abertura` é o primeiro pedido (vai junto com o contexto).
 */
export interface ConversaPorVoz {
  foco: FocoDoVega;
  abertura?: string;
}

export const EVENTO_CONVERSAR_POR_VOZ = 'sintetica:vega-voz';

export function conversarPorVoz(pedido: ConversaPorVoz) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<ConversaPorVoz>(EVENTO_CONVERSAR_POR_VOZ, { detail: pedido }));
}
