'use client';

// Linha do tempo de um cliente: tarefas comerciais (com prazo e "feita"), notas, reuniões, ligações e tudo que o Vega
// registra (leituras do Drive e do repositório, pesquisas). Usada na tela do Cliente e na gaveta do negócio do CRM.

import React, { useState } from 'react';
import { Button, useToast } from '@painel/ui';
import {
  CalendarClock,
  FileText,
  GitBranch,
  HardDrive,
  ListChecks,
  Mail,
  NotebookPen,
  Phone,
  Plus,
  Sparkles,
  Telescope,
  Users,
  ExternalLink,
} from 'lucide-react';
import { criarAtividade, dataCurta, salvarAtividade, tempoRelativo } from './api';
import { Markdown } from './Markdown';
import { VazioDaSecao } from './pecas/VazioDaSecao';
import { type Atividade, NOME_DA_ATIVIDADE, type TipoDeAtividade } from './types';
import { mensagemDeErro } from '../../lib/http';
import styles from './clientes.module.css';

const ICONE: Record<TipoDeAtividade, React.ComponentType<{ size?: number }>> = {
  task: ListChecks,
  note: NotebookPen,
  meeting: Users,
  call: Phone,
  email: Mail,
  research: Telescope,
  drive: HardDrive,
  repo: GitBranch,
  proposal: FileText,
  vega: Sparkles,
};

const TIPOS_DO_FORMULARIO: TipoDeAtividade[] = ['task', 'note', 'meeting', 'call'];

function doVega(a: Atividade): boolean {
  return a.created_by === 'panel_agent' || a.kind === 'vega';
}

export function Atividades({
  slug,
  atividades,
  negocioId,
  aoMudar,
  limite = 40,
}: {
  slug: string;
  atividades: Atividade[];
  negocioId?: string;
  aoMudar: () => void;
  limite?: number;
}) {
  const toast = useToast();
  const [tipo, setTipo] = useState<TipoDeAtividade>('task');
  const [titulo, setTitulo] = useState('');
  const [prazo, setPrazo] = useState('');
  const [corpo, setCorpo] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [filtro, setFiltro] = useState<'tudo' | 'tarefas' | 'vega'>('tudo');

  const abertasPrimeiro = [...atividades].sort((a, b) => {
    const aAberta = a.kind === 'task' && !a.done_at ? 0 : 1;
    const bAberta = b.kind === 'task' && !b.done_at ? 0 : 1;
    return aAberta - bAberta || b.created_at.localeCompare(a.created_at);
  });
  const visiveis = abertasPrimeiro
    .filter((a) => (filtro === 'tarefas' ? a.kind === 'task' : filtro === 'vega' ? doVega(a) : true))
    .slice(0, limite);

  async function registrar(e: React.FormEvent) {
    e.preventDefault();
    if (!titulo.trim()) return;
    setSalvando(true);
    try {
      await criarAtividade(slug, {
        kind: tipo,
        title: titulo.trim(),
        body_md: corpo.trim() || undefined,
        due_at: tipo === 'task' && prazo ? new Date(`${prazo}T12:00:00-03:00`).toISOString() : undefined,
        deal_id: negocioId,
      });
      setTitulo('');
      setPrazo('');
      setCorpo('');
      aoMudar();
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'Não registrei a atividade', description: mensagemDeErro(err) });
    } finally {
      setSalvando(false);
    }
  }

  async function alternarFeita(a: Atividade) {
    try {
      await salvarAtividade(a.id, { done: !a.done_at });
      aoMudar();
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'Não atualizei a tarefa', description: mensagemDeErro(err) });
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-md)' }}>
      <form className={styles.formulario} onSubmit={registrar} aria-label="Registrar atividade">
        <div className={styles.segmentado} role="radiogroup" aria-label="Tipo da atividade">
          {TIPOS_DO_FORMULARIO.map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={tipo === t}
              className={`${styles.segmento} ${tipo === t ? styles.segmentoAtivo : ''}`}
              onClick={() => setTipo(t)}
            >
              {NOME_DA_ATIVIDADE[t]}
            </button>
          ))}
        </div>
        <div className={styles.campos}>
          <label className={`${styles.campo} ${tipo === 'task' ? '' : styles.campoInteiro}`}>
            <span className={styles.rotulo}>{tipo === 'task' ? 'O que fazer' : 'Título'}</span>
            <input
              className={styles.entrada}
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder={tipo === 'task' ? 'Ex.: mandar a proposta revisada' : 'Ex.: reunião de alinhamento'}
              maxLength={200}
            />
          </label>
          {tipo === 'task' ? (
            <label className={styles.campo}>
              <span className={styles.rotulo}>Prazo</span>
              <input className={styles.entrada} type="date" value={prazo} onChange={(e) => setPrazo(e.target.value)} />
            </label>
          ) : null}
          <label className={`${styles.campo} ${styles.campoInteiro}`}>
            <span className={styles.rotulo}>Detalhes (opcional)</span>
            <textarea
              className={styles.areaTexto}
              style={{ minHeight: 72 }}
              value={corpo}
              onChange={(e) => setCorpo(e.target.value)}
              placeholder="Markdown curto: decisões, combinados, links"
            />
          </label>
        </div>
        <div className={styles.linhaDeAcoes}>
          <Button type="submit" size="sm" icon={<Plus size={14} />} loading={salvando} disabled={!titulo.trim()}>
            Registrar
          </Button>
        </div>
      </form>

      <div className={styles.filtros} role="group" aria-label="Filtrar atividades">
        {(
          [
            ['tudo', 'Tudo'],
            ['tarefas', 'Tarefas'],
            ['vega', 'Do Vega'],
          ] as const
        ).map(([id, nome]) => (
          <button
            key={id}
            type="button"
            aria-pressed={filtro === id}
            className={`${styles.filtro} ${filtro === id ? styles.filtroAtivo : ''}`}
            onClick={() => setFiltro(id)}
          >
            {nome}
          </button>
        ))}
        <span className={styles.painelNota} style={{ marginLeft: 'auto' }}>
          {atividades.length} {atividades.length === 1 ? 'registro' : 'registros'}
        </span>
      </div>

      {visiveis.length === 0 ? (
        <VazioDaSecao
          arte="empty-activities"
          titulo={filtro === 'vega' ? 'O Vega ainda não registrou nada aqui' : filtro === 'tarefas' ? 'Nenhuma tarefa ainda' : 'Nenhuma atividade ainda'}
          texto={
            filtro === 'vega'
              ? 'A rotina diária e o botão "Atualizar com o Vega" gravam cada leitura.'
              : 'Registre a primeira tarefa ou nota no formulário acima.'
          }
        />
      ) : (
        <ol className={styles.linhaDoTempo} aria-label="Linha do tempo">
          {visiveis.map((a) => {
            const Icone = ICONE[a.kind];
            const tarefa = a.kind === 'task';
            const atrasada = tarefa && !a.done_at && a.due_at && new Date(a.due_at).getTime() < Date.now();
            return (
              <li key={a.id} className={styles.evento}>
                <span className={`${styles.eventoMarca} ${doVega(a) ? styles.eventoMarcaVega : ''}`} aria-hidden="true">
                  <Icone size={9} />
                </span>
                <div className={styles.eventoTitulo}>
                  {tarefa ? (
                    <input
                      type="checkbox"
                      className={styles.caixa}
                      checked={!!a.done_at}
                      onChange={() => void alternarFeita(a)}
                      aria-label={a.done_at ? `Reabrir: ${a.title}` : `Marcar como feita: ${a.title}`}
                    />
                  ) : null}
                  <span className={a.done_at ? styles.eventoFeito : undefined}>{a.title}</span>
                </div>
                <div className={styles.eventoMeta}>
                  <span className={`${styles.chip} ${doVega(a) ? styles.chipAccent : ''}`}>
                    {doVega(a) ? 'Vega' : NOME_DA_ATIVIDADE[a.kind]}
                  </span>
                  {doVega(a) && a.kind !== 'vega' ? <span>{NOME_DA_ATIVIDADE[a.kind]}</span> : null}
                  <span>{tempoRelativo(a.created_at)}</span>
                  {a.due_at ? (
                    <span className={`${styles.chip} ${atrasada ? styles.chipDanger : styles.chipWarm}`}>
                      <CalendarClock size={11} /> {dataCurta(a.due_at)}
                    </span>
                  ) : null}
                  {a.source_url ? (
                    <a href={a.source_url} target="_blank" rel="noreferrer noopener" className={styles.chip}>
                      <ExternalLink size={11} /> abrir
                    </a>
                  ) : null}
                </div>
                {a.body_md ? (
                  <div className={styles.eventoCorpo}>
                    <Markdown texto={a.body_md} />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
