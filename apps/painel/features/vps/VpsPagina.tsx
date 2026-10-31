'use client';

// A página /vps: a fila de pedidos do painel para o Claude Code da VPS (assinatura). Mostra o uso (execuções e minutos em 5 h,
// 24 h e 7 dias, sem trava), cada pedido com o estado, o tempo e a saída, e um formulário para gravar um pedido à mão.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Seletor, Skeleton, numeroDaTela } from '@painel/ui';
import { haQuanto } from '../../components/spider/spider-api';
import { mensagemDeErro } from '../../lib/http';
import { dizerDeBordo, tocarSom } from '../../lib/sons';
import { useEmDemonstracao } from '../../lib/use-demo';
import h from '../../app/(painel)/home.module.css';
import s from '../spider/spider-pagina.module.css';
import v from './vps-pagina.module.css';
import { buscarFila, buscarPedido, criarPedido, duracao, type AgenteDaVps, type FilaDaVps, type PedidoDaVps, type RepoDaVps, type TipoDoGpt } from './api';

const NOME_DO_AGENTE: Record<AgenteDaVps, string> = { edwin: 'Edwin', distilla: 'Distilla', spider: 'Spider', gpt: 'Oficina GPT' };
// a Oficina GPT (ChatGPT web no Chrome da VPS) atende quatro tipos; o resultado fica em arquivo na VPS
const TIPOS_DO_GPT = [
  { valor: 'imagem', rotulo: 'Imagem', detalhe: 'na resolução original' },
  { valor: 'documento', rotulo: 'Documento', detalhe: 'processar e resumir' },
  { valor: 'edicao', rotulo: 'Edição', detalhe: 'texto final editado' },
  { valor: 'codigo', rotulo: 'Código simples', detalhe: 'arquivos por bloco' },
];
const TEXTO_DO_ESTADO = { fila: 'na fila', rodando: 'rodando', feito: 'feito', erro: 'erro' } as const;
const FILTRO = [
  { valor: 'todos', rotulo: 'Todos os agentes' },
  ...(Object.keys(NOME_DO_AGENTE) as AgenteDaVps[]).map((a) => ({ valor: a, rotulo: NOME_DO_AGENTE[a] })),
];
const REPOS = [
  { valor: 'sintetica', rotulo: 'sintetica', detalhe: 'painel, agentes, contexto' },
  { valor: 'aprendizado-frontend', rotulo: 'aprendizado-frontend', detalhe: 'front-end do Distilla' },
];
const ALVO = (Object.keys(NOME_DO_AGENTE) as AgenteDaVps[]).map((a) => ({ valor: a, rotulo: NOME_DO_AGENTE[a] }));

function CartaoDoPedido({ p }: { p: PedidoDaVps }) {
  const [aberto, setAberto] = useState(false);
  const [saida, setSaida] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const abrir = async () => {
    const abrindo = !aberto;
    setAberto(abrindo);
    if (abrindo && saida === null) {
      try {
        setSaida((await buscarPedido(p.id)).saida || '(sem saída ainda)');
      } catch (e) {
        setErro(mensagemDeErro(e));
      }
    }
  };
  return (
    <li className={s.caso} data-gravidade={p.estado === 'erro' ? 'alerta' : p.estado === 'feito' ? 'info' : 'aviso'}>
      <span className={s.casoPonto} aria-hidden="true" />
      <div className={s.casoCorpo}>
        <div className={s.casoTopo}>
          <strong>{p.titulo}</strong>
          <span className={s.casoAlvo}>{NOME_DO_AGENTE[p.agente]} · {p.agente === 'gpt' ? (p.tipo ?? 'gpt').replace('gpt-', '') : p.repo}</span>
        </div>
        <p>
          {TEXTO_DO_ESTADO[p.estado]}
          {p.estado === 'feito' || p.estado === 'erro' ? ` em ${duracao(p.duracaoMs)}` : ''}
          {p.erro ? `: ${p.erro}` : ''}
        </p>
        <div className={s.casoRodape}>
          <span>criado {haQuanto(p.criadoEm)}{p.pedidoPor ? ` por ${p.pedidoPor}` : ''}</span>
          {p.tentativas > 1 ? <span>{p.tentativas} tentativas</span> : null}
          {p.estado === 'feito' || p.estado === 'erro' ? (
            <span>
              {p.tokensEntrada + p.tokensSaida > 0 ? `${((p.tokensEntrada + p.tokensSaida) / 1000).toFixed(1)} mil tokens · ` : ''}
              estimado na API US$ {p.custoEstimadoUsd.toFixed(2)}
            </span>
          ) : null}
          {p.saidaChars > 0 || p.estado === 'feito' ? (
            <button type="button" className={v.link} onClick={abrir}>
              {aberto ? 'fechar a saída' : 'ver a saída'}
            </button>
          ) : null}
        </div>
        {aberto ? <pre className={v.saida}>{erro ?? saida ?? 'Lendo…'}</pre> : null}
      </div>
    </li>
  );
}

function NovoPedido({ aoCriar }: { aoCriar: () => void }) {
  const [agente, setAgente] = useState<AgenteDaVps>('distilla');
  const [repo, setRepo] = useState<RepoDaVps>('sintetica');
  const [tipoGpt, setTipoGpt] = useState<TipoDoGpt>('imagem');
  const [titulo, setTitulo] = useState('');
  const [prompt, setPrompt] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; texto: string } | null>(null);
  const [enviando, setEnviando] = useState(false);
  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    try {
      const id = await criarPedido({ agente, repo, titulo: titulo.trim(), prompt: prompt.trim(), ...(agente === 'gpt' ? { ref: { tipo: tipoGpt } } : {}) });
      tocarSom('powerup');
      setMsg({ ok: true, texto: `Pedido ${id.slice(0, 8)} na fila.` });
      setTitulo('');
      setPrompt('');
      aoCriar();
    } catch (err) {
      setMsg({ ok: false, texto: mensagemDeErro(err) });
    } finally {
      setEnviando(false);
    }
  };
  return (
    <form className={v.form} onSubmit={enviar} aria-label="Novo pedido para a VPS">
      <div className={v.linha}>
        <Seletor rotulo="Quem roda" valor={agente} opcoes={ALVO} aoMudar={(x) => setAgente(x as AgenteDaVps)} variante="campo" />
        {agente === 'gpt' ? (
          <Seletor rotulo="Tipo" valor={tipoGpt} opcoes={TIPOS_DO_GPT} aoMudar={(x) => setTipoGpt(x as TipoDoGpt)} variante="campo" />
        ) : (
          <Seletor rotulo="Pasta do repositório" valor={repo} opcoes={REPOS} aoMudar={(x) => setRepo(x as RepoDaVps)} variante="campo" />
        )}
      </div>
      <input className={v.campo} value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Título do pedido" maxLength={160} aria-label="Título do pedido" required />
      <textarea className={v.campo} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder={agente === 'gpt' ? (tipoGpt === 'imagem' ? 'O prompt da imagem, no método PromptLens' : 'O pedido completo: o ChatGPT da VPS abre conversa nova') : 'O pedido completo: o Claude Code da VPS não vê outra conversa'} rows={5} aria-label="Pedido" required />
      <div className={s.acoes}>
        <button type="submit" className={s.botao} disabled={enviando || titulo.trim().length < 3 || prompt.trim().length < 10}>
          {enviando ? 'Gravando…' : 'Gravar na fila'}
        </button>
        {msg ? (
          <span className={s.acaoTexto} role="status" data-ok={msg.ok}>
            {msg.texto}
          </span>
        ) : null}
      </div>
    </form>
  );
}

export function VpsPagina() {
  const demo = useEmDemonstracao();
  const [filtro, setFiltro] = useState<AgenteDaVps | 'todos'>('todos');
  const [dados, setDados] = useState<FilaDaVps | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const emCurso = useRef<AbortController | null>(null);

  const recarregar = useCallback(() => {
    emCurso.current?.abort();
    const c = new AbortController();
    emCurso.current = c;
    buscarFila(filtro, c.signal)
      .then((d) => {
        if (c.signal.aborted) return;
        setDados((antes) => {
          const rodavam = new Set(antes?.pedidos.filter((x) => x.estado === 'rodando').map((x) => x.id));
          if (d.pedidos.some((x) => x.estado === 'feito' && rodavam.has(x.id))) dizerDeBordo('evento-pedido-vps-pronto');
          return d;
        });
        setErro(null);
      })
      .catch((e) => {
        if (!c.signal.aborted) setErro(mensagemDeErro(e));
      });
  }, [filtro]);

  useEffect(() => {
    if (demo) return;
    recarregar();
    const t = window.setInterval(recarregar, 10_000);
    return () => {
      window.clearInterval(t);
      emCurso.current?.abort();
    };
  }, [recarregar, demo]);

  const n = numeroDaTela('vps');
  const uso = dados?.uso;
  return (
    <div className={h.pagina}>
      <p className={h.eyebrow}>
        [{n} / VPS]<span className={h.eyebrowDim}>Claude Code 24 h · assinatura, sem token de API</span>
      </p>
      <h1 className={h.display}>
        VPS <span className={h.displayAcento}>a fila</span>
      </h1>
      <p className={h.lead}>
        Edwin, Distilla e o diagnóstico do Spider que pede repositório rodam como Claude Code no computador 24 h; a Oficina GPT (ChatGPT no navegador da VPS) faz imagem, documento, edição e código simples. O painel só grava o pedido aqui; o executor da VPS pega, roda e devolve a saída. Cada execução fica registrada no uso do painel.
      </p>
      <ul className={s.placar}>
        <li>
          <span>Na fila</span>
          <strong>{dados ? dados.fila : '—'}</strong>
        </li>
        <li>
          <span>Rodando</span>
          <strong>{dados ? dados.rodando : '—'}</strong>
        </li>
        <li>
          <span>Execuções 5 h · 24 h · 7 d</span>
          <strong>{uso ? `${uso.execucoes5h} · ${uso.execucoes24h} · ${uso.execucoes7d}` : '—'}</strong>
        </li>
        <li>
          <span>Minutos 5 h · 24 h</span>
          <strong>{uso ? `${uso.minutos5h} · ${uso.minutos24h}` : '—'}</strong>
        </li>
      </ul>
      {uso ? <p className={s.acaoTexto}>A assinatura tem limite de uso por janela de 5 h; estimado na API nos últimos 7 dias: US$ {uso.custoEstimado7dUsd.toFixed(2)} (não é cobrado).</p> : null}

      <h2 className={s.subtitulo}>Novo pedido</h2>
      <NovoPedido aoCriar={recarregar} />

      <h2 className={s.subtitulo}>Pedidos</h2>
      <div className={v.filtroLinha}>
        <Seletor rotulo="Filtrar por agente" valor={filtro} opcoes={FILTRO} aoMudar={(x) => setFiltro(x as AgenteDaVps | 'todos')} variante="filtro" />
      </div>
      {erro && !dados ? <p className={s.vazio}>Não deu para ler a fila: {erro}</p> : null}
      {!dados && !erro ? <Skeleton /> : null}
      {dados && dados.pedidos.length === 0 ? <p className={s.vazio}>Nenhum pedido ainda. O primeiro entra quando o Edwin, o Distilla ou o Spider pedirem.</p> : null}
      {dados && dados.pedidos.length > 0 ? (
        <ul className={`${s.casos} ${v.umaColuna}`}>
          {dados.pedidos.map((p) => (
            <CartaoDoPedido key={p.id} p={p} />
          ))}
        </ul>
      ) : null}
    </div>
  );
}
