'use client';

// O Vega flutuante (pedido do Gabriel, 2026-10-28): em todas as telas do painel, um botão com o monograma vivo
// abre uma conversa com o Vega já sabendo onde o Gabriel está (tela, seção) e o que está aberto (o negócio da
// gaveta do CRM, o cliente da página…). O Vega responde ali mesmo e age direto no card aberto com as ferramentas.
// É a mesma conversa do Chat (POST /chat/threads/{id}/messages); "Abrir no Chat" leva para ela.

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { itemDaRota, secaoDaRota } from '@painel/ui';
import { VegaMarca, useVega } from '@painel/vega';
import { ExternalLink, Plus, Send, Volume2, VolumeX, X } from 'lucide-react';
import { criarConversa, enviarMensagem, lerConversa } from '../../features/chat/lib/chat-api';
import { executarTurno } from '../../features/chat/lib/turno';
import { SafeMarkdown } from '../../features/chat/lib/safe-markdown';
import { EVENTO_PEDIR_AO_VEGA, montarMensagemComContexto, textoVisivel, useFocoAtual } from '../../lib/foco-do-vega';
import { definirSons, sonsLigados, tocarSom } from '../../lib/sons';
import { mensagemDeErro } from '../../lib/http';
import estilos from './vega-flutuante.module.css';

const CHAVE_DA_CONVERSA = 'sintetica:vega-flutuante:conversa';

interface Mensagem {
  id: string;
  papel: 'user' | 'assistant' | 'aviso';
  texto: string;
}

function sugestoes(temFoco: boolean, tipo?: string): string[] {
  if (temFoco) {
    return [
      `Atualize este ${tipo?.toLowerCase() ?? 'card'} com o que você souber`,
      'Crie uma tarefa para o próximo passo disto',
      'Pesquise esta empresa e grave o que achar',
    ];
  }
  return ['Resuma esta tela para mim', 'O que precisa da minha atenção aqui?', 'Quais são os próximos passos desta área?'];
}

export function VegaFlutuante({ rota }: { rota: string }) {
  const vega = useVega();
  const foco = useFocoAtual();
  const [aberto, setAberto] = useState(false);
  const [conversa, setConversa] = useState<string | null>(null);
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [texto, setTexto] = useState('');
  const [rodando, setRodando] = useState(false);
  const [som, setSom] = useState(true);
  const controle = useRef<AbortController | null>(null);
  const fim = useRef<HTMLDivElement | null>(null);

  const item = itemDaRota(rota);
  const secao = secaoDaRota(rota);
  const tela = item?.label ?? 'Painel';

  useEffect(() => {
    setSom(sonsLigados());
    const aoMudar = () => setSom(sonsLigados());
    window.addEventListener('sintetica:sons-mudaram', aoMudar);
    try {
      setConversa(sessionStorage.getItem(CHAVE_DA_CONVERSA));
    } catch {
      // sem armazenamento: começa conversa nova
    }
    return () => window.removeEventListener('sintetica:sons-mudaram', aoMudar);
  }, []);

  // Ao abrir com conversa guardada, traz o histórico dela.
  useEffect(() => {
    if (!aberto || !conversa || mensagens.length > 0) return;
    const c = new AbortController();
    lerConversa(conversa, c.signal)
      .then((r) =>
        setMensagens(
          r.messages
            .filter((m) => m.role === 'user' || m.role === 'assistant')
            .map((m) => ({ id: m.id, papel: m.role as 'user' | 'assistant', texto: m.role === 'user' ? textoVisivel(m.content) : m.content })),
        ),
      )
      .catch(() => undefined);
    return () => c.abort();
  }, [aberto, conversa, mensagens.length]);

  useEffect(() => {
    fim.current?.scrollIntoView({ block: 'end' });
  }, [mensagens, aberto]);

  useEffect(() => () => controle.current?.abort(), []);

  // Botões das telas (ex.: "Mandar para o Cursor" numa tarefa sem packet) abrem o Vega e já mandam o pedido.
  const enviarAtual = useRef<(pedido: string) => void>(() => undefined);
  useEffect(() => {
    const aoPedir = (e: Event) => {
      const pedido = (e as CustomEvent<string>).detail;
      if (!pedido) return;
      setAberto(true);
      enviarAtual.current(pedido);
    };
    window.addEventListener(EVENTO_PEDIR_AO_VEGA, aoPedir);
    return () => window.removeEventListener(EVENTO_PEDIR_AO_VEGA, aoPedir);
  }, []);

  function alternar() {
    setAberto((a) => !a);
  }

  function novaConversa() {
    tocarSom('moeda');
    controle.current?.abort();
    setConversa(null);
    setMensagens([]);
    try {
      sessionStorage.removeItem(CHAVE_DA_CONVERSA);
    } catch {
      // nada guardado
    }
  }

  async function enviar(pedido: string) {
    const limpo = pedido.trim();
    if (!limpo || rodando) return;
    setTexto('');
    setRodando(true);
    tocarSom('enviar');
    vega.sinalizar('pensando', null);
    const idDaResposta = `r-${Date.now()}`;
    setMensagens((m) => [...m, { id: `u-${Date.now()}`, papel: 'user', texto: limpo }, { id: idDaResposta, papel: 'assistant', texto: '' }]);
    const c = new AbortController();
    controle.current = c;
    let erro: string | null = null;
    let agiu = false;
    try {
      let id = conversa;
      if (!id) {
        id = (await criarConversa(`Vega · ${foco ? `${foco.tipo}: ${foco.titulo}` : tela}`)).id;
        setConversa(id);
        try {
          sessionStorage.setItem(CHAVE_DA_CONVERSA, id);
        } catch {
          // segue sem guardar
        }
      }
      const mensagem = montarMensagemComContexto(limpo, { rota, tela, secao: secao?.label }, foco);
      const desfecho = await executarTurno(
        (sinal) => enviarMensagem(id!, mensagem, sinal),
        (ev) => {
          if (ev.tipo === 'texto') {
            setMensagens((m) => m.map((x) => (x.id === idDaResposta ? { ...x, texto: x.texto + ev.texto } : x)));
          } else if (ev.tipo === 'tool_call') {
            agiu = true;
            vega.sinalizar('roteando', 1200);
          } else if (ev.tipo === 'confirmacao') {
            setMensagens((m) => [...m, { id: `c-${ev.actionId}`, papel: 'aviso', texto: `O Vega quer confirmar: ${ev.summary}. Abra no Chat para aprovar.` }]);
          } else if (ev.tipo === 'erro') {
            erro = ev.message;
          }
        },
        c.signal,
      );
      if (desfecho.tipo === 'falha_http') erro = mensagemDeErro(desfecho.erro);
      if (desfecho.tipo === 'queda') erro = 'A conexão caiu no meio da resposta. O que o Vega gravou fica na conversa do Chat.';
    } catch (e) {
      erro = mensagemDeErro(e);
    } finally {
      setRodando(false);
      vega.limpar('pensando');
      controle.current = null;
    }
    if (erro) {
      setMensagens((m) => [...m.filter((x) => !(x.id === idDaResposta && !x.texto)), { id: `e-${Date.now()}`, papel: 'aviso', texto: erro! }]);
      vega.sinalizar('erro', 2500);
      tocarSom('erro');
    } else {
      vega.sinalizar('concluido', 1600);
      tocarSom(agiu ? 'powerup' : 'resposta');
    }
  }

  enviarAtual.current = (pedido) => void enviar(pedido);

  const contexto = foco ? `${tela} · ${foco.tipo}: ${foco.titulo}` : secao && secao.label !== tela ? `${secao.label} · ${tela}` : tela;

  return (
    <div className={estilos.raiz} data-sem-som>
      {aberto ? (
        <section className={estilos.painel} role="dialog" aria-label="Conversa rápida com o Vega">
          <header className={estilos.topo}>
            <VegaMarca modo="monograma" estado={vega.estado} tamanho={30} decorativo brilho={false} />
            <div className={estilos.topoTexto}>
              <p className={estilos.nome}>Vega</p>
              <p className={estilos.contexto} title={contexto}>
                {contexto}
              </p>
            </div>
            <button
              type="button"
              className={estilos.icone}
              onClick={() => {
                definirSons(!som);
                if (!som) tocarSom('sucesso');
              }}
              aria-pressed={som}
              aria-label={som ? 'Desligar os sons da plataforma' : 'Ligar os sons da plataforma'}
              title={som ? 'Sons ligados' : 'Sons desligados'}
            >
              {som ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
            <button type="button" className={estilos.icone} onClick={novaConversa} aria-label="Nova conversa" title="Nova conversa">
              <Plus size={16} />
            </button>
            <button type="button" className={estilos.icone} onClick={alternar} aria-label="Fechar o Vega">
              <X size={16} />
            </button>
          </header>

          <div className={estilos.mensagens} aria-live="polite">
            {mensagens.length === 0 ? (
              <div className={estilos.boasVindas}>
                <p>
                  Estou vendo <strong>{contexto}</strong>. Peça qualquer coisa do painel ou mande eu agir {foco ? 'neste card' : 'nesta tela'}.
                </p>
                <div className={estilos.sugestoes}>
                  {sugestoes(!!foco, foco?.tipo).map((s) => (
                    <button key={s} type="button" className={estilos.sugestao} onClick={() => void enviar(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              mensagens.map((m) =>
                m.papel === 'assistant' ? (
                  <div key={m.id} className={estilos.doVega}>
                    {m.texto ? <SafeMarkdown content={m.texto} /> : <span className={estilos.digitando}>Vega pensando…</span>}
                  </div>
                ) : (
                  <div key={m.id} className={m.papel === 'user' ? estilos.doGabriel : estilos.aviso}>
                    {m.texto}
                  </div>
                ),
              )
            )}
            <div ref={fim} />
          </div>

          <form
            className={estilos.envio}
            onSubmit={(e) => {
              e.preventDefault();
              void enviar(texto);
            }}
          >
            <textarea
              className={estilos.campo}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void enviar(texto);
                }
              }}
              placeholder={foco ? `Peça ao Vega sobre este ${foco.tipo.toLowerCase()}…` : `Peça ao Vega sobre ${tela}…`}
              rows={2}
              aria-label="Mensagem para o Vega"
            />
            <button type="submit" className={estilos.enviar} disabled={rodando || !texto.trim()} aria-label="Enviar ao Vega">
              <Send size={16} />
            </button>
          </form>
          {conversa ? (
            <Link href="/chat" className={estilos.noChat}>
              <ExternalLink size={12} aria-hidden="true" /> Abrir esta conversa no Chat
            </Link>
          ) : null}
        </section>
      ) : null}

      <button
        type="button"
        className={`${estilos.botao} ${rodando ? estilos.botaoPensando : ''}`}
        onClick={() => {
          tocarSom(aberto ? 'fechar' : 'abrir');
          alternar();
        }}
        aria-expanded={aberto}
        aria-label={aberto ? 'Fechar o Vega' : `Falar com o Vega sobre ${contexto}`}
      >
        <VegaMarca modo="monograma" estado={vega.estado} tamanho={34} decorativo />
        {!aberto && foco ? <span className={estilos.ponto} aria-hidden="true" /> : null}
      </button>
    </div>
  );
}
