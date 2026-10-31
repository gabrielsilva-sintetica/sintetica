'use client';

// Botões "Mandar para o Cursor", "Rodar no Colab" e "Mandar para o Claude Code": aparecem quando fazem sentido para a
// tarefa ou o packet aberto. Código (backend, front, API, testes, bug…) chama o Cursor; trabalho pesado (GPU, treino,
// dataset, render, lote…) chama o Colab; a ferramenta do packet manda mais que as palavras. Os recomendados entram em
// cascata; os outros ficam atrás de "Outro agente". Com packet ainda não pego, o clique já envia pela API
// (POST packets/{code}/send) e o bloco acompanha o envio (GET packets/{code}/command): enviado, o Grok recebeu,
// começou ou falhou, com o motivo; na falha os botões voltam. Sem packet, o Vega flutuante monta o packet e envia.
// Tarefa encerrada ou packet já pego: nada aparece.
import React, { useEffect, useRef, useState } from 'react';
import { useToast } from '@painel/ui';
import { Check, ChevronDown, Cloud, Cpu, LoaderCircle, SquareTerminal, TriangleAlert } from 'lucide-react';
import { apiRequest, mensagemDeErro } from '../../lib/http';
import { pedirAoVega } from '../../lib/foco-do-vega';
import { dizerDeBordo, tocarSom } from '../../lib/sons';
import estilos from './acoes-de-agente.module.css';

export type AgenteDeAcao = 'cursor' | 'colab' | 'claude';

export interface AlvoDasAcoes {
  tipo: 'tarefa' | 'packet';
  titulo: string;
  /** Descrição da tarefa ou objetivo do packet: entra na leitura das palavras. */
  texto?: string | null;
  tags?: string[];
  projeto?: string | null;
  /** `assignee.tool` do packet (cursor_cloud, colab, claude_code…). */
  ferramenta?: string | null;
  packetCode?: string | null;
  packetStatus?: string | null;
  tarefaStatus?: string | null;
}

export interface Recomendacao {
  cursor: string | null;
  colab: string | null;
  claude: string | null;
  /** Encerrada ou packet já pego: não há o que mandar. */
  encerrado: boolean;
}

const PALAVRAS_DO_COLAB = [
  'gpu', 'treino', 'treinar', 'fine-tune', 'finetune', 'fine tune', 'dataset', 'notebook', 'colab', 'render',
  'renderiz', 'processamento', 'processar em lote', 'lote', 'batch', 'embedding', 'transcri', 'whisper', 'inferencia',
  'machine learning', 'modelo de ia', 'treinamento', 'scraping', 'pipeline de dados', 'video', 'audio', 'upscale',
];
const PALAVRAS_DO_CURSOR = [
  'codigo', 'backend', 'frontend', 'front-end', 'back-end', 'api', 'endpoint', 'rota', 'crud', 'teste', 'bug',
  'corrigir', 'correcao', 'refator', 'componente', 'tela', 'migration', 'pull request', 'branch', 'implementar',
  'feature', 'cursor', 'typescript', 'rust', 'react', 'next', 'css', 'lint', 'integracao', 'webhook', 'banco',
];

const TAREFA_ENCERRADA = new Set(['done', 'canceled', 'failed']);
const PACKET_ENVIAVEL = new Set(['draft', 'dispatched']);

function normalizar(t: string): string {
  return t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

function achou(texto: string, palavras: string[]): string | null {
  for (const p of palavras) {
    const re = new RegExp(`(^|[^a-z])${p.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}`);
    if (re.test(texto)) return p;
  }
  return null;
}

/** Quais agentes fazem sentido para o alvo, e por quê (exportada para teste). */
export function recomendarAgentes(a: AlvoDasAcoes): Recomendacao {
  const encerrado =
    (!!a.tarefaStatus && TAREFA_ENCERRADA.has(a.tarefaStatus)) || (!!a.packetStatus && !PACKET_ENVIAVEL.has(a.packetStatus));
  const texto = normalizar([a.titulo, a.texto ?? '', ...(a.tags ?? [])].join(' '));
  let cursor: string | null = null;
  let colab: string | null = null;
  let claude: string | null = null;
  if (a.ferramenta === 'cursor_cloud') cursor = 'o packet é do Cursor';
  else if (a.ferramenta === 'colab') colab = 'o packet é do Colab';
  else if (a.ferramenta === 'claude_code') claude = 'o packet é do Claude Code';
  else {
    const doColab = achou(texto, PALAVRAS_DO_COLAB);
    const doCursor = achou(texto, PALAVRAS_DO_CURSOR);
    if (doColab) colab = `trabalho pesado (${doColab})`;
    if (doCursor && !doColab) cursor = `trabalho de código (${doCursor})`;
    else if (doCursor) cursor = `também tem código (${doCursor})`;
  }
  return { cursor, colab, claude, encerrado };
}

/** O último envio do packet, como o Grok deixou (GET packets/{code}/command). */
export interface EnvioDoPacket {
  id: string;
  agente: AgenteDeAcao;
  status: string;
  erro: string | null;
}

const AGENTE_DA_FERRAMENTA: Record<string, AgenteDeAcao> = { cursor_cloud: 'cursor', colab: 'colab', claude_code: 'claude' };
const ENVIO_EM_CURSO = new Set(['awaiting_confirmation', 'pending', 'delivered', 'acked']);
const ENVIO_FALHOU = new Set(['failed', 'expired']);
const PACKET_PEGO = new Set(['claimed', 'completed']);

/** Lê a resposta de GET packets/{code}/command (exportada para teste). Packet já reivindicado conta como começado,
 *  mesmo com o comando ainda em `acked` (o Grok nem sempre fecha o comando). */
export function mapearEnvio(v: unknown): EnvioDoPacket | null {
  const c = (v as { command?: Record<string, unknown> | null } | null)?.command;
  if (!c || typeof c.id !== 'string' || typeof c.status !== 'string') return null;
  const agente = AGENTE_DA_FERRAMENTA[String(c.tool ?? '')] ?? (c.kind === 'delegate_cursor' ? 'cursor' : null);
  if (!agente) return null;
  const comecou = ENVIO_EM_CURSO.has(c.status) && PACKET_PEGO.has(String(c.packet_status ?? ''));
  return { id: c.id, agente, status: comecou ? 'done' : c.status, erro: typeof c.error === 'string' ? c.error : null };
}

/** O motivo da falha em português claro; o caso conhecido (Cursor sem chave no Grok) ganha frase própria. */
export function motivoDaFalha(envio: EnvioDoPacket): string {
  if (envio.status === 'expired') return 'O comando expirou antes de o Grok pegar.';
  const erro = (envio.erro ?? '').replace(/\s*\(evid[êe]ncia[^)]*\)\s*/gi, ' ').trim();
  if (/CURSOR_API_KEY|CLI do Cursor/i.test(erro)) {
    return 'O Grok não tem a chave do Cursor (CURSOR_API_KEY) nem o programa do Cursor instalado, então não disparou. O packet continua livre.';
  }
  return erro || 'O Grok marcou o comando como falho, sem dizer o motivo.';
}

/** O que o Vega recebe quando ainda não há packet para enviar (exportada para teste). */
export function pedidoAoVega(para: AgenteDeAcao, a: AlvoDasAcoes): string {
  const alvo = `${a.tipo === 'packet' ? 'o packet' : 'a tarefa'} "${a.titulo}"${a.projeto ? ` do projeto ${a.projeto}` : ''}`;
  if (para === 'cursor') {
    return `Mande ${alvo} para o Cursor Cloud Agent: se não houver packet enviável, monte com rascunhar_packet (ferramenta cursor_cloud) e depois chame delegar_cursor. Faça direto e me diga o código do packet.`;
  }
  if (para === 'claude') {
    return `Mande ${alvo} para o Claude Code: se não houver packet enviável, monte com rascunhar_packet (ferramenta claude_code) e despache com despachar_packet. Faça direto e me diga o código do packet.`;
  }
  return `Rode ${alvo} no Colab: se for um script pronto, inicie com iniciar_job_colab; se não, monte o packet com rascunhar_packet (ferramenta colab) e despache com despachar_packet. Faça direto e me diga o que mandou.`;
}

const AGENTES: Record<AgenteDeAcao, { nome: string; acao: string; feito: string; Icone: typeof Cpu }> = {
  cursor: { nome: 'Cursor', acao: 'Mandar para o Cursor', feito: 'No Cursor', Icone: Cpu },
  colab: { nome: 'Colab', acao: 'Rodar no Colab', feito: 'No Colab', Icone: Cloud },
  claude: { nome: 'Claude Code', acao: 'Mandar para o Claude Code', feito: 'No Claude Code', Icone: SquareTerminal },
};
const ORDEM: AgenteDeAcao[] = ['cursor', 'claude', 'colab'];
const INTERVALO_DO_ACOMPANHAMENTO = 4000;

export function AcoesDeAgente({ alvo, aoEnviar }: { alvo: AlvoDasAcoes; aoEnviar?: (para: AgenteDeAcao) => void }) {
  const toast = useToast();
  const [outros, setOutros] = useState(false);
  const [enviando, setEnviando] = useState<AgenteDeAcao | null>(null);
  const [envio, setEnvio] = useState<EnvioDoPacket | null>(null);
  // Só avisa (toast e som) quando o desfecho chega com a tela aberta, não ao reabrir um packet que já tinha falhado.
  const acompanhando = useRef(false);
  const podeEnviarDireto = !!alvo.packetCode && !!alvo.packetStatus && PACKET_ENVIAVEL.has(alvo.packetStatus);
  const codigo = podeEnviarDireto ? alvo.packetCode! : null;
  const emCurso = !!envio && ENVIO_EM_CURSO.has(envio.status);

  useEffect(() => {
    if (!codigo) return;
    const ctl = new AbortController();
    apiRequest<unknown>(`packets/${encodeURIComponent(codigo)}/command`, { signal: ctl.signal })
      .then((v) => {
        const novo = mapearEnvio(v);
        if (novo) setEnvio((atual) => atual ?? novo);
      })
      .catch(() => undefined);
    return () => ctl.abort();
  }, [codigo]);

  useEffect(() => {
    if (!codigo || !emCurso) return;
    const t = setInterval(() => {
      apiRequest<unknown>(`packets/${encodeURIComponent(codigo)}/command`)
        .then((v) => {
          const novo = mapearEnvio(v);
          if (!novo) return;
          setEnvio(novo);
          if (!acompanhando.current) return;
          const ag = AGENTES[novo.agente];
          if (ENVIO_FALHOU.has(novo.status)) {
            acompanhando.current = false;
            tocarSom('erro');
            dizerDeBordo('evento-worker-caiu');
            toast.toast({ variant: 'danger', title: `O ${ag.nome} não começou`, description: motivoDaFalha(novo) });
          } else if (novo.status === 'done') {
            acompanhando.current = false;
            dizerDeBordo('evento-tarefa-concluida');
            toast.toast({ variant: 'ok', title: `${codigo} está no ${ag.nome}`, description: 'O Grok disparou o agente.' });
          }
        })
        .catch(() => undefined);
    }, INTERVALO_DO_ACOMPANHAMENTO);
    return () => clearInterval(t);
  }, [codigo, emCurso, toast]);

  const r = recomendarAgentes(alvo);
  const falhou = !!envio && ENVIO_FALHOU.has(envio.status);
  // O agente que falhou sai da recomendação; código que não foi pelo Cursor vai pelo Claude Code.
  if (falhou && envio) {
    r[envio.agente] = null;
    if (envio.agente === 'cursor') r.claude = 'o Cursor não rodou no Grok';
  }
  if (r.encerrado && !envio) return null;

  const recomendados = ORDEM.filter((k) => r[k]);
  const resto = ORDEM.filter((k) => !r[k]);
  const visiveis = [...recomendados, ...(outros || recomendados.length === 0 ? resto : [])];

  async function mandar(para: AgenteDeAcao) {
    if (enviando) return;
    const ag = AGENTES[para];
    if (!podeEnviarDireto) {
      tocarSom('sonar');
      pedirAoVega(pedidoAoVega(para, alvo));
      toast.toast({ variant: 'accent', title: `O Vega está mandando para o ${ag.nome}`, description: 'Ele monta o packet e envia; acompanhe na janela do Vega.' });
      return;
    }
    setEnviando(para);
    try {
      const v = await apiRequest<{ command_id?: string }>(`packets/${encodeURIComponent(alvo.packetCode!)}/send`, {
        method: 'POST',
        json: { to: para },
      });
      acompanhando.current = true;
      setEnvio({ id: String(v?.command_id ?? ''), agente: para, status: 'pending', erro: null });
      tocarSom('hiperespaco');
      toast.toast({ variant: 'ok', title: `${alvo.packetCode} foi para o ${ag.nome}`, description: 'O Grok recebe o comando e dispara o agente; acompanhe aqui.' });
      aoEnviar?.(para);
    } catch (e) {
      tocarSom('erro');
      toast.toast({ variant: 'danger', title: `Não mandei para o ${ag.nome}`, description: mensagemDeErro(e) });
    } finally {
      setEnviando(null);
    }
  }

  if (envio && !falhou) {
    const ag = AGENTES[envio.agente];
    const fase =
      envio.status === 'done'
        ? `${ag.feito} · ${alvo.packetCode}`
        : envio.status === 'acked'
          ? `O Grok recebeu · disparando o ${ag.nome}`
          : `Enviado ao Grok · ${ag.nome}`;
    return (
      <div className={estilos.raiz} data-testid="acoes-de-agente">
        <span key={envio.status} className={`${estilos.enviado} ${emCurso ? estilos.emCurso : ''}`} role="status">
          {emCurso ? (
            <LoaderCircle size={14} className={estilos.girando} aria-hidden="true" />
          ) : (
            <Check size={14} aria-hidden="true" />
          )}{' '}
          {fase}
        </span>
      </div>
    );
  }

  return (
    <div className={estilos.raiz} data-testid="acoes-de-agente">
      {falhou && envio ? (
        <div className={estilos.falha} role="alert">
          <TriangleAlert size={15} aria-hidden="true" />
          <span>
            <strong>O {AGENTES[envio.agente].nome} não começou.</strong> {motivoDaFalha(envio)}
          </span>
        </div>
      ) : null}
      <span className={estilos.rotulo}>
        {falhou ? 'Mandar por outro caminho' : recomendados.length ? 'Pronto para um agente' : 'Agentes'}
      </span>
      <div className={estilos.botoes}>
        {visiveis.map((k, i) => {
          const ag = AGENTES[k];
          const motivo = r[k];
          return (
            <button
              key={k}
              type="button"
              data-testid={`mandar-para-${k}`}
              className={`${estilos.botao} ${estilos[k] ?? ''} ${motivo ? estilos.recomendado : ''}`}
              style={{ animationDelay: `${i * 90}ms` }}
              disabled={enviando !== null}
              onClick={() => void mandar(k)}
              title={motivo ? `Recomendado: ${motivo}` : undefined}
            >
              <span className={estilos.icone} aria-hidden="true">
                {enviando === k ? <LoaderCircle size={15} className={estilos.girando} /> : <ag.Icone size={15} />}
              </span>
              <span className={estilos.texto}>
                <span>{ag.acao}</span>
                <span className={estilos.motivo}>{motivo ?? (podeEnviarDireto ? `envia ${alvo.packetCode}` : 'o Vega monta o packet')}</span>
              </span>
            </button>
          );
        })}
        {recomendados.length > 0 && resto.length > 0 && !outros ? (
          <button type="button" className={estilos.outro} onClick={() => setOutros(true)}>
            Outro agente <ChevronDown size={12} aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
