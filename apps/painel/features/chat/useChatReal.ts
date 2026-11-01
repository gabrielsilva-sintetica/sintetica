'use client';

// Chat ligado ao sistema de verdade: conversas, histórico, envio com SSE, aprovar/recusar, retomada após queda.
// Nada de dado de exemplo: falha vira estado de erro com "tentar de novo". A demonstração mora em ./demo e só é
// carregada quando a chave de demonstração está ligada.
import { criarAgrupador } from './lib/agrupar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { isAbort, mensagemDeErro } from '@/lib/http';
import type { Atividade, AvisoDoChat, Carga, ChatMessage, ChatThread, PacketPreview, UsageMetrics } from './types';
import {
  criarConversa,
  decidirAcao,
  enviarMensagem,
  lerConversa,
  lerPacket,
  listarConversas,
  mensagemDoProjeto,
} from './lib/chat-api';
import { ATIVIDADE_VAZIA, codigoDePacketDe, detalheDaAcao, novoTurno, reduzirTurno, statusDaConfirmacao, type EventoChat, type Turno } from './lib/eventos';
import { executarTurno, servidorGravouSoOUsuario, servidorJaGravou } from './lib/turno';
import type { ExtrasDaMensagem } from './lib/anexos';

interface Antes {
  textoEnviado?: string;
  ocorrenciasDoTexto: number;
  ultimoAssistente: string;
}

const esperar = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
const agora = () => new Date().toISOString();

const ultimoTextoDoAssistente = (msgs: ChatMessage[]): string => {
  for (let i = msgs.length - 1; i >= 0; i -= 1) {
    if (msgs[i].role === 'assistant' && msgs[i].content.trim() !== '') return msgs[i].content;
  }
  return '';
};

function usoInicial(gasto: number, ceilingUsd = 0): UsageMetrics {
  return {
    layer: 'manager',
    model: '',
    inputTokens: 0,
    outputTokens: 0,
    cacheCreationInputTokens: 0,
    cacheReadInputTokens: 0,
    costUsd: 0,
    threadSpentUsd: gasto,
    ceilingUsd,
  };
}

export function useChatReal(opcoes: { nomeDoProjeto?: (slug: string) => string | undefined } = {}) {
  const [threads, setThreads] = useState<ChatThread[]>([]);
  // Conversas e nomes de projeto lidos dentro dos callbacks sem recriá-los.
  const threadsRef = useRef<ChatThread[]>([]);
  threadsRef.current = threads;
  const nomeDoProjetoRef = useRef(opcoes.nomeDoProjeto);
  nomeDoProjetoRef.current = opcoes.nomeDoProjeto;
  const [conversas, setConversas] = useState<Carga>({ estado: 'carregando', erro: null });
  const [ativaId, setAtivaId] = useState<string | null>(null);
  const [mensagens, setMensagens] = useState<Record<string, ChatMessage[]>>({});
  const [historico, setHistorico] = useState<Record<string, Carga>>({});
  const [atividades, setAtividades] = useState<Record<string, Atividade>>({});
  const [usos, setUsos] = useState<Record<string, UsageMetrics>>({});
  const [transmitindo, setTransmitindo] = useState<Record<string, boolean>>({});
  const [aviso, setAviso] = useState<AvisoDoChat | null>(null);
  const [packet, setPacket] = useState<PacketPreview | null>(null);
  const [packetAberto, setPacketAberto] = useState(false);

  // Espelhos síncronos do estado (os callbacks assíncronos precisam do valor de agora, não do da renderização).
  const ativaRef = useRef<string | null>(null);
  const mensagensRef = useRef<Record<string, ChatMessage[]>>({});
  const transmitindoRef = useRef<Record<string, boolean>>({});
  const atividadesRef = useRef<Record<string, Atividade>>({});
  const tetoRef = useRef(0);
  const controles = useRef(new Map<string, AbortController>());
  /** Criação de conversa em andamento: um envio logo depois do clique em "Nova Conversa" espera por ela. */
  const criando = useRef<Promise<string | null> | null>(null);
  const contador = useRef(0);
  const vivo = useRef(true);

  ativaRef.current = ativaId;
  mensagensRef.current = mensagens;
  atividadesRef.current = atividades;

  // ------------------------------------------------------------ pequenos atualizadores
  const atualizarMensagens = useCallback((id: string, fn: (m: ChatMessage[]) => ChatMessage[]) => {
    setMensagens((prev) => {
      const novo = { ...prev, [id]: fn(prev[id] ?? []) };
      mensagensRef.current = novo;
      return novo;
    });
  }, []);

  const alterarMensagem = useCallback(
    (id: string, msgId: string, fn: (m: ChatMessage) => ChatMessage) =>
      atualizarMensagens(id, (lista) => lista.map((m) => (m.id === msgId ? fn(m) : m))),
    [atualizarMensagens],
  );

  const marcarTransmitindo = useCallback((id: string, valor: boolean) => {
    transmitindoRef.current = { ...transmitindoRef.current, [id]: valor };
    setTransmitindo(transmitindoRef.current);
  }, []);

  const marcarConversa = useCallback((id: string, parcial: Partial<ChatThread>) => {
    setThreads((prev) => prev.map((t) => (t.id === id ? { ...t, ...parcial } : t)));
  }, []);

  const registrarUso = useCallback((id: string, uso: UsageMetrics) => {
    if (uso.ceilingUsd > 0) tetoRef.current = uso.ceilingUsd;
    setUsos((prev) => ({ ...prev, [id]: uso }));
    marcarConversa(id, { spentUsd: uso.threadSpentUsd });
  }, [marcarConversa]);

  // ------------------------------------------------------------ conversas e histórico
  const carregarConversas = useCallback(async (silencioso = false): Promise<ChatThread[] | null> => {
    if (!silencioso) setConversas({ estado: 'carregando', erro: null });
    try {
      const lista = await listarConversas();
      if (!vivo.current) return null;
      setThreads((prev) => lista.map((t) => ({ ...t, spentUsd: prev.find((p) => p.id === t.id)?.spentUsd })));
      setConversas({ estado: 'pronto', erro: null });
      return lista;
    } catch (err) {
      if (!vivo.current || isAbort(err)) return null;
      if (!silencioso) setConversas({ estado: 'erro', erro: mensagemDeErro(err) });
      return null;
    }
  }, []);

  const aplicarServidor = useCallback(
    (id: string, c: Awaited<ReturnType<typeof lerConversa>>) => {
      atualizarMensagens(id, () => c.messages);
      setUsos((prev) => {
        const base = prev[id] ?? usoInicial(c.spentUsd, tetoRef.current);
        return { ...prev, [id]: { ...base, threadSpentUsd: c.spentUsd } };
      });
      marcarConversa(id, { spentUsd: c.spentUsd, status: c.thread.status, messageCount: c.messages.length, title: c.thread.title });
    },
    [atualizarMensagens, marcarConversa],
  );

  const carregarHistorico = useCallback(
    async (id: string) => {
      setHistorico((h) => ({ ...h, [id]: { estado: 'carregando', erro: null } }));
      try {
        const c = await lerConversa(id);
        if (!vivo.current) return;
        // Se um turno começou enquanto o histórico vinha, a mensagem em curso vale mais que o instantâneo.
        if (!transmitindoRef.current[id]) aplicarServidor(id, c);
        setHistorico((h) => ({ ...h, [id]: { estado: 'pronto', erro: null } }));
      } catch (err) {
        if (!vivo.current || isAbort(err)) return;
        setHistorico((h) => ({ ...h, [id]: { estado: 'erro', erro: mensagemDeErro(err) } }));
      }
    },
    [aplicarServidor],
  );

  const selecionar = useCallback(
    (id: string) => {
      setAtivaId(id);
      ativaRef.current = id;
      setAviso(null);
      if (!mensagensRef.current[id] && !transmitindoRef.current[id]) void carregarHistorico(id);
    },
    [carregarHistorico],
  );

  // Carga inicial: lista de conversas e a mais recente aberta.
  useEffect(() => {
    vivo.current = true;
    let cancelado = false;
    void carregarConversas().then((lista) => {
      if (cancelado || !lista || lista.length === 0 || ativaRef.current) return;
      selecionar(lista[0].id);
    });
    const ativos = controles.current;
    return () => {
      cancelado = true;
      vivo.current = false;
      ativos.forEach((c) => c.abort());
      ativos.clear();
    };
  }, [carregarConversas, selecionar]);

  const novaConversa = useCallback((projeto?: string): Promise<string | null> => {
    if (criando.current) return criando.current;
    const trabalho = (async (): Promise<string | null> => {
      try {
        const t = { ...(await criarConversa(undefined, projeto)), ...(projeto ? { project: projeto } : {}) };
        if (!vivo.current) return null;
        setThreads((prev) => [t, ...prev.filter((x) => x.id !== t.id)]);
        atualizarMensagens(t.id, () => []);
        setHistorico((h) => ({ ...h, [t.id]: { estado: 'pronto', erro: null } }));
        setAtivaId(t.id);
        ativaRef.current = t.id;
        setAviso(null);
        return t.id;
      } catch (err) {
        setAviso({ tipo: 'erro', texto: `Não consegui criar a conversa: ${mensagemDeErro(err)}`, tentarDeNovo: () => void novaConversa(projeto) });
        return null;
      } finally {
        criando.current = null;
      }
    })();
    criando.current = trabalho;
    return trabalho;
  }, [atualizarMensagens]);

  // ------------------------------------------------------------ retomada
  const recuperar = useCallback(
    async (id: string, antes: Antes, motivo: 'queda' | 'parada', tentativas = 12): Promise<boolean> => {
      setAviso({
        tipo: 'info',
        texto:
          motivo === 'parada'
            ? 'Resposta interrompida. Buscando o que o servidor gravou…'
            : 'A conexão caiu no meio da resposta. Buscando o que ficou gravado…',
      });
      let ultima: Awaited<ReturnType<typeof lerConversa>> | null = null;
      for (let i = 0; i < tentativas; i += 1) {
        try {
          const c = await lerConversa(id);
          if (!vivo.current) return false;
          ultima = c;
          if (servidorJaGravou(c.messages, antes)) break;
        } catch {
          /* a API pode estar voltando: tenta de novo */
        }
        await esperar(500);
      }
      if (!vivo.current) return false;
      const gravou = ultima && (servidorJaGravou(ultima.messages, antes) || servidorGravouSoOUsuario(ultima.messages, antes));
      if (!ultima || (!gravou && antes.textoEnviado !== undefined)) {
        setAviso({
          tipo: 'erro',
          texto: 'A conexão caiu e não consegui confirmar o que o servidor gravou.',
          tentarDeNovo: () => void recuperar(id, antes, motivo, tentativas),
        });
        return false;
      }
      if (motivo === 'queda' && !servidorJaGravou(ultima.messages, antes)) {
        // O servidor só gravou o pedido: o turno segue lá (o proxy da Vercel corta o ao vivo em 5 min; um polimento do
        // Distilla passa disso). A tela mantém o que já se viu (execuções, cartão do Distilla) e acompanha até a resposta.
        setAviso({ tipo: 'info', texto: 'A transmissão ao vivo caiu, mas o Vega segue trabalhando no servidor. A resposta aparece aqui quando terminar.' });
        void (async () => {
          for (let i = 0; i < 150 && vivo.current; i += 1) {
            await esperar(8000);
            try {
              const c = await lerConversa(id);
              if (!vivo.current) return;
              if (servidorJaGravou(c.messages, antes)) {
                aplicarServidor(id, c);
                setAviso({ tipo: 'info', texto: 'O Vega terminou: a resposta chegou do servidor.' });
                void carregarConversas(true);
                return;
              }
            } catch {
              /* a API pode estar voltando: tenta de novo */
            }
          }
        })();
        return true;
      }
      aplicarServidor(id, ultima);
      setAviso({
        tipo: 'info',
        texto:
          motivo === 'parada'
            ? 'Resposta interrompida. Mostrando o que o servidor gravou.'
            : 'A conexão caiu no meio da resposta. Mostrando o que o servidor gravou.',
      });
      return true;
    },
    [aplicarServidor, carregarConversas],
  );

  // ------------------------------------------------------------ turno (mensagem ou continuação depois do clique)
  const rodarTurno = useCallback(
    async (
      id: string,
      abrir: (s: AbortSignal) => Promise<ReadableStream<Uint8Array>>,
      ctx: { antes: Antes; usuarioMsgId?: string; reenviar?: () => void },
    ) => {
      const controle = new AbortController();
      controles.current.set(id, controle);
      const asstId = `local-asst-${++contador.current}`;
      marcarTransmitindo(id, true);
      atualizarMensagens(id, (l) => [
        ...l,
        { id: asstId, role: 'assistant', content: '', timestamp: agora(), layer: 'manager', status: 'streaming', toolCalls: [] },
      ]);

      let turno: Turno = novoTurno({ roteamento: atividadesRef.current[id]?.roteamento });
      const publicarAtividade = (t: Turno, pensando: boolean) =>
        setAtividades((prev) => ({
          ...prev,
          [id]: { layer: t.layer, model: t.model, effort: t.effort, delegated: t.delegated, pensando, tools: t.tools, subagentes: t.subagentes, roteamento: t.roteamento },
        }));
      publicarAtividade(turno, true);

      const sincronizarAgora = () => {
        const t = turno;
        alterarMensagem(id, asstId, (m) => ({
          ...m,
          content: t.texto,
          layer: t.layerDoTexto,
          toolCalls: t.tools,
          subagentes: t.subagentes,
          confirmation: t.confirmacao ?? m.confirmation,
        }));
        publicarAtividade(t, !t.fim && !t.erro);
        if (t.uso) registrarUso(id, t.uso);
        else if (t.fim) setUsos((prev) => (prev[id] ? { ...prev, [id]: { ...prev[id], threadSpentUsd: t.fim!.threadSpentUsd } } : prev));
      };

      // O texto chega em rajada: no máximo uma atualização a cada 100 ms. Tudo que não é texto atualiza na hora.
      const agrupador = criarAgrupador(sincronizarAgora, 100);
      const sincronizar = (ev?: EventoChat) => (ev?.tipo === 'texto' ? agrupador.pedir() : (agrupador.descarregar(), sincronizarAgora()));

      const aoEvento = (ev: EventoChat) => {
        turno = reduzirTurno(turno, ev);
        if (ev.tipo === 'confirmacao') marcarConversa(id, { status: 'awaiting_confirmation' });
        if (ev.tipo === 'acao') {
          const status = statusDaConfirmacao(ev.status);
          atualizarMensagens(id, (l) =>
            l.map((m) =>
              m.confirmation?.actionId === ev.actionId
                ? { ...m, confirmation: { ...m.confirmation, status, detail: detalheDaAcao(ev) } }
                : m,
            ),
          );
          marcarConversa(id, { status: 'active' });
        }
        sincronizar(ev);
      };

      const desfecho = await executarTurno(abrir, aoEvento, controle.signal);
      agrupador.descarregar(); // o último pedaço de texto que ficou esperando
      controles.current.delete(id);
      if (!vivo.current) return;

      const removerEmBranco = (l: ChatMessage[]) =>
        l.filter((m) => !(m.id === asstId && m.content.trim() === '' && !m.confirmation && !(m.toolCalls && m.toolCalls.length) && !(m.subagentes && m.subagentes.length) && m.status !== 'error'));

      switch (desfecho.tipo) {
        case 'concluido': {
          const erro = turno.erro;
          alterarMensagem(id, asstId, (m) => ({ ...m, status: erro ? 'error' : 'done', error: erro?.message }));
          atualizarMensagens(id, removerEmBranco);
          publicarAtividade(turno, false);
          if (erro) setAviso({ tipo: 'erro', texto: erro.message });
          // O título e a ordem da lista mudam no servidor depois do turno.
          void esperar(700).then(() => (vivo.current ? carregarConversas(true) : undefined));
          break;
        }
        case 'falha_http': {
          atualizarMensagens(id, (l) => l.filter((m) => m.id !== asstId));
          if (ctx.usuarioMsgId) {
            alterarMensagem(id, ctx.usuarioMsgId, (m) => ({ ...m, status: 'error', error: desfecho.erro.message }));
          }
          publicarAtividade(turno, false);
          marcarConversa(id, {});
          setAviso({ tipo: 'erro', texto: desfecho.erro.message, tentarDeNovo: ctx.reenviar });
          if (!ctx.reenviar) void carregarHistorico(id); // clique recusado (já decidida, vencida...): mostra o que é verdade
          break;
        }
        case 'abortado': {
          // O operador parou a resposta: a tela fica livre já; o servidor termina o turno e grava, e a gente busca depois.
          alterarMensagem(id, asstId, (m) => ({ ...m, status: 'done' }));
          publicarAtividade(turno, false);
          marcarTransmitindo(id, false);
          void recuperar(id, ctx.antes, 'parada', 40).then(() => (vivo.current ? carregarConversas(true) : undefined));
          return;
        }
        case 'queda': {
          alterarMensagem(id, asstId, (m) => ({ ...m, status: 'done' }));
          publicarAtividade(turno, false);
          const ok = await recuperar(id, ctx.antes, 'queda');
          if (!ok && vivo.current) {
            alterarMensagem(id, asstId, (m) => ({ ...m, status: 'error', error: 'Conexão interrompida.' }));
          }
          void esperar(700).then(() => (vivo.current ? carregarConversas(true) : undefined));
          break;
        }
      }
      marcarTransmitindo(id, false);
    },
    [alterarMensagem, atualizarMensagens, carregarConversas, carregarHistorico, marcarConversa, marcarTransmitindo, recuperar, registrarUso],
  );

  // ------------------------------------------------------------ ações da tela
  const enviar = useCallback(
    async (texto: string, extras?: ExtrasDaMensagem) => {
      const anexos = extras?.anexos ?? [];
      // só anexo: o pedido vira "veja o anexo" (o mesmo texto que a painel-api grava, para a recuperação achar)
      const limpo = texto.trim() || (anexos.length === 1 ? 'Veja o anexo.' : anexos.length ? 'Veja os anexos.' : '');
      if (!limpo) return;
      setAviso(null);
      if (criando.current) await criando.current; // "Nova Conversa" acabou de ser clicada: usa a conversa que ela cria
      let id = ativaRef.current;
      if (!id) {
        id = await novaConversa();
        if (!id) return;
      }
      if (transmitindoRef.current[id]) return;
      const atual = mensagensRef.current[id] ?? [];
      const antes: Antes = {
        textoEnviado: limpo,
        ocorrenciasDoTexto: atual.filter((m) => m.role === 'user' && m.content === limpo && m.status !== 'error').length,
        ultimoAssistente: ultimoTextoDoAssistente(atual),
      };
      const usuarioMsgId = `local-user-${++contador.current}`;
      const threadId = id;
      atualizarMensagens(threadId, (l) => [
        ...l,
        { id: usuarioMsgId, role: 'user', content: limpo, timestamp: agora(), status: 'done', ...(anexos.length ? { anexos } : {}) },
      ]);
      // Conversa de projeto: o pedido vai com o projeto como contexto (na tela aparece só o pedido).
      const projeto = threadsRef.current.find((t) => t.id === threadId)?.project;
      const paraOVega = projeto ? mensagemDoProjeto(limpo, { slug: projeto, nome: nomeDoProjetoRef.current?.(projeto) }) : limpo;
      await rodarTurno(threadId, (sinal) => enviarMensagem(threadId, paraOVega, sinal, 'chat', extras), {
        antes,
        usuarioMsgId,
        reenviar: () => {
          atualizarMensagens(threadId, (l) => l.filter((m) => m.id !== usuarioMsgId));
          void enviar(limpo, extras);
        },
      });
    },
    [atualizarMensagens, novaConversa, rodarTurno],
  );

  const decidir = useCallback(
    async (actionId: string, decisao: 'approve' | 'reject') => {
      const id = ativaRef.current;
      if (!id || transmitindoRef.current[id]) return;
      setAviso(null);
      const atual = mensagensRef.current[id] ?? [];
      await rodarTurno(id, (sinal) => decidirAcao(actionId, decisao, sinal), {
        antes: { ocorrenciasDoTexto: 0, ultimoAssistente: ultimoTextoDoAssistente(atual) },
      });
    },
    [rodarTurno],
  );

  const parar = useCallback(() => {
    const id = ativaRef.current;
    if (id) controles.current.get(id)?.abort();
  }, []);

  const abrirPacket = useCallback(async (codigo: string) => {
    try {
      const p = await lerPacket(codigo);
      setPacket(p);
      setPacketAberto(true);
    } catch (err) {
      setAviso({ tipo: 'erro', texto: `Não consegui abrir o packet ${codigo}: ${mensagemDeErro(err)}`, tentarDeNovo: () => void abrirPacket(codigo) });
    }
  }, []);

  const ativa = ativaId;
  return {
    threads,
    conversas,
    ativaId: ativa,
    mensagens: ativa ? (mensagens[ativa] ?? []) : [],
    historico: ativa ? (historico[ativa] ?? { estado: 'pronto' as const, erro: null }) : { estado: 'pronto' as const, erro: null },
    atividade: (ativa && atividades[ativa]) || ATIVIDADE_VAZIA,
    uso: (ativa && usos[ativa]) || null,
    transmitindo: ativa ? !!transmitindo[ativa] : false,
    aviso,
    packet,
    packetAberto,
    fecharPacket: () => setPacketAberto(false),
    fecharAviso: () => setAviso(null),
    recarregarConversas: () => void carregarConversas(),
    recarregarHistorico: () => {
      if (ativaRef.current) void carregarHistorico(ativaRef.current);
    },
    selecionar,
    novaConversa: (projeto?: string) => void novaConversa(projeto),
    enviar,
    aprovar: (actionId: string) => decidir(actionId, 'approve'),
    recusar: (actionId: string) => decidir(actionId, 'reject'),
    parar,
    abrirPacket,
    codigoDePacketDe,
  };
}
