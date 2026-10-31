// O que o Spider lê dos logs dos agentes (`painel.spider_logs`): quem manda log e quem está quieto, as filas e as latências,
// o fluxo em paralelo, os erros e pedidos que se repetem e as frases restritivas sem origem (R13: ele só aponta).
import React, { useMemo, useState } from 'react';
import { COR_DA_CAMADA, type Camada } from '../../lib/camadas';
import { haQuanto } from '../../components/spider/spider-api';
import type { AgenteDoLog, LogsDoSpider } from './api';
import { duracao } from './formatos';
import estilos from './spider-pagina.module.css';

const PESO: Record<string, number> = { diretor: 0, gerente: 1, fabrica: 2, agente: 3, worker: 4, sol: 5 };
const corDaCamada = (c: string) => COR_DA_CAMADA[c as Camada] ?? '#aeb9ca';
const minutosParado = (a: AgenteDoLog): number | null => {
  const t = Math.max(Date.parse(a.ultimoEventoEm ?? '') || 0, Date.parse(a.ultimaMensagemEm ?? '') || 0);
  return t ? (Date.now() - t) / 60000 : null;
};

/** Quem manda log: uma linha por agente, o mais calado primeiro dentro de cada camada. */
export function QuemMandaLog({ logs }: { logs: LogsDoSpider }) {
  const [todos, setTodos] = useState(false);
  const linhas = useMemo(() => {
    const ativos = logs.agentes.filter((a) => a.camada !== 'sol' && (todos || ['diretor', 'gerente', 'fabrica'].includes(a.camada) || a.eventos.erro + a.eventos.aviso + a.execucoes.total + a.mensagens > 0));
    return ativos.sort((a, b) => (PESO[a.camada] ?? 9) - (PESO[b.camada] ?? 9) || (minutosParado(b) ?? 1e9) - (minutosParado(a) ?? 1e9)).slice(0, todos ? 80 : 14);
  }, [logs, todos]);
  return (
    <div>
      <div className={estilos.tabelaLogs} role="table" aria-label={`Quem mandou log nas últimas ${logs.horas} horas`}>
        <div className={estilos.tabelaCabeca} role="row">
          <span role="columnheader">Agente</span>
          <span role="columnheader">Último log</span>
          <span role="columnheader">Eventos</span>
          <span role="columnheader">Execuções</span>
          <span role="columnheader">Pedidos do Spider</span>
        </div>
        {linhas.map((a) => {
          const parado = minutosParado(a);
          const quieto = (a.status === 'busy' || a.status === 'online') && (parado === null || parado > 45);
          return (
            <div key={a.slug} className={estilos.tabelaLinha} role="row" data-quieto={quieto && a.status === 'busy'}>
              <span className={estilos.agenteNome} role="cell">
                <i style={{ background: corDaCamada(a.camada) }} aria-hidden="true" />
                <span>
                  {a.nome}
                  <small>{a.camada} · {a.status || '—'}</small>
                </span>
              </span>
              <span role="cell" className={estilos.mono} data-alerta={quieto && a.status === 'busy'}>
                {parado === null ? 'nenhum' : haQuanto(new Date(Date.now() - parado * 60000).toISOString())}
              </span>
              <span role="cell" className={estilos.mono}>
                {a.eventos.erro + a.eventos.critico > 0 ? <b className={estilos.erro}>{a.eventos.erro + a.eventos.critico} erro</b> : null}
                {a.eventos.aviso > 0 ? <b className={estilos.aviso}> {a.eventos.aviso} aviso</b> : null}
                {a.eventos.erro + a.eventos.critico + a.eventos.aviso === 0 ? `${a.eventos.info} ok` : null}
              </span>
              <span role="cell" className={estilos.mono}>
                {a.execucoes.total === 0 ? '—' : `${a.execucoes.total}${a.execucoes.erro ? ` · ${a.execucoes.erro} erro` : ''}${a.execucoes.limite ? ` · ${a.execucoes.limite} limite` : ''}`}
              </span>
              <span role="cell" className={estilos.mono}>{a.pedidosDoSpider > 0 ? `${a.pedidosDoSpider} (${haQuanto(a.ultimoPedidoEm)})` : '—'}</span>
            </div>
          );
        })}
      </div>
      <button type="button" className={estilos.maisUm} onClick={() => setTodos((v) => !v)}>
        {todos ? 'Só os Diretores, Gerentes e quem tem atividade' : `Ver todos os ${logs.agentes.length} agentes`}
      </button>
    </div>
  );
}

/** Filas e latências por destino: pontos para o que está aberto e barras de mediana e cauda. */
export function Filas({ logs }: { logs: LogsDoSpider }) {
  const max = Math.max(1, ...logs.filas.map((f) => f.conclusaoP95 ?? f.conclusaoP50 ?? 0));
  if (!logs.filas.length) return <p className={estilos.vazio}>Nenhum comando na janela de {logs.horas} horas.</p>;
  return (
    <ul className={estilos.filas}>
      {logs.filas.slice(0, 10).map((f) => (
        <li key={f.alvo} className={estilos.fila}>
          <div className={estilos.filaNome}>
            <strong>{f.nome}</strong>
            <span className={estilos.mono}>
              {f.abertos + f.aceitos > 0 ? <b className={estilos.aviso}>{f.abertos + f.aceitos} em aberto</b> : 'sem fila'} · {f.feitos} feito{f.feitos === 1 ? '' : 's'}
              {f.falhos ? <b className={estilos.erro}> · {f.falhos} falhou</b> : null}
            </span>
          </div>
          <div className={estilos.barras} aria-label={`Conclusão: mediana ${duracao(f.conclusaoP50)}, cauda ${duracao(f.conclusaoP95)}`}>
            <div className={estilos.barraTrilho}>
              <span className={estilos.barraP95} style={{ width: `${((f.conclusaoP95 ?? 0) / max) * 100}%` }} />
              <span className={estilos.barraP50} style={{ width: `${((f.conclusaoP50 ?? 0) / max) * 100}%` }} />
            </div>
            <span className={estilos.mono}>mediana {duracao(f.conclusaoP50)} · cauda {duracao(f.conclusaoP95)}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Fluxo em paralelo: cada bot com fila mostra os agentes dele como pontos (cheio = ocupado, vazio = parado). */
export function FluxoEmParalelo({ logs }: { logs: LogsDoSpider }) {
  if (!logs.paralelismo.length) return <p className={estilos.vazio}>Nenhum bot com fila aberta: nada esperando em série.</p>;
  return (
    <ul className={estilos.paralelo}>
      {logs.paralelismo.map((p) => {
        const sugere = p.abertos >= 2 && p.ociosos >= 1;
        return (
          <li key={p.bot} className={estilos.paraleloItem} data-sugere={sugere}>
            <div>
              <strong>{p.nome}</strong>
              <span className={estilos.mono}>{p.abertos} em aberto · {p.ocupados} ocupado{p.ocupados === 1 ? '' : 's'} · {p.ociosos} parado{p.ociosos === 1 ? '' : 's'}</span>
            </div>
            <span className={estilos.pontos} aria-hidden="true">
              {Array.from({ length: Math.min(p.agentes, 18) }, (_, i) => (
                <i key={i} data-cheio={i < p.ocupados} />
              ))}
            </span>
            {sugere ? <p className={estilos.dica}>Dá para distribuir: um chat novo, uma worktree e uma branch por frente, em vez de esperar em fila.</p> : null}
          </li>
        );
      })}
    </ul>
  );
}

export function RepetidosEErros({ logs }: { logs: LogsDoSpider }) {
  return (
    <div className={estilos.duas}>
      <div>
        <h3 className={estilos.subtitulo}>Erros que se repetem</h3>
        {logs.erros.length === 0 ? (
          <p className={estilos.vazio}>Nenhum erro repetido nas últimas {logs.horas} horas.</p>
        ) : (
          <ul className={estilos.lista}>
            {logs.erros.slice(0, 6).map((e, i) => (
              <li key={i}>
                <span className={estilos.mono}>{e.agente} · {e.n}×</span>
                <p>{e.exemplo}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div>
        <h3 className={estilos.subtitulo}>Pedidos repetidos</h3>
        {logs.repetidos.length === 0 ? (
          <p className={estilos.vazio}>Nenhum pedido repetido palavra por palavra.</p>
        ) : (
          <ul className={estilos.lista}>
            {logs.repetidos.slice(0, 6).map((r, i) => (
              <li key={i}>
                <span className={estilos.mono}>{r.agente} · {r.n}× ({r.autor})</span>
                <p>{r.trecho}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/** As frases restritivas em notas dos agentes sem o Gabriel como origem (R13): o Spider só aponta; quem decide é ele. */
export function RegrasSemOrigem({ logs }: { logs: LogsDoSpider }) {
  if (!logs.regras.length) return <p className={estilos.vazio}>Nenhuma frase restritiva sem origem nas notas recentes dos agentes.</p>;
  return (
    <ul className={estilos.lista}>
      {logs.regras.map((r, i) => (
        <li key={i}>
          <span className={estilos.mono}>{r.fonte.replace('memoria:', 'nota · ')} · {r.titulo}</span>
          <p>{r.trecho}</p>
        </li>
      ))}
    </ul>
  );
}
