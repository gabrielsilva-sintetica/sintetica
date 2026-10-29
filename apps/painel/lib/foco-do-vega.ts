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
export function montarMensagemComContexto(texto: string, tela: ContextoDaTela, f: FocoDoVega | null): string {
  const linhas = [`[Contexto do painel] Tela: ${tela.tela}${tela.secao ? ` (seção ${tela.secao})` : ''}, rota ${tela.rota}.`];
  if (f) {
    const dados = Object.entries(f.dados)
      .filter(([, v]) => v !== null && v !== undefined && v !== '')
      .map(([k, v]) => `${k}=${v}`)
      .join(', ');
    linhas.push(`Aberto na tela: ${f.tipo} "${f.titulo}"${dados ? ` (${dados})` : ''}.`);
    linhas.push('Se o pedido for sobre "isto", "este card" ou "aqui", é sobre o que está aberto: aja direto nele com as ferramentas, sem pedir confirmação.');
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
