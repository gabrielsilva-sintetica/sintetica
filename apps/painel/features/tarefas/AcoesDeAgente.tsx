'use client';

// Botões "Mandar para o Cursor" e "Rodar no Colab": aparecem quando fazem sentido para a tarefa ou o packet aberto.
// Código (backend, front, API, testes, bug…) chama o Cursor; trabalho pesado (GPU, treino, dataset, render, lote…)
// chama o Colab; a ferramenta do packet manda mais que as palavras. Os recomendados entram em cascata; os outros
// ficam atrás de "Outro agente". Com packet ainda não pego, o clique já envia pela API (POST packets/{code}/send);
// sem packet, o Vega flutuante abre e monta o packet e envia. Tarefa encerrada ou packet já pego: nada aparece.
import React, { useState } from 'react';
import { useToast } from '@painel/ui';
import { Check, ChevronDown, Cloud, Cpu, LoaderCircle } from 'lucide-react';
import { apiRequest, mensagemDeErro } from '../../lib/http';
import { pedirAoVega } from '../../lib/foco-do-vega';
import { tocarSom } from '../../lib/sons';
import estilos from './acoes-de-agente.module.css';

export type AgenteDeAcao = 'cursor' | 'colab';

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
  if (a.ferramenta === 'cursor_cloud') cursor = 'o packet é do Cursor';
  else if (a.ferramenta === 'colab') colab = 'o packet é do Colab';
  else {
    const doColab = achou(texto, PALAVRAS_DO_COLAB);
    const doCursor = achou(texto, PALAVRAS_DO_CURSOR);
    if (doColab) colab = `trabalho pesado (${doColab})`;
    if (doCursor && !doColab) cursor = `trabalho de código (${doCursor})`;
    else if (doCursor) cursor = `também tem código (${doCursor})`;
  }
  return { cursor, colab, encerrado };
}

/** O que o Vega recebe quando ainda não há packet para enviar (exportada para teste). */
export function pedidoAoVega(para: AgenteDeAcao, a: AlvoDasAcoes): string {
  const alvo = `${a.tipo === 'packet' ? 'o packet' : 'a tarefa'} "${a.titulo}"${a.projeto ? ` do projeto ${a.projeto}` : ''}`;
  if (para === 'cursor') {
    return `Mande ${alvo} para o Cursor Cloud Agent: se não houver packet enviável, monte com rascunhar_packet (ferramenta cursor_cloud) e depois chame delegar_cursor. Faça direto e me diga o código do packet.`;
  }
  return `Rode ${alvo} no Colab: se for um script pronto, inicie com iniciar_job_colab; se não, monte o packet com rascunhar_packet (ferramenta colab) e despache com despachar_packet. Faça direto e me diga o que mandou.`;
}

const AGENTES: Record<AgenteDeAcao, { nome: string; acao: string; feito: string; Icone: typeof Cpu }> = {
  cursor: { nome: 'Cursor', acao: 'Mandar para o Cursor', feito: 'No Cursor', Icone: Cpu },
  colab: { nome: 'Colab', acao: 'Rodar no Colab', feito: 'No Colab', Icone: Cloud },
};

export function AcoesDeAgente({ alvo, aoEnviar }: { alvo: AlvoDasAcoes; aoEnviar?: (para: AgenteDeAcao) => void }) {
  const toast = useToast();
  const r = recomendarAgentes(alvo);
  const [outros, setOutros] = useState(false);
  const [enviando, setEnviando] = useState<AgenteDeAcao | null>(null);
  const [enviado, setEnviado] = useState<AgenteDeAcao | null>(null);
  if (r.encerrado && !enviado) return null;

  const recomendados = (['cursor', 'colab'] as const).filter((k) => r[k]);
  const resto = (['cursor', 'colab'] as const).filter((k) => !r[k]);
  const visiveis = [...recomendados, ...(outros || recomendados.length === 0 ? resto : [])];
  const podeEnviarDireto = !!alvo.packetCode && !!alvo.packetStatus && PACKET_ENVIAVEL.has(alvo.packetStatus);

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
      await apiRequest(`packets/${encodeURIComponent(alvo.packetCode!)}/send`, { method: 'POST', json: { to: para } });
      setEnviado(para);
      tocarSom('hiperespaco');
      toast.toast({ variant: 'ok', title: `${alvo.packetCode} foi para o ${ag.nome}`, description: 'O Grok recebe o comando e dispara o agente.' });
      aoEnviar?.(para);
    } catch (e) {
      tocarSom('erro');
      toast.toast({ variant: 'danger', title: `Não mandei para o ${ag.nome}`, description: mensagemDeErro(e) });
    } finally {
      setEnviando(null);
    }
  }

  if (enviado) {
    const ag = AGENTES[enviado];
    return (
      <div className={estilos.raiz} data-testid="acoes-de-agente">
        <span className={estilos.enviado} role="status">
          <Check size={14} aria-hidden="true" /> {ag.feito} · {alvo.packetCode}
        </span>
      </div>
    );
  }

  return (
    <div className={estilos.raiz} data-testid="acoes-de-agente">
      <span className={estilos.rotulo}>{recomendados.length ? 'Pronto para um agente' : 'Agentes'}</span>
      <div className={estilos.botoes}>
        {visiveis.map((k, i) => {
          const ag = AGENTES[k];
          const motivo = r[k];
          return (
            <button
              key={k}
              type="button"
              data-testid={`mandar-para-${k}`}
              className={`${estilos.botao} ${estilos[k]} ${motivo ? estilos.recomendado : ''}`}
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
