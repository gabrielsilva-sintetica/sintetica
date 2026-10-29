'use client';

// Rotinas do Vega (tabela painel.vega_routines): o backend roda cada uma no horário e abre uma conversa no Chat com
// o nome e a descrição da rotina. Aqui: próxima e última execução, rodar agora e ligar/desligar. Sem confirmação.

import React, { useState } from 'react';
import Link from 'next/link';
import { Button, Skeleton, useToast } from '@painel/ui';
import { CalendarClock, MessageSquare, Play, Power } from 'lucide-react';
import { ajustarRotina, rodarRotina, tempoRelativo, textoDaCadencia } from './api';
import { useRotinas } from './hooks';
import type { Rotina } from './types';
import { mensagemDeErro } from '../../lib/http';
import styles from './clientes.module.css';

const ESTADO: Record<NonNullable<Rotina['last_status']>, { nome: string; classe: string }> = {
  running: { nome: 'rodando', classe: styles.chipAccent },
  ok: { nome: 'ok', classe: styles.chipOk },
  error: { nome: 'falhou', classe: styles.chipDanger },
};

export function RotinasDoVega({ titulo = 'Rotinas do Vega' }: { titulo?: string }) {
  const { data, loading, error, reload, refresh } = useRotinas();
  const toast = useToast();
  const [ocupada, setOcupada] = useState<string | null>(null);

  async function rodar(r: Rotina) {
    setOcupada(r.slug);
    try {
      await rodarRotina(r.slug);
      toast.toast({
        variant: 'ok',
        title: `${r.title}: o Vega começou`,
        description: 'A conversa da rotina abriu no Chat; o resultado volta para a Carteira e o CRM.',
      });
      refresh();
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'A rotina não começou', description: mensagemDeErro(err) });
    } finally {
      setOcupada(null);
    }
  }

  async function ajustar(r: Rotina, campos: Record<string, unknown>) {
    setOcupada(r.slug);
    try {
      await ajustarRotina(r.slug, campos);
      toast.toast({ variant: 'ok', title: `${r.title}: horário salvo`, description: 'A próxima execução foi recalculada.' });
      refresh();
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'Não mudei o horário', description: mensagemDeErro(err) });
    } finally {
      setOcupada(null);
    }
  }

  async function alternar(r: Rotina) {
    setOcupada(r.slug);
    try {
      await ajustarRotina(r.slug, { enabled: !r.enabled });
      refresh();
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'Não mudei a rotina', description: mensagemDeErro(err) });
    } finally {
      setOcupada(null);
    }
  }

  return (
    <section className={styles.painel} aria-labelledby="rotinas-do-vega">
      <div className={styles.painelTopo}>
        <h2 id="rotinas-do-vega" className={styles.painelTitulo}>
          {titulo}
        </h2>
        <span className={styles.painelNota}>horário de Brasília · cada execução abre uma conversa no Chat</span>
      </div>

      {loading && !data ? (
        <div className={styles.rotinas}>
          <Skeleton height={132} borderRadius="var(--radius-md)" />
          <Skeleton height={132} borderRadius="var(--radius-md)" />
        </div>
      ) : error && !data ? (
        <div className={styles.vazio} role="alert">
          Não consegui ler as rotinas: {error}{' '}
          <button type="button" className={styles.filtro} onClick={reload}>
            Tentar de novo
          </button>
        </div>
      ) : !data || data.length === 0 ? (
        <div className={styles.vazio}>Nenhuma rotina cadastrada. Peça ao Vega no Chat: "crie uma rotina diária para…".</div>
      ) : (
        <ul className={styles.rotinas}>
          {data.map((r) => {
            const estado = r.last_status ? ESTADO[r.last_status] : null;
            return (
              <li key={r.slug} className={`${styles.rotina} ${r.enabled ? '' : styles.rotinaDesligada}`}>
                <div className={styles.rotinaTopo}>
                  <span className={styles.rotinaNome}>{r.title}</span>
                  <span className={`${styles.chip} ${r.enabled ? styles.chipOk : ''}`}>{r.enabled ? 'ligada' : 'desligada'}</span>
                </div>
                <p className={styles.rotinaTexto}>{r.description}</p>
                <div className={styles.rotinaMeta}>
                  <span className={`${styles.chip} ${styles.chipAccent}`}>
                    <CalendarClock size={11} aria-hidden="true" /> {textoDaCadencia(r)}
                  </span>
                  {r.enabled && r.next_run_at ? <span className={styles.chip}>próxima {tempoRelativo(r.next_run_at)}</span> : null}
                  {r.last_run_at ? (
                    <span className={`${styles.chip} ${estado?.classe ?? ''}`}>
                      última {tempoRelativo(r.last_run_at)}
                      {estado ? ` · ${estado.nome}` : ''}
                    </span>
                  ) : (
                    <span className={styles.chip}>ainda não rodou</span>
                  )}
                </div>
                <div className={styles.rotinaMeta}>
                  <label className={styles.rotinaHorario}>
                    <span>Horário</span>
                    <input
                      type="time"
                      className={styles.entrada}
                      defaultValue={r.at_time}
                      disabled={ocupada === r.slug}
                      onBlur={(e) => {
                        if (e.target.value && e.target.value !== r.at_time) void ajustar(r, { at_time: e.target.value });
                      }}
                      aria-label={`Horário da rotina ${r.title}`}
                    />
                  </label>
                  {r.cadence === 'weekly' ? (
                    <label className={styles.rotinaHorario}>
                      <span>Dia</span>
                      <select
                        className={styles.selecao}
                        value={r.weekday ?? 1}
                        disabled={ocupada === r.slug}
                        onChange={(e) => void ajustar(r, { weekday: Number(e.target.value) })}
                        aria-label={`Dia da semana da rotina ${r.title}`}
                      >
                        {['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'].map((d, i) => (
                          <option key={d} value={i}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : null}
                </div>
                {r.last_error ? <p className={styles.rotinaErro}>{r.last_error}</p> : null}
                <div className={styles.linhaDeAcoes}>
                  {r.last_thread_id ? (
                    <Link href="/chat" className={styles.filtro}>
                      <MessageSquare size={13} aria-hidden="true" /> Ver no Chat
                    </Link>
                  ) : null}
                  <Button
                    size="sm"
                    variant="ghost"
                    icon={<Power size={13} />}
                    onClick={() => void alternar(r)}
                    disabled={ocupada === r.slug}
                    aria-pressed={r.enabled}
                  >
                    {r.enabled ? 'Desligar' : 'Ligar'}
                  </Button>
                  <Button size="sm" variant="secondary" icon={<Play size={13} />} loading={ocupada === r.slug} onClick={() => void rodar(r)}>
                    Rodar agora
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
