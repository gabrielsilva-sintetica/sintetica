'use client';

// O Vega flutuante (pedido do Gabriel, 2026-10-28): em todas as telas do painel, um botão com o monograma vivo
// abre uma conversa com o Vega já sabendo onde o Gabriel está (tela, seção) e o que está aberto (o negócio da
// gaveta do CRM, o cliente da página…). O Vega responde ali mesmo e age direto no card aberto com as ferramentas.
// É a mesma conversa do Chat (POST /chat/threads/{id}/messages); "Abrir no Chat" leva para ela.
// Frota do Grok (D1): o clique num agente (tela Agentes, constelação ou lista por projeto) abre aqui uma conversa nova
// focada nele. O Vega manda tudo ao agente pelo Grok Bot que o hospeda, e as respostas do agente aparecem na conversa
// assim que chegam (canal ao vivo `agent_message`, com uma busca a cada 6 s de reserva).
// Voz (2026-10-29): microfone no campo (ditado pt-BR; ao parar, envia ou deixa no campo, pela preferência), "Ouvir"
// em cada resposta e, no topo, a leitura em voz alta de toda resposta que chegar.
// Conversa por voz (2026-10-30): "Conversar com o Vega" num cliente ou numa nave da carta comercial abre uma conversa
// nova presa àquele foco; o Vega fala cada resposta e o microfone reabre sozinho quando ele termina, e fecha no
// silêncio (o turno vai sozinho). Encerrar, ou ficar calado, volta ao normal.
// Anexos (2026-10-30): clipe, colar e arrastar como no Chat (mesmo hook); as opções (web, código, esforço) são as
// lembradas no compositor do Chat.

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Seletor, itemDaRota, secaoDaRota } from '@painel/ui';
import { VegaMarca, useVega } from '@painel/vega';
import { ArrowUpRight, AudioLines, ExternalLink, Paperclip, Plus, Send, Volume2, VolumeX, X } from 'lucide-react';
import { criarConversa, enviarMensagem, lerConversa } from '../../features/chat/lib/chat-api';
import { executarTurno } from '../../features/chat/lib/turno';
import { criarAgrupador } from '../../features/chat/lib/agrupar';
import { gravarOpcoes, lerOpcoes, opcoesSaoPadrao, type AgenteDoChat, type ExtrasDaMensagem } from '../../features/chat/lib/anexos';
import { OPCOES_DE_AGENTE } from '../../features/chat/components/ChatComposer';
import { ChipsDeAnexos, colarArquivos, useAnexosDoCampo, useSoltarArquivos } from '../../features/chat/components/AnexosDoCampo';
import { SafeMarkdown } from '../../features/chat/lib/safe-markdown';
import {
  EVENTO_ABRIR_VEGA,
  EVENTO_CONVERSAR_POR_VOZ,
  EVENTO_FALAR_COM_AGENTE,
  EVENTO_PEDIR_AO_VEGA,
  type AgenteEmFoco,
  type ConversaPorVoz,
  type FocoDoVega,
  focoDoAgente,
  montarMensagemComContexto,
  textoVisivel,
  useFocoAtual,
} from '../../lib/foco-do-vega';
import { FUNCAO_DO_PAPEL, buscarMensagensDaConversa, linkDoRef, type MensagemDoAgente } from '../../features/agentes/frota/frota-api';
import { useLiveStream } from '../../lib/use-live-stream';
import { LogoDoAgente } from './LogoDoAgente';
import { definirSons, sonsLigados, tocarSom } from '../../lib/sons';
import { mensagemDeErro } from '../../lib/http';
import { juntarTexto, useDitado } from '../../lib/use-ditado';
import { aoMudarFala, falar, lerPreferenciasDeVoz, pararDeFalar } from '../../lib/voz';
import { BotaoDoMicrofone, BotaoLerTudo, BotaoOuvir, ErroDoDitado, FaixaDoDitado, useFalando, usePreferenciasDeVoz } from '../voz/Voz';
import estilos from './vega-flutuante.module.css';

const CHAVE_DA_CONVERSA = 'sintetica:vega-flutuante:conversa';
const CHAVE_DO_AGENTE = 'sintetica:vega-flutuante:agente';
const BUSCA_DO_AGENTE_MS = 6000;
/** Silêncio que fecha a fala do Gabriel na conversa por voz (o turno vai sozinho). */
const SILENCIO_DA_CONVERSA_MS = 1500;

interface Mensagem {
  id: string;
  papel: 'user' | 'assistant' | 'aviso' | 'agente';
  texto: string;
  /** só nas mensagens da frota: true = resposta do agente; false = o que foi mandado a ele */
  volta?: boolean;
  autor?: string;
  estado?: string | null;
}

const ESTADO_DO_ENVIO: Record<string, string> = {
  pending: 'na fila do bot',
  delivered: 'o bot pegou',
  acked: 'em andamento',
  done: 'feito',
  failed: 'falhou',
  expired: 'expirou',
};

/** Mensagens da frota que ainda não estão na conversa (pelo id), na ordem em que chegaram. */
export function incorporarDoAgente(atuais: Mensagem[], doAgente: MensagemDoAgente[]): Mensagem[] {
  const ja = new Map(atuais.map((m, i) => [m.id, i]));
  const saida = [...atuais];
  for (const m of [...doAgente].sort((a, b) => a.seq - b.seq)) {
    const id = `ag-${m.id}`;
    const nova: Mensagem = { id, papel: 'agente', texto: m.texto, volta: m.volta, autor: m.foco ?? m.autor, estado: m.estadoDoComando };
    const i = ja.get(id);
    if (i === undefined) saida.push(nova);
    else saida[i] = nova; // atualiza o estado do envio (na fila → feito)
  }
  return saida;
}

function sugestoesDoAgente(a: AgenteEmFoco): string[] {
  if (a.tipo === 'grok_bot') return ['O que você está fazendo agora?', 'Mande o estado de cada agente seu', 'Liste o que falta para terminar'];
  return [`Pergunte ao ${a.nome.split('·')[0].trim()} em que ponto está`, 'Peça o resultado dos testes', 'Peça um resumo do que mudou'];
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
  // quem responde (Vega ou VEGA gerenciado): o mesmo do Chat, lembrado neste navegador
  const [quemResponde, setQuemResponde] = useState<AgenteDoChat>('vega');
  useEffect(() => setQuemResponde(lerOpcoes().agente), []);
  const [rodando, setRodando] = useState(false);
  const anexosDoCampo = useAnexosDoCampo();
  const soltar = useSoltarArquivos(anexosDoCampo.adicionar);
  const arquivoRef = useRef<HTMLInputElement | null>(null);
  const [som, setSom] = useState(true);
  const [agente, setAgente] = useState<AgenteEmFoco | null>(null);
  // conversa por voz: o foco fica preso mesmo que a tela mude; `vozAtiva` liga o vaivém fala ↔ microfone
  const [focoFixo, setFocoFixo] = useState<FocoDoVega | null>(null);
  const [vozAtiva, setVozAtiva] = useState(false);
  const vozAtivaRef = useRef(false);
  vozAtivaRef.current = vozAtiva;
  const esperandoFimDaFala = useRef(false);
  const focoEfetivo = focoFixo ?? foco;
  const controle = useRef<AbortController | null>(null);
  const fim = useRef<HTMLDivElement | null>(null);
  const voz = usePreferenciasDeVoz();
  const falandoId = useFalando();
  // O que já estava escrito quando o microfone abriu; o ditado entra depois dele.
  const antesDoDitado = useRef('');
  const ditado = useDitado({
    aoParcial: (dito) => setTexto(juntarTexto(antesDoDitado.current, dito)),
    aoTerminar: (dito) => {
      const tudo = juntarTexto(antesDoDitado.current, dito);
      if (vozAtivaRef.current) {
        // na conversa por voz o turno vai sempre; silêncio sem nada dito encerra a conversa por voz
        if (dito) enviarAtual.current(tudo);
        else setVozAtiva(false);
        return;
      }
      if (dito && voz.enviarAoParar) enviarAtual.current(tudo);
      else setTexto(tudo);
    },
    fimPorSilencioMs: vozAtiva ? SILENCIO_DA_CONVERSA_MS : undefined,
  });
  const microfone = {
    ...ditado,
    iniciar: async () => {
      antesDoDitado.current = texto;
      await ditado.iniciar();
    },
  };

  const iniciarMicrofone = useRef(microfone.iniciar);
  iniciarMicrofone.current = microfone.iniciar;
  const estadoDoDitado = useRef(ditado.estado);
  estadoDoDitado.current = ditado.estado;
  const rodandoRef = useRef(rodando);
  rodandoRef.current = rodando;

  // conversa por voz: quando o Vega acaba de falar a resposta, o microfone reabre sozinho
  useEffect(
    () =>
      aoMudarFala((id) => {
        if (id !== null || !esperandoFimDaFala.current) return;
        esperandoFimDaFala.current = false;
        if (vozAtivaRef.current && !rodandoRef.current && estadoDoDitado.current === 'parado') {
          window.setTimeout(() => {
            if (vozAtivaRef.current && estadoDoDitado.current === 'parado') void iniciarMicrofone.current();
          }, 250);
        }
      }),
    [],
  );

  function encerrarVoz() {
    setVozAtiva(false);
    esperandoFimDaFala.current = false;
    pararDeFalar();
    if (ditado.estado === 'ouvindo') ditado.parar();
  }

  const item = itemDaRota(rota);
  const secao = secaoDaRota(rota);
  const tela = item?.label ?? 'Painel';

  useEffect(() => {
    setSom(sonsLigados());
    const aoMudar = () => setSom(sonsLigados());
    window.addEventListener('sintetica:sons-mudaram', aoMudar);
    try {
      setConversa(sessionStorage.getItem(CHAVE_DA_CONVERSA));
      const guardado = sessionStorage.getItem(CHAVE_DO_AGENTE);
      if (guardado) setAgente(JSON.parse(guardado) as AgenteEmFoco);
    } catch {
      // sem armazenamento: começa conversa nova
    }
    return () => window.removeEventListener('sintetica:sons-mudaram', aoMudar);
  }, []);

  // Ao abrir com conversa guardada, traz o histórico dela.
  useEffect(() => {
    if (!aberto || !conversa || mensagens.length > 0) return;
    const c = new AbortController();
    Promise.all([lerConversa(conversa, c.signal), agente ? buscarMensagensDaConversa(conversa, c.signal).catch(() => []) : Promise.resolve([])])
      .then(([r, doAgente]) => {
        // a conversa com o Vega e a ida e volta com o agente, na ordem do tempo
        const doVega = r.messages
          .filter((m) => m.role === 'user' || m.role === 'assistant')
          .map((m) => ({ em: m.timestamp, m: { id: m.id, papel: m.role as 'user' | 'assistant', texto: m.role === 'user' ? textoVisivel(m.content) : m.content } as Mensagem }));
        const daFrota = doAgente.map((x) => ({ em: x.em, m: incorporarDoAgente([], [x])[0]! }));
        setMensagens([...doVega, ...daFrota].sort((a, b) => Date.parse(a.em) - Date.parse(b.em)).map((x) => x.m));
      })
      .catch(() => undefined);
    return () => c.abort();
  }, [aberto, conversa, mensagens.length, agente]);

  // Conversa focada num agente: as respostas dele entram assim que chegam.
  const buscarDoAgente = useRef<() => void>(() => undefined);
  buscarDoAgente.current = () => {
    if (!agente || !conversa) return;
    buscarMensagensDaConversa(conversa)
      .then((lista) => {
        setMensagens((m) => {
          const antes = m.filter((x) => x.papel === 'agente' && x.volta).length;
          const depois = incorporarDoAgente(m, lista);
          if (depois.filter((x) => x.papel === 'agente' && x.volta).length > antes) tocarSom('resposta');
          return depois;
        });
      })
      .catch(() => undefined);
  };
  useLiveStream({
    enabled: !!agente && !!conversa,
    maxEvents: 1,
    onEvent: (e) => {
      const d = e.data as { thread_id?: string } | undefined;
      if (e.type === 'agent_message' && d?.thread_id === conversa) buscarDoAgente.current();
    },
  });
  useEffect(() => {
    if (!aberto || !agente || !conversa) return;
    const t = window.setInterval(() => buscarDoAgente.current(), BUSCA_DO_AGENTE_MS);
    return () => window.clearInterval(t);
  }, [aberto, agente, conversa]);

  // rola só a caixa das mensagens (scrollIntoView rolava também a página atrás do painel)
  useEffect(() => {
    const caixa = fim.current?.parentElement;
    if (caixa) caixa.scrollTop = caixa.scrollHeight;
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
    // Clique num agente da frota: conversa nova, focada nele.
    const aoFalar = (e: Event) => {
      const a = (e as CustomEvent<AgenteEmFoco>).detail;
      if (!a?.slug) return;
      controle.current?.abort();
      setAgente(a);
      setConversa(null);
      setMensagens([]);
      setAberto(true);
      tocarSom('abrir');
      try {
        sessionStorage.removeItem(CHAVE_DA_CONVERSA);
        sessionStorage.setItem(CHAVE_DO_AGENTE, JSON.stringify(a));
      } catch {
        // segue sem guardar
      }
    };
    const aoAbrir = () => setAberto(true);
    // "Conversar com o Vega" (cliente, nave da carta comercial): conversa nova presa ao foco, por voz
    const aoConversar = (e: Event) => {
      const pedido = (e as CustomEvent<ConversaPorVoz>).detail;
      if (!pedido?.foco) return;
      controle.current?.abort();
      setAgente(null);
      setConversa(null);
      setMensagens([]);
      setFocoFixo(pedido.foco);
      setVozAtiva(true);
      vozAtivaRef.current = true;
      setAberto(true);
      tocarSom('abrir');
      try {
        sessionStorage.removeItem(CHAVE_DA_CONVERSA);
        sessionStorage.removeItem(CHAVE_DO_AGENTE);
      } catch {
        // segue sem guardar
      }
      // com abertura, o Vega fala primeiro (e o microfone abre quando ele terminar); sem ela, já começa ouvindo
      if (pedido.abertura) window.setTimeout(() => enviarAtual.current(pedido.abertura!), 60);
      else void iniciarMicrofone.current();
    };
    window.addEventListener(EVENTO_PEDIR_AO_VEGA, aoPedir);
    window.addEventListener(EVENTO_CONVERSAR_POR_VOZ, aoConversar);
    window.addEventListener(EVENTO_FALAR_COM_AGENTE, aoFalar);
    window.addEventListener(EVENTO_ABRIR_VEGA, aoAbrir);
    return () => {
      window.removeEventListener(EVENTO_PEDIR_AO_VEGA, aoPedir);
      window.removeEventListener(EVENTO_CONVERSAR_POR_VOZ, aoConversar);
      window.removeEventListener(EVENTO_FALAR_COM_AGENTE, aoFalar);
      window.removeEventListener(EVENTO_ABRIR_VEGA, aoAbrir);
    };
  }, []);

  function alternar() {
    setAberto((a) => !a);
  }

  function novaConversa() {
    tocarSom('moeda');
    controle.current?.abort();
    setConversa(null);
    setMensagens([]);
    setAgente(null);
    setFocoFixo(null);
    encerrarVoz();
    try {
      sessionStorage.removeItem(CHAVE_DA_CONVERSA);
      sessionStorage.removeItem(CHAVE_DO_AGENTE);
    } catch {
      // nada guardado
    }
  }

  async function enviar(pedido: string) {
    const enviados = anexosDoCampo.subindoAgora() ? [] : anexosDoCampo.enviados();
    // só anexo: o pedido vira "veja o anexo" (o mesmo texto que a painel-api grava)
    const limpo = pedido.trim() || (enviados.length === 1 ? 'Veja o anexo.' : enviados.length ? 'Veja os anexos.' : '');
    if (!limpo || rodando || anexosDoCampo.subindoAgora()) {
      if (limpo) setTexto(limpo); // o Vega ainda responde: o ditado fica no campo
      return;
    }
    if (ditado.estado === 'ouvindo') ditado.parar();
    setTexto('');
    setRodando(true);
    tocarSom('enviar');
    vega.sinalizar('pensando', null);
    const idDaResposta = `r-${Date.now()}`;
    const opcoes = lerOpcoes();
    const extras: ExtrasDaMensagem | undefined =
      enviados.length || !opcoesSaoPadrao(opcoes)
        ? { ...(enviados.length ? { anexos: enviados } : {}), ...(opcoesSaoPadrao(opcoes) ? {} : { opcoes }) }
        : undefined;
    anexosDoCampo.limpar();
    const comAnexos = enviados.length ? `${limpo}
Anexos: ${enviados.map((a) => a.nome).join(', ')}` : limpo;
    setMensagens((m) => [...m, { id: `u-${Date.now()}`, papel: 'user', texto: comAnexos }, { id: idDaResposta, papel: 'assistant', texto: '' }]);
    const c = new AbortController();
    controle.current = c;
    let erro: string | null = null;
    let agiu = false;
    let resposta = '';
    try {
      let id = conversa;
      if (!id) {
        id = agente
          ? (await criarConversa(`Agente: ${agente.nome}`, agente.projeto?.slug, agente.slug)).id
          : (await criarConversa(`Vega · ${focoEfetivo ? `${focoEfetivo.tipo}: ${focoEfetivo.titulo}` : tela}`)).id;
        setConversa(id);
        try {
          sessionStorage.setItem(CHAVE_DA_CONVERSA, id);
        } catch {
          // segue sem guardar
        }
      }
      const mensagem = montarMensagemComContexto(limpo, { rota, tela, secao: secao?.label }, agente ? focoDoAgente(agente) : focoEfetivo, vozAtivaRef.current);
      // O texto chega em rajada: a tela do Vega atualiza no máximo a cada 100 ms, com tudo o que já chegou.
      const mostrarResposta = criarAgrupador(() => {
        const inteira = resposta;
        setMensagens((m) => m.map((x) => (x.id === idDaResposta ? { ...x, texto: inteira } : x)));
      }, 100);
      const desfecho = await executarTurno(
        (sinal) => enviarMensagem(id!, mensagem, sinal, 'chat', extras),
        (ev) => {
          if (ev.tipo === 'texto') {
            resposta += ev.texto;
            mostrarResposta.pedir();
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
      mostrarResposta.descarregar();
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
      if (agente) buscarDoAgente.current();
      if (vozAtivaRef.current && resposta.trim()) {
        // conversa por voz: fala a resposta e, quando acabar, o microfone reabre (sem voz no navegador, reabre já)
        esperandoFimDaFala.current = true;
        window.setTimeout(() => {
          if (!falar(idDaResposta, resposta)) {
            esperandoFimDaFala.current = false;
            if (vozAtivaRef.current) void iniciarMicrofone.current();
          }
        }, 250);
      } else if (lerPreferenciasDeVoz().lerTudo && resposta.trim()) window.setTimeout(() => falar(idDaResposta, resposta), 350);
    }
  }

  enviarAtual.current = (pedido) => void enviar(pedido);

  const contexto = agente
    ? // a logo diz a ferramenta; aqui vai por onde a mensagem passa (ou o que o bot faz) e o projeto
      [agente.bot ? `via ${agente.bot.nome}` : agente.papel ? FUNCAO_DO_PAPEL[agente.papel] : null, agente.projeto?.nome].filter(Boolean).join(' · ') || 'Agente da frota'
    : focoFixo
      ? `${vozAtiva ? 'Por voz' : 'Conversa'} · ${focoFixo.tipo}: ${focoFixo.titulo}`
      : foco
      ? `${tela} · ${foco.tipo}: ${foco.titulo}`
      : secao && secao.label !== tela
        ? `${secao.label} · ${tela}`
        : tela;
  const linkDoAgente = agente ? linkDoRef(agente.ref) : null;

  return (
    <div className={estilos.raiz} data-sem-som>
      {aberto ? (
        <section className={estilos.painel} role="dialog" aria-label="Conversa rápida com o Vega">
          <header className={`${estilos.topo} ${agente ? estilos.topoAgente : ''}`}>
            {agente ? (
              <span className={estilos.marcaDoAgente} aria-hidden="true">
                <VegaMarca modo="monograma" estado={vega.estado} tamanho={26} decorativo brilho={false} />
                <span className={estilos.iconeDoAgente}>
                  <LogoDoAgente tipo={agente.tipo} tamanho={12} />
                </span>
              </span>
            ) : (
              <VegaMarca modo="monograma" estado={vega.estado} tamanho={30} decorativo brilho={false} />
            )}
            <div className={estilos.topoTexto}>
              <p className={`${estilos.nome} ${agente ? estilos.nomeDoAgente : ''}`} title={agente ? `Vega falando com ${agente.nome}` : undefined}>
                {agente ? agente.nome : 'Vega'}
              </p>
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
            <BotaoLerTudo ligado={voz.lerTudo} compacto className={estilos.icone} />
            {linkDoAgente ? (
              <a className={estilos.icone} href={linkDoAgente} target="_blank" rel="noreferrer" aria-label={`Abrir ${agente?.nome} onde ele roda`} title="Abrir onde ele roda">
                <ArrowUpRight size={16} />
              </a>
            ) : null}
            <button type="button" className={estilos.icone} onClick={novaConversa} aria-label="Nova conversa" title={agente ? 'Sair do foco e começar conversa nova' : 'Nova conversa'}>
              <Plus size={16} />
            </button>
            <button type="button" className={estilos.icone} onClick={alternar} aria-label="Fechar o Vega">
              <X size={16} />
            </button>
          </header>

          <div className={estilos.mensagens} aria-live="polite">
            {mensagens.length === 0 ? (
              <div className={estilos.boasVindas}>
                {agente ? (
                  <p>
                    Esta conversa fala com <strong>{agente.nome}</strong>
                    {agente.bot ? <> pelo Grok Bot <strong>{agente.bot.nome}</strong></> : null}. O que você pedir para ele eu levo, e a
                    resposta dele aparece aqui.
                  </p>
                ) : (
                  <p>
                    {focoFixo ? (
                      <>
                        Conversa sobre <strong>{focoFixo.titulo}</strong>.{' '}
                        {vozAtiva ? 'Pode falar: eu respondo em voz alta e volto a ouvir quando terminar.' : 'Peça o que quiser sobre ele.'}
                      </>
                    ) : (
                      <>
                        Estou vendo <strong>{contexto}</strong>. Peça qualquer coisa do painel ou mande eu agir {foco ? 'neste card' : 'nesta tela'}.
                      </>
                    )}
                  </p>
                )}
                <div className={estilos.sugestoes}>
                  {(agente ? sugestoesDoAgente(agente) : sugestoes(!!focoEfetivo, focoEfetivo?.tipo)).map((s) => (
                    <button key={s} type="button" className={estilos.sugestao} onClick={() => void enviar(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              mensagens.map((m) =>
                m.papel === 'agente' ? (
                  m.volta ? (
                    <div key={m.id} className={estilos.doAgente}>
                      <span className={estilos.autorDoAgente}>
                        <LogoDoAgente tipo={agente?.tipo ?? 'grok_bot'} tamanho={12} /> {agente && m.autor === agente.slug ? agente.nome : m.autor}
                      </span>
                      <SafeMarkdown content={m.texto} />
                    </div>
                  ) : (
                    <div key={m.id} className={estilos.envioAoAgente} title={m.texto}>
                      <span aria-hidden="true">↗</span> Levado a {agente && m.autor === agente.slug ? agente.nome : m.autor}
                      {m.estado ? <em> · {ESTADO_DO_ENVIO[m.estado] ?? m.estado}</em> : null}
                    </div>
                  )
                ) : m.papel === 'assistant' ? (
                  <div key={m.id} className={estilos.doVega}>
                    {m.texto ? <SafeMarkdown content={m.texto} /> : <span className={estilos.digitando}>Vega pensando…</span>}
                    {m.texto && !(rodando && m.id === mensagens[mensagens.length - 1]?.id) ? (
                      <div className={estilos.ouvirResposta}>
                        <BotaoOuvir id={m.id} texto={m.texto} falandoId={falandoId} />
                      </div>
                    ) : null}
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

          {vozAtiva ? (
            <div className={estilos.conversaPorVoz} role="status">
              <AudioLines size={14} aria-hidden="true" />
              <span>
                {ditado.estado === 'ouvindo' ? 'Ouvindo você…' : rodando ? 'O Vega está pensando…' : falandoId ? 'O Vega está falando…' : 'Conversa por voz'}
              </span>
              <button type="button" className={estilos.encerrarVoz} onClick={encerrarVoz}>
                Encerrar voz
              </button>
            </div>
          ) : null}
          {ditado.estado !== 'parado' || ditado.erro ? (
            <div className={estilos.faixaDaVoz}>
              <FaixaDoDitado estado={ditado.estado} niveis={ditado.niveis} enviarAoParar={voz.enviarAoParar} />
              {ditado.estado === 'parado' ? <ErroDoDitado erro={ditado.erro} /> : null}
            </div>
          ) : null}
          <ChipsDeAnexos anexos={anexosDoCampo.anexos} aoRemover={anexosDoCampo.remover} />
          {agente ? null : (
            <div className={estilos.quemResponde}>
              <Seletor
                variante="filtro"
                valor={quemResponde}
                opcoes={OPCOES_DE_AGENTE}
                aoMudar={(v) => {
                  const a = v as AgenteDoChat;
                  setQuemResponde(a);
                  gravarOpcoes({ ...lerOpcoes(), agente: a });
                }}
                disabled={rodando}
                rotulo="Quem responde"
                data-testid="vega-flutuante-agente"
              />
            </div>
          )}
          <form
            className={estilos.envio}
            data-arrastando={soltar.arrastando || undefined}
            {...soltar.props}
            onSubmit={(e) => {
              e.preventDefault();
              void enviar(texto);
            }}
          >
            <input
              ref={arquivoRef}
              type="file"
              multiple
              hidden
              onChange={(e) => {
                if (e.target.files) anexosDoCampo.adicionar(e.target.files);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              className={estilos.anexar}
              onClick={() => arquivoRef.current?.click()}
              disabled={anexosDoCampo.cheio}
              aria-label="Anexar arquivos (imagem, PDF, texto, código, planilha, documento; até 50 MB cada)"
              title="Anexar (também dá para arrastar ou colar)"
            >
              <Paperclip size={16} />
            </button>
            <textarea
              className={estilos.campo}
              value={texto}
              onPaste={(e) => colarArquivos(e, anexosDoCampo.adicionar)}
              onChange={(e) => setTexto(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void enviar(texto);
                }
              }}
              placeholder={ditado.estado === 'ouvindo' ? 'Pode falar…' : agente ? `Fale com ${agente.nome}…` : focoEfetivo ? `Peça ao Vega sobre este ${focoEfetivo.tipo.toLowerCase()}…` : `Peça ao Vega sobre ${tela}…`}
              rows={2}
              aria-label="Mensagem para o Vega"
            />
            <BotaoDoMicrofone ditado={microfone} />
            <button
              type="submit"
              className={estilos.enviar}
              disabled={rodando || anexosDoCampo.subindo || (!texto.trim() && !anexosDoCampo.prontos)}
              aria-label={anexosDoCampo.subindo ? 'Esperando os anexos subirem' : 'Enviar ao Vega'}
            >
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
        {!aberto && (focoEfetivo || agente) ? <span className={estilos.ponto} aria-hidden="true" /> : null}
      </button>
    </div>
  );
}
