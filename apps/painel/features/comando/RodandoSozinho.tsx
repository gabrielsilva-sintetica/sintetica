'use client';

// O que roda sozinho: as tarefas recorrentes entregues ao código e aos Grok Machines (tabela `painel.central_pulsos`),
// que mantêm a Central e o resto do painel vivos sem gastar IA do Vega. Mostra a nota do dia escrita pelo Grok Machine e,
// para cada tarefa, quem executa, de quanto em quanto tempo, a última vez e o resultado.
import React from 'react';
import { ha, situacaoDoPulso, type CentralPulso, type CentralResumo, type ExecutorDoPulso, type SituacaoDoPulso } from './central';
import c from './central.module.css';

const EXECUTOR: Record<ExecutorDoPulso, string> = { codigo: 'código', grok_machine: 'Grok Machine', vega: 'Vega' };
const SITUACAO: Record<SituacaoDoPulso, string> = { em_dia: 'em dia', atrasada: 'atrasada', erro: 'erro na última', nunca: 'ainda não rodou' };

function intervalo(min: number): string {
  if (min < 60) return `a cada ${min} min`;
  if (min % 60 === 0) return `a cada ${min / 60} h`;
  return `a cada ${(min / 60).toFixed(1).replace('.', ',')} h`;
}

function Tarefa({ p, agora }: { p: CentralPulso; agora: number | null }) {
  const s = situacaoDoPulso(p, agora);
  return (
    <li className={c.tarefa} data-situacao={s}>
      <div className={c.tarefaTopo}>
        <h4>{p.titulo}</h4>
        <span className={c.selo} data-situacao={s}>
          <span className={c.ponto} aria-hidden="true" />
          {SITUACAO[s]}
        </span>
      </div>
      <p className={c.tarefaDescricao}>{p.descricao}</p>
      <p className={c.tarefaMeta}>
        <span>{EXECUTOR[p.executor]}</span>
        <span>{intervalo(p.intervaloMin)}</span>
        <span>última {ha(p.ultimaEm, agora)}</span>
        <span>
          {p.execucoes} execuç{p.execucoes === 1 ? 'ão' : 'ões'}
        </span>
      </p>
      {p.erro ? <p className={c.tarefaErro}>{p.erro}</p> : p.resumo && p.slug !== 'central-nota-do-dia' ? <p className={c.tarefaResumo}>{p.resumo}</p> : null}
    </li>
  );
}

export function RodandoSozinho({ central, agora }: { central: CentralResumo | null; agora: number | null }) {
  if (!central) return <p className={c.vazio}>Lendo as tarefas recorrentes…</p>;
  const nota = central.pulsos.find((p) => p.slug === 'central-nota-do-dia');
  return (
    <div className={c.sozinho}>
      {nota?.resumo ? (
        <figure className={c.nota}>
          <figcaption>Nota do dia · escrita pelo Grok Machine {ha(nota.ultimaEm, agora)}</figcaption>
          <blockquote>{nota.resumo}</blockquote>
        </figure>
      ) : (
        <p className={c.vazio}>A nota do dia aparece quando o Grok Machine rodar a rotina &ldquo;Nota do dia da Central de Comando&rdquo;.</p>
      )}
      {central.pulsos.length === 0 ? (
        <p className={c.vazio}>Nenhuma tarefa recorrente registrada ainda.</p>
      ) : (
        <ul className={c.tarefas}>
          {central.pulsos.map((p) => (
            <Tarefa key={p.slug} p={p} agora={agora} />
          ))}
        </ul>
      )}
    </div>
  );
}
