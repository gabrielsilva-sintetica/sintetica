'use client';

// Edwin, o gravador de bordo (pedido do Gabriel, 2026-10-30). À esquerda, a captura: contexto (clientes, projetos,
// demanda), título, texto, anexos e o gravador longo (até 1 h, partes de 20 s subindo direto no Storage). À direita, as
// viagens: cada pedido é uma cápsula que vai ao Diretor (Grok Bot), passa pelos Workers que transcrevem e volta ao
// Edwin, que planeja os blocos. Aberto um pedido, a rota da cápsula, o resumo, a transcrição e os blocos para escolher:
// tarefa, demanda, CRM, cadastro e nota o painel faz na hora; proposta, Drive, Diretor e conversa viram conversa do Vega,
// que delega aos Diretores. Sem confirmação nenhuma.
// Chegar com ?gravar=1&origem=…&cliente=…&projeto=…&negocio=… (o Edwin flutuante e os botões "Gravar com o Edwin")
// já preenche o contexto e começa a gravar.

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button, ErrorState, PageHeader, Seletor, Skeleton, useToast, rotuloDaTela } from '@painel/ui';
import {
  ArrowUpRight,
  Building2,
  CheckSquare,
  Cpu,
  FileSignature,
  FileText,
  Filter,
  FolderKanban,
  FolderOpen,
  Layers,
  LayoutGrid,
  ListChecks,
  MessageSquare,
  Mic,
  Network,
  Pause,
  Play,
  RefreshCw,
  Send,
  Sparkles,
  Square,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import { EdwinDeck } from './EdwinDeck';
import { EdwinMarca } from './EdwinMarca';
import {
  type BlocoDoEdwin,
  type ContextoDoEdwin,
  type OrigemDoEdwin,
  type PedidoDoEdwin,
  type TipoDeBloco,
  NOME_DO_ESTADO,
  PARADAS,
  TIPOS_DE_BLOCO,
  agruparBlocos,
  boletimDoEdwin,
  cancelarPedido,
  criarPedido,
  descartarBloco,
  duracao,
  enviarPedido,
  estadoEfetivo,
  executarBlocos,
  fraseDoBoletim,
  listarPedidos,
  paradaDoPedido,
  replanejar,
  verPedido,
} from './api';
import { LIMITE_MS, useGravadorLongo } from './gravador';
import { buscarCarteira } from '../clientes/api';
import { Markdown } from '../clientes/Markdown';
import { listarProjetosDoChat } from '../chat/lib/chat-api';
import { ChipsDeAnexos, colarArquivos, useAnexosDoCampo, useSoltarArquivos } from '../chat/components/AnexosDoCampo';
import { apiRequest, mensagemDeErro } from '../../lib/http';
import { dizerDeBordo, tocarSom } from '../../lib/sons';
import { useFocoDoVega } from '../../lib/foco-do-vega';
import styles from './edwin.module.css';

interface Opcao {
  slug: string;
  nome: string;
}

const ORIGENS: OrigemDoEdwin[] = ['pagina', 'flutuante', 'cliente', 'crm', 'chat', 'projeto', 'demanda'];

/** Contexto inicial a partir da URL (exportado para teste). */
export function contextoDaUrl(q: URLSearchParams): { origem: OrigemDoEdwin; contexto: ContextoDoEdwin; gravar: boolean } {
  const origem = (ORIGENS as string[]).includes(q.get('origem') ?? '') ? (q.get('origem') as OrigemDoEdwin) : 'pagina';
  const contexto: ContextoDoEdwin = {
    clients: q.get('cliente') ? [q.get('cliente')!] : [],
    projects: q.get('projeto') ? [q.get('projeto')!] : [],
    demands: [],
    ...(q.get('negocio') ? { deal_id: q.get('negocio')! } : {}),
  };
  return { origem, contexto, gravar: q.get('gravar') === '1' };
}

/** Título automático quando o Gabriel não escreve um: o contexto e a hora. */
export function tituloAutomatico(nomes: string[], agora = new Date()): string {
  const hora = agora.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
  return nomes.length ? `${nomes.slice(0, 2).join(' e ')} · ${hora}` : `Captura · ${hora}`;
}

const ICONE_DA_PARADA: Record<string, React.ReactNode> = {
  gravado: <Mic size={15} aria-hidden="true" />,
  diretor: <Network size={15} aria-hidden="true" />,
  worker: <Cpu size={15} aria-hidden="true" />,
  edwin: <EdwinMarca tamanho={20} />,
  blocos: <LayoutGrid size={15} aria-hidden="true" />,
};

const ICONE_DO_BLOCO: Record<TipoDeBloco, React.ReactNode> = {
  tarefa: <ListChecks size={15} aria-hidden="true" />,
  demanda: <Layers size={15} aria-hidden="true" />,
  crm: <Filter size={15} aria-hidden="true" />,
  cliente: <Building2 size={15} aria-hidden="true" />,
  proposta: <FileSignature size={15} aria-hidden="true" />,
  drive: <FolderOpen size={15} aria-hidden="true" />,
  chat: <MessageSquare size={15} aria-hidden="true" />,
  diretor: <Network size={15} aria-hidden="true" />,
  nota: <StickyNote size={15} aria-hidden="true" />,
};

// ---------------------------------------------------------------- a rota da cápsula
function Rota({ pedido, compacta = false }: { pedido: Pick<PedidoDoEdwin, 'status' | 'steps'>; compacta?: boolean }) {
  const atual = paradaDoPedido(pedido);
  const erro = pedido.status === 'erro';
  return (
    <ol className={`${styles.rota} ${compacta ? styles.rotaCompacta : ''}`} aria-label="Viagem do pedido">
      {PARADAS.map((p, i) => (
        <li
          key={p.id}
          className={`${styles.parada} ${i < atual ? styles.paradaFeita : ''} ${i === atual ? (erro ? styles.paradaErro : styles.paradaAtual) : ''}`}
          aria-current={i === atual ? 'step' : undefined}
        >
          <span className={styles.paradaPonto} aria-hidden="true">
            {compacta ? null : ICONE_DA_PARADA[p.id]}
          </span>
          {compacta ? null : <span className={styles.paradaNome}>{p.nome}</span>}
        </li>
      ))}
      {erro || pedido.status === 'pronto' || pedido.status === 'cancelado' ? null : (
        <span className={styles.capsula} style={{ ['--parada' as string]: atual }} aria-hidden="true" />
      )}
    </ol>
  );
}

// ---------------------------------------------------------------- captura
function Captura({ aoEnviar, aoMudar }: { aoEnviar: (id: string) => void; aoMudar: () => void }) {
  const q = useSearchParams();
  const toast = useToast();
  const inicial = useMemo(() => contextoDaUrl(new URLSearchParams(q?.toString() ?? '')), [q]);
  const [clientes, setClientes] = useState<Opcao[]>([]);
  const [projetos, setProjetos] = useState<Opcao[]>([]);
  const [demandas, setDemandas] = useState<{ id: string; title: string; project: string }[]>([]);
  const [contexto, setContexto] = useState<ContextoDoEdwin>(inicial.contexto);
  const [titulo, setTitulo] = useState('');
  const [texto, setTexto] = useState('');
  const [pedidoId, setPedidoId] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [descartando, setDescartando] = useState(false);
  const g = useGravadorLongo();
  const anexos = useAnexosDoCampo();
  const soltar = useSoltarArquivos(anexos.adicionar);
  const [autoIniciado, setAutoIniciado] = useState(false);

  useEffect(() => {
    const c = new AbortController();
    buscarCarteira(c.signal)
      .then((l) => setClientes(l.map((x) => ({ slug: x.slug, nome: x.name })).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))))
      .catch(() => undefined);
    listarProjetosDoChat(c.signal)
      .then((l) => setProjetos(l.map((x) => ({ slug: x.slug, nome: x.nome }))))
      .catch(() => undefined);
    return () => c.abort();
  }, []);

  // demandas dos projetos escolhidos
  const projetosEscolhidos = contexto.projects.join(',');
  useEffect(() => {
    if (!projetosEscolhidos) {
      setDemandas([]);
      return;
    }
    const c = new AbortController();
    Promise.all(
      projetosEscolhidos.split(',').map((p) =>
        apiRequest<unknown>(`demands?project=${encodeURIComponent(p)}`, { signal: c.signal }).catch(() => []),
      ),
    ).then((rs) => {
      const lista = rs.flatMap((r) => (Array.isArray(r) ? r : Array.isArray((r as { items?: unknown[] })?.items) ? (r as { items: unknown[] }).items : []));
      setDemandas(
        lista
          .filter((d): d is Record<string, unknown> => !!d && typeof d === 'object')
          .filter((d) => d.status !== 'done' && d.status !== 'canceled')
          .map((d) => ({ id: String(d.id), title: String(d.title ?? ''), project: String(d.project_slug ?? '') })),
      );
    });
    return () => c.abort();
  }, [projetosEscolhidos]);

  const nomesDoContexto = [
    ...contexto.clients.map((s) => clientes.find((c) => c.slug === s)?.nome ?? s),
    ...contexto.projects.map((s) => projetos.find((p) => p.slug === s)?.nome ?? s),
  ];

  useFocoDoVega(
    pedidoId ? { tipo: 'Edwin', titulo: titulo || 'Captura', dados: { edwin_pedido: pedidoId, clientes: contexto.clients.join(','), projetos: contexto.projects.join(',') } } : null,
  );

  const garantirPedido = useCallback(async () => {
    if (pedidoId) return pedidoId;
    const r = await criarPedido({
      title: titulo.trim() || tituloAutomatico(nomesDoContexto),
      origin: inicial.origem,
      context: contexto,
      text_md: texto.trim() || undefined,
      attachments: anexos.enviados(),
    });
    setPedidoId(r.id);
    return r.id;
  }, [pedidoId, titulo, nomesDoContexto, inicial.origem, contexto, texto, anexos]);

  const gravar = useCallback(async () => {
    try {
      tocarSom('edwinRec');
      await g.comecar(garantirPedido);
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'Não comecei a gravar', description: mensagemDeErro(err) });
    }
  }, [garantirPedido, g, toast]);

  // ?gravar=1: começa sozinho (o navegador pede o microfone)
  useEffect(() => {
    if (inicial.gravar && !autoIniciado) {
      setAutoIniciado(true);
      void gravar();
    }
  }, [inicial.gravar, autoIniciado, gravar]);

  async function enviar() {
    setEnviando(true);
    try {
      if (g.estado === 'gravando' || g.estado === 'pausado') {
        tocarSom('edwinParar');
        await g.parar();
      }
      const id = await garantirPedido();
      // o texto, os anexos e o contexto finais vão junto (podem ter mudado durante a gravação)
      await apiRequest(`edwin/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        json: {
          title: titulo.trim() || tituloAutomatico(nomesDoContexto),
          text_md: texto.trim(),
          context: contexto,
          attachments: anexos.enviados(),
        },
      });
      const r = await enviarPedido(id);
      tocarSom('edwinFita');
      toast.toast({
        variant: 'ok',
        title: r.status === 'no_diretor' ? 'A cápsula partiu para o Diretor' : 'Foi direto ao Edwin',
        description:
          r.status === 'no_diretor'
            ? 'O Diretor abre os Workers, transcreve e devolve; o Edwin planeja os blocos aqui.'
            : 'Sem áudio para transcrever: o Edwin já está planejando os blocos.',
      });
      aoEnviar(id);
      setPedidoId(null);
      setTitulo('');
      setTexto('');
      anexos.limpar();
    } catch (err) {
      tocarSom('erro');
      toast.toast({ variant: 'danger', title: 'Não enviei ao Edwin', description: mensagemDeErro(err) });
    } finally {
      setEnviando(false);
    }
  }

  /** Joga fora a captura em andamento: para o microfone, cancela o pedido (apaga o que subiu) e limpa o formulário. */
  async function descartar() {
    setDescartando(true);
    try {
      await g.descartar();
      if (pedidoId) await cancelarPedido(pedidoId);
      tocarSom('laser');
      setPedidoId(null);
      setTitulo('');
      setTexto('');
      anexos.limpar();
      toast.toast({ variant: 'ok', title: 'Captura descartada', description: 'O que ela guardou foi apagado.' });
      aoMudar();
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'Não descartei a captura', description: mensagemDeErro(err) });
    } finally {
      setDescartando(false);
    }
  }

  const gravando = g.estado === 'gravando';
  const pausado = g.estado === 'pausado';
  const ocupado = g.estado === 'pedindo' || g.estado === 'fechando' || enviando;
  const fracao = Math.min(1, g.ms / LIMITE_MS);
  const temAlgo = texto.trim() || anexos.prontos > 0 || g.subidas > 0 || gravando || pausado;

  const tirar = (campo: 'clients' | 'projects', slug: string) =>
    setContexto((c) => ({ ...c, [campo]: c[campo].filter((x) => x !== slug) }));

  return (
    <section className={`${styles.painel} ${styles.captura}`} aria-labelledby="edwin-captura" {...soltar}>
      <div className={styles.painelTopo}>
        <h2 id="edwin-captura" className={styles.painelTitulo}>
          Nova captura
        </h2>
        <span className={styles.nota}>até 1 h de áudio · texto · anexos</span>
      </div>

      <EdwinDeck
        estado={g.estado}
        ms={g.ms}
        nivel={g.nivel}
        fracao={fracao}
        subidas={g.subidas}
        pendentes={g.pendentes}
        desabilitado={ocupado && !gravando}
        aoClicar={() => (gravando ? g.pausar() : pausado ? g.retomar() : void gravar())}
      />
      <div className={styles.controles}>
        {gravando || pausado ? (
          <>
            <Button variant="secondary" size="sm" icon={pausado ? <Play size={14} /> : <Pause size={14} />} onClick={() => (pausado ? g.retomar() : g.pausar())}>
              {pausado ? 'Retomar' : 'Pausar'}
            </Button>
            <Button size="sm" icon={<Square size={13} />} loading={enviando} onClick={() => void enviar()}>
              Parar e enviar
            </Button>
          </>
        ) : (
          <Button size="sm" icon={<Mic size={14} />} onClick={() => void gravar()} loading={g.estado === 'pedindo'}>
            Gravar
          </Button>
        )}
        {pedidoId && (gravando || pausado || g.subidas > 0) ? (
          <Button variant="ghost" size="sm" icon={<Trash2 size={14} />} loading={descartando} onClick={() => void descartar()}>
            Descartar
          </Button>
        ) : null}
      </div>
      {g.erro ? <p className={styles.erro}>{g.erro}</p> : null}

      <div className={styles.campos}>
        <div className={styles.campo}>
          <span className={styles.rotulo}>Contexto</span>
          <div className={styles.chips}>
            {contexto.clients.map((s) => (
              <button key={`c-${s}`} type="button" className={styles.chip} onClick={() => tirar('clients', s)} aria-label={`Tirar ${s}`}>
                <Building2 size={11} aria-hidden="true" /> {clientes.find((c) => c.slug === s)?.nome ?? s} <X size={11} aria-hidden="true" />
              </button>
            ))}
            {contexto.projects.map((s) => (
              <button key={`p-${s}`} type="button" className={styles.chip} onClick={() => tirar('projects', s)} aria-label={`Tirar ${s}`}>
                <FolderKanban size={11} aria-hidden="true" /> {projetos.find((p) => p.slug === s)?.nome ?? s} <X size={11} aria-hidden="true" />
              </button>
            ))}
            {contexto.demands.map((d) => (
              <button
                key={`d-${d.id}`}
                type="button"
                className={styles.chip}
                onClick={() => setContexto((c) => ({ ...c, demands: c.demands.filter((x) => x.id !== d.id) }))}
                aria-label={`Tirar ${d.title}`}
              >
                <FileText size={11} aria-hidden="true" /> {d.title} <X size={11} aria-hidden="true" />
              </button>
            ))}
            {contexto.clients.length + contexto.projects.length + contexto.demands.length === 0 ? (
              <span className={styles.nota}>nenhum: o Edwin entende pelo que for dito</span>
            ) : null}
          </div>
          <div className={styles.seletores}>
            <Seletor
              variante="filtro"
              rotulo="Somar um cliente"
              placeholder="+ cliente"
              valor=""
              opcoes={clientes.filter((c) => !contexto.clients.includes(c.slug)).map((c) => ({ valor: c.slug, rotulo: c.nome }))}
              aoMudar={(v) => v && setContexto((c) => ({ ...c, clients: [...c.clients, v] }))}
            />
            <Seletor
              variante="filtro"
              rotulo="Somar um projeto"
              placeholder="+ projeto"
              valor=""
              opcoes={projetos.filter((p) => !contexto.projects.includes(p.slug)).map((p) => ({ valor: p.slug, rotulo: p.nome }))}
              aoMudar={(v) => v && setContexto((c) => ({ ...c, projects: [...c.projects, v] }))}
            />
            {demandas.length ? (
              <Seletor
                variante="filtro"
                rotulo="Somar uma demanda"
                placeholder="+ demanda"
                valor=""
                opcoes={demandas
                  .filter((d) => !contexto.demands.some((x) => x.id === d.id))
                  .map((d) => ({ valor: d.id, rotulo: d.title, detalhe: d.project }))}
                aoMudar={(v) => {
                  const d = demandas.find((x) => x.id === v);
                  if (d) setContexto((c) => ({ ...c, demands: [...c.demands, d] }));
                }}
              />
            ) : null}
          </div>
        </div>
        <label className={styles.campo}>
          <span className={styles.rotulo}>Título (opcional)</span>
          <input className={styles.entrada} value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder={tituloAutomatico(nomesDoContexto)} maxLength={140} />
        </label>
        <label className={styles.campo}>
          <span className={styles.rotulo}>Texto, pedido ou pauta (opcional)</span>
          <textarea
            className={styles.areaTexto}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onPaste={(e) => colarArquivos(e, anexos.adicionar)}
            placeholder="Ex.: reunião com a Luciana sobre o agendamento das turmas; tirar as tarefas e atualizar o CRM"
          />
        </label>
        <div className={styles.campo}>
          <ChipsDeAnexos anexos={anexos.anexos} aoRemover={anexos.remover} />
          <label className={styles.anexar}>
            <input type="file" multiple hidden onChange={(e) => e.target.files && anexos.adicionar(e.target.files)} />
            + anexar arquivo (ou arraste e cole aqui)
          </label>
        </div>
      </div>
      <div className={styles.rodape}>
        <Button
          icon={<Send size={15} />}
          loading={enviando}
          disabled={!temAlgo || anexos.subindo || g.estado === 'pedindo'}
          onClick={() => void enviar()}
        >
          {gravando || pausado ? 'Parar e enviar ao Edwin' : g.subidas ? 'Enviar a gravação' : 'Enviar ao Edwin'}
        </Button>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- viagens
function Viagens({ pedidos, aberto, aoAbrir }: { pedidos: PedidoDoEdwin[]; aberto: string | null; aoAbrir: (id: string) => void }) {
  if (!pedidos.length) {
    return (
      <div className={styles.vazio}>
        <EdwinMarca tamanho={48} />
        <p>Nenhuma captura ainda. Grave uma reunião, uma ideia ou um pedido: o Edwin transforma em tarefas, CRM, propostas e conversas.</p>
      </div>
    );
  }
  return (
    <ul className={styles.viagens}>
      {pedidos.map((p) => (
        <li key={p.id}>
          <button type="button" className={`${styles.viagem} ${aberto === p.id ? styles.viagemAberta : ''}`} onClick={() => aoAbrir(p.id)}>
            <span className={styles.viagemTopo}>
              <span className={styles.viagemTitulo}>{p.title}</span>
              <span className={`${styles.estado} ${styles[`estado_${estadoEfetivo(p)}`] ?? ''}`}>{NOME_DO_ESTADO[estadoEfetivo(p)]}</span>
            </span>
            <Rota pedido={p} compacta />
            <span className={styles.viagemMeta}>
              {p.audio_ms ? `${duracao(p.audio_ms)} de áudio` : 'só texto'}
              {p.block_counts.total ? ` · ${p.block_counts.total} blocos (${p.block_counts.feito} feitos)` : ''}
              {' · '}
              {new Date(p.created_at).toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' })}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

// ---------------------------------------------------------------- um pedido aberto
function CartaoDoBloco({ b, marcado, aoMarcar, aoDescartar }: { b: BlocoDoEdwin; marcado: boolean; aoMarcar: () => void; aoDescartar: () => void }) {
  const livre = b.status === 'proposto' || b.status === 'erro';
  const quem = TIPOS_DE_BLOCO.find((t) => t.id === b.kind)?.quem ?? 'painel';
  const chips = ['project', 'client', 'role'].map((k) => (typeof b.payload[k] === 'string' ? `${k === 'project' ? 'projeto' : k === 'client' ? 'cliente' : 'papel'}: ${b.payload[k]}` : null)).filter(Boolean);
  return (
    <article
      className={`${styles.bloco} ${quem === 'vega' ? styles.quemVega : styles.quemPainel} ${marcado ? styles.blocoMarcado : ''} ${styles[`bloco_${b.status}`] ?? ''}`}
    >
      <header className={styles.blocoTopo}>
        {livre ? (
          <button type="button" role="checkbox" aria-checked={marcado} className={styles.marcar} onClick={aoMarcar} aria-label={`Escolher ${b.title}`}>
            {marcado ? <CheckSquare size={16} /> : <Square size={16} />}
          </button>
        ) : (
          <span className={`${styles.estado} ${styles[`estado_${b.status}`] ?? ''}`}>{b.status}</span>
        )}
        <span className={styles.blocoIcone} title={quem === 'vega' ? 'o Vega delega aos Diretores' : 'o painel faz na hora'}>
          {ICONE_DO_BLOCO[b.kind]}
        </span>
        <h4 className={styles.blocoTitulo}>{b.title}</h4>
        {livre ? (
          <button type="button" className={styles.descartar} onClick={aoDescartar} aria-label={`Descartar ${b.title}`}>
            <Trash2 size={13} />
          </button>
        ) : null}
      </header>
      {b.body_md ? (
        <div className={styles.blocoCorpo}>
          <Markdown texto={b.body_md} />
        </div>
      ) : null}
      <footer className={styles.blocoRodape}>
        {chips.map((c) => (
          <span key={c} className={styles.chip}>
            {c}
          </span>
        ))}
        {b.thread_id ? (
          <Link href={`/chat?thread=${encodeURIComponent(b.thread_id)}`} className={styles.link}>
            <ArrowUpRight size={12} aria-hidden="true" /> conversa do Vega
          </Link>
        ) : null}
        {typeof b.result.erro === 'string' ? <span className={styles.erro}>{b.result.erro}</span> : null}
      </footer>
    </article>
  );
}

function Pedido({ id, aoMudar }: { id: string; aoMudar: () => void }) {
  const toast = useToast();
  const [p, setP] = useState<PedidoDoEdwin | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [marcados, setMarcados] = useState<Set<string>>(new Set());
  const [executando, setExecutando] = useState(false);
  const [verTranscricao, setVerTranscricao] = useState(false);
  const [cancelando, setCancelando] = useState(false);

  const carregar = useCallback(async () => {
    try {
      const novo = await verPedido(id);
      setP((velho) => {
        if (velho && velho.status !== 'pronto' && novo.status === 'pronto') {
          tocarSom('cargaEntregue');
          dizerDeBordo('evento-proposta-pronta');
        }
        return novo;
      });
      setErro(null);
    } catch (err) {
      setErro(mensagemDeErro(err));
    }
  }, [id]);

  useEffect(() => {
    setP(null);
    setMarcados(new Set());
    void carregar();
  }, [carregar]);

  // acompanha a viagem enquanto anda (e os blocos que viraram conversa)
  const andando = !!p && (p.status !== 'pronto' && p.status !== 'erro' && p.status !== 'cancelado' ? true : p.blocks.some((b) => b.status === 'executando'));
  useEffect(() => {
    if (!andando) return;
    const t = window.setInterval(() => void carregar(), p?.status === 'pronto' ? 8000 : 4000);
    return () => window.clearInterval(t);
  }, [andando, carregar, p?.status]);

  if (erro && !p) return <ErrorState title="Não abri este pedido" message={erro} onRetry={() => void carregar()} />;
  if (!p) return <Skeleton height={420} borderRadius="var(--radius-lg)" />;

  const livres = p.blocks.filter((b) => b.status === 'proposto' || b.status === 'erro');
  const grupos = agruparBlocos(p.blocks.filter((b) => b.status !== 'descartado'));
  const alternar = (bid: string) =>
    setMarcados((m) => {
      const n = new Set(m);
      if (n.has(bid)) n.delete(bid);
      else n.add(bid);
      tocarSom('selecao');
      return n;
    });

  async function cancelar() {
    setCancelando(true);
    try {
      const r = await cancelarPedido(id);
      tocarSom('laser');
      toast.toast({
        variant: 'ok',
        title: 'Pedido cancelado',
        description: r.arquivos_apagados ? `${r.arquivos_apagados} arquivos apagados do Storage; o que ele guardou no banco foi limpo.` : 'O que ele guardou foi limpo.',
      });
      await carregar();
      aoMudar();
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'Não cancelei o pedido', description: mensagemDeErro(err) });
    } finally {
      setCancelando(false);
    }
  }

  async function iniciar() {
    if (!marcados.size) return;
    setExecutando(true);
    try {
      const r = await executarBlocos(id, [...marcados]);
      const feitos = r.items.filter((x) => x.status === 'feito').length;
      const andando = r.items.filter((x) => x.status === 'executando').length;
      const erros = r.items.filter((x) => x.status === 'erro').length;
      tocarSom(erros ? 'erro' : 'edwinSelo');
      toast.toast({
        variant: erros ? 'danger' : 'ok',
        title: `${feitos} feitos no painel · ${andando} com o Vega`,
        description: erros ? `${erros} não andaram (o motivo fica no bloco).` : 'As conversas do Vega já delegam aos Diretores.',
      });
      setMarcados(new Set());
      await carregar();
      aoMudar();
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'Os blocos não começaram', description: mensagemDeErro(err) });
    } finally {
      setExecutando(false);
    }
  }

  return (
    <section className={`${styles.painel} ${styles.pedido}`} aria-labelledby="edwin-pedido">
      <div className={styles.painelTopo}>
        <div style={{ minWidth: 0 }}>
          <h2 id="edwin-pedido" className={styles.painelTitulo}>
            {p.title}
          </h2>
          <p className={styles.nota}>
            {[...p.clients.map((c) => c.name), ...p.projects.map((x) => x.name), ...p.context.demands.map((d) => d.title)].join(' · ') || 'sem contexto fixo'}
            {p.audio_ms ? ` · ${duracao(p.audio_ms)} de áudio em ${p.audio_count} partes` : ''}
            {p.director ? ` · Diretor ${p.director}` : ''}
          </p>
        </div>
        <span className={`${styles.estado} ${styles[`estado_${estadoEfetivo(p)}`] ?? ''}`}>{NOME_DO_ESTADO[estadoEfetivo(p)]}</span>
      </div>

      <Rota pedido={p} />

      {p.error ? <p className={styles.erro}>{p.error}</p> : null}

      <div className={styles.linhaDeAcoes}>
        {p.thread_id ? (
          <Link href={`/chat?thread=${encodeURIComponent(p.thread_id)}`} className={styles.link}>
            <ArrowUpRight size={12} aria-hidden="true" /> conversa com o Diretor
          </Link>
        ) : null}
        {p.plan_thread_id ? (
          <Link href={`/chat?thread=${encodeURIComponent(p.plan_thread_id)}`} className={styles.link}>
            <ArrowUpRight size={12} aria-hidden="true" /> o Edwin planejando
          </Link>
        ) : null}
        {p.transcript_url ? (
          <a href={p.transcript_url} target="_blank" rel="noreferrer noopener" className={styles.link}>
            <FileText size={12} aria-hidden="true" /> transcrição no Drive
          </a>
        ) : null}
        {p.transcript_md || p.text_md ? (
          <button type="button" className={styles.link} onClick={() => setVerTranscricao((v) => !v)}>
            <FileText size={12} aria-hidden="true" /> {verTranscricao ? 'esconder' : 'ver'} {p.transcript_md ? 'a transcrição' : 'o texto'}
          </button>
        ) : null}
        {p.status === 'pronto' || p.status === 'erro' || p.status === 'transcrito' ? (
          <button
            type="button"
            className={styles.link}
            onClick={() =>
              void replanejar(id)
                .then(() => {
                  tocarSom('hiperespaco');
                  return carregar();
                })
                .catch((err) => toast.toast({ variant: 'danger', title: 'O Edwin não replanejou', description: mensagemDeErro(err) }))
            }
          >
            <RefreshCw size={12} aria-hidden="true" /> replanejar com o Edwin
          </button>
        ) : null}
        {p.status !== 'cancelado' ? (
          <button type="button" className={`${styles.link} ${styles.linkCancelar}`} disabled={cancelando} onClick={() => void cancelar()}>
            <X size={12} aria-hidden="true" /> {cancelando ? 'cancelando…' : 'cancelar este pedido'}
          </button>
        ) : null}
      </div>

      {verTranscricao ? (
        <div className={styles.transcricao}>
          <Markdown texto={p.transcript_md ?? p.text_md ?? ''} />
        </div>
      ) : null}

      {p.summary_md ? (
        <div className={styles.resumo}>
          <span className={styles.rotulo}>
            <Sparkles size={12} aria-hidden="true" /> O que o Edwin entendeu
          </span>
          <Markdown texto={p.summary_md} />
        </div>
      ) : null}

      {grupos.length ? (
        <>
          <div className={styles.barraDosBlocos}>
            <span className={styles.nota}>
              {livres.length} para escolher · {p.block_counts.feito} feitos · {p.block_counts.executando} com o Vega
            </span>
            <button type="button" className={styles.link} onClick={() => setMarcados(new Set(marcados.size === livres.length ? [] : livres.map((b) => b.id)))}>
              <CheckSquare size={12} aria-hidden="true" /> {marcados.size === livres.length && livres.length ? 'desmarcar todos' : 'escolher todos'}
            </button>
            <Button size="sm" icon={<Play size={14} />} loading={executando} disabled={!marcados.size} onClick={() => void iniciar()}>
              Iniciar {marcados.size || ''} {marcados.size === 1 ? 'bloco' : 'blocos'}
            </Button>
          </div>
          {grupos.map((g) => (
            <section key={g.id} className={styles.grupo} aria-label={g.nome}>
              <h3 className={styles.grupoTitulo}>
                {g.nome} <span className={styles.nota}>{g.quem === 'painel' ? 'o painel faz na hora' : 'o Vega delega aos Diretores'}</span>
              </h3>
              <div className={styles.blocos}>
                {g.itens.map((b) => (
                  <CartaoDoBloco
                    key={b.id}
                    b={b}
                    marcado={marcados.has(b.id)}
                    aoMarcar={() => alternar(b.id)}
                    aoDescartar={() =>
                      void descartarBloco(b.id)
                        .then(() => {
                          tocarSom('laser');
                          return carregar();
                        })
                        .catch(() => undefined)
                    }
                  />
                ))}
              </div>
            </section>
          ))}
        </>
      ) : p.status === 'cancelado' ? (
        <div className={styles.vazio}>Pedido cancelado: o áudio, os anexos, o texto e os blocos que não andaram foram apagados.</div>
      ) : p.status === 'pronto' ? (
        <div className={styles.vazio}>O Edwin não achou ação para propor. Replaneje com mais contexto ou um texto.</div>
      ) : (
        <div className={styles.esperando}>
          <EdwinMarca tamanho={44} gravando nivel={0.35} />
          <p>
            {estadoEfetivo(p) === 'no_diretor' || estadoEfetivo(p) === 'transcrevendo'
              ? 'O Diretor está com a gravação: os Workers transcrevem e devolvem. Pode sair desta tela: os blocos aparecem aqui quando o Edwin terminar.'
              : 'O Edwin está lendo tudo e planejando os blocos.'}
          </p>
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- boletim do topo
function Boletim({ pedidos }: { pedidos: PedidoDoEdwin[] }) {
  const b = boletimDoEdwin(pedidos);
  return (
    <section className={styles.boletim} aria-label="Boletim do Edwin">
      <EdwinMarca tamanho={72} nivel={0.4} gravando={b.andamento > 0} />
      <div className={styles.boletimFala}>
        <h2 className={styles.boletimTitulo}>Gravador de bordo da frota</h2>
        <p className={styles.boletimTexto}>{fraseDoBoletim(b)}</p>
      </div>
      <div className={styles.boletimNumeros}>
        <div className={styles.numero}>
          <span className={styles.numeroValor}>{b.andamento}</span>
          <span className={styles.numeroRotulo}>em viagem</span>
        </div>
        <div className={styles.numero}>
          <span className={styles.numeroValor}>{b.esperando}</span>
          <span className={styles.numeroRotulo}>esperando você</span>
        </div>
        <div className={styles.numero}>
          <span className={styles.numeroValor}>{b.feitos}</span>
          <span className={styles.numeroRotulo}>feitos</span>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- página
export function EdwinPagina() {
  const router = useRouter();
  const q = useSearchParams();
  const [pedidos, setPedidos] = useState<PedidoDoEdwin[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const aberto = q?.get('pedido') ?? null;

  const carregar = useCallback(async () => {
    try {
      setPedidos(await listarPedidos());
      setErro(null);
    } catch (err) {
      setErro(mensagemDeErro(err));
    }
  }, []);

  useEffect(() => {
    void carregar();
    const t = window.setInterval(() => void carregar(), 10_000);
    return () => window.clearInterval(t);
  }, [carregar]);

  const abrir = (id: string) => {
    tocarSom('abrir');
    router.replace(`/edwin?pedido=${encodeURIComponent(id)}`, { scroll: false });
  };

  return (
    <div className={styles.pagina}>
      <PageHeader
        eyebrow={rotuloDaTela('edwin')}
        title="Edwin"
        description="O gravador de bordo. Grave reuniões e pedidos longos (até 1 h), escreva ou anexe: o Diretor transcreve com os Workers, o Edwin planeja, e você escolhe o que começa."
      />
      {pedidos ? <Boletim pedidos={pedidos} /> : null}
      <div className={styles.grade}>
        <Captura
          aoMudar={() => void carregar()}
          aoEnviar={(id) => {
            void carregar();
            abrir(id);
          }}
        />
        <div className={styles.colunaDireita}>
          {aberto ? <Pedido id={aberto} aoMudar={() => void carregar()} /> : null}
          <section className={styles.painel} aria-labelledby="edwin-viagens">
            <div className={styles.painelTopo}>
              <h2 id="edwin-viagens" className={styles.painelTitulo}>
                Viagens
              </h2>
              <span className={styles.nota}>cada captura é uma cápsula até o Diretor e de volta</span>
            </div>
            {erro && !pedidos ? (
              <ErrorState title="Não li as viagens do Edwin" message={erro} onRetry={() => void carregar()} />
            ) : !pedidos ? (
              <Skeleton height={200} borderRadius="var(--radius-md)" />
            ) : (
              <Viagens pedidos={pedidos} aberto={aberto} aoAbrir={abrir} />
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
