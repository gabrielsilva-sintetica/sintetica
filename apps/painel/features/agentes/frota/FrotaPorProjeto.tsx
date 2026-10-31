'use client';

// Frota por projeto: cada projeto com os Grok Bots dele e, dentro de cada bot, o que ele opera (chat do Claude Code,
// sessão do Antigravity, Cloud Agent do Cursor, VM, Gemini/ChatGPT/Grok/Claude no navegador, terminal), com o nome
// real, onde roda, a conta, o que está fazendo e a última mensagem. Clicar em qualquer um abre o Vega focado nele.
// A ferramenta aparece pela logo (Claude, ChatGPT, Gemini, Grok, Cursor…); o nome é o do chat ou da tarefa, como está lá.
import React from 'react';
import { ArrowUpRight, MessageSquareText } from 'lucide-react';
import { falarComAgente, type AgenteEmFoco } from '../../../lib/foco-do-vega';
import { tocarSom } from '../../../lib/sons';
import { LogoDoAgente } from '../../../components/vega/LogoDoAgente';
import { IconeDaCamada, SeloDaCamada } from '../../../components/frota/ManualDeBordo';
import { CAMADAS, COR_DA_CAMADA, nomeDaCamada, useManualDeBordo } from '../../../lib/camadas';
import {
  FUNCAO_DO_PAPEL,
  NOME_DO_LUGAR,
  NOME_DO_PAPEL,
  NOME_DO_STATUS,
  NOME_DO_TIPO,
  agruparPorProjeto,
  haQuanto,
  linkDoRef,
  type AgenteDaFrota,
  type Frota,
} from './frota-api';
import estilos from './frota.module.css';

/** O que o Vega precisa saber do agente clicado (o bot pai vem da própria frota). */
export function paraFoco(a: AgenteDaFrota, frota: Frota): AgenteEmFoco {
  const pai = a.pai ? frota.agentes.find((x) => x.slug === a.pai!.slug) : undefined;
  return {
    slug: a.slug,
    nome: a.nome,
    tipo: a.tipo,
    papel: a.papel,
    onde: a.onde,
    ref: a.ref,
    bot: a.tipo === 'grok_bot' ? null : pai ? { slug: pai.slug, nome: pai.nome } : a.pai ? { slug: a.pai.slug, nome: a.pai.nome } : null,
    projeto: a.projeto ?? pai?.projeto ?? null,
  };
}

export function abrirConversaCom(a: AgenteDaFrota, frota: Frota) {
  tocarSom('laser');
  falarComAgente(paraFoco(a, frota));
}

function Linha({ a, frota, nivel, largo = false }: { a: AgenteDaFrota; frota: Frota; nivel: 'bot' | 'agente'; largo?: boolean }) {
  const link = linkDoRef(a.ref);
  const papel = a.papel && a.papel !== 'hosted' ? NOME_DO_PAPEL[a.papel] : null;
  const ferramenta = NOME_DO_TIPO[a.tipo] ?? a.tipo;
  const central = nivel === 'bot' && !!a.papel && a.papel !== 'task_bot';
  const detalhe = [
    // central e Cobaia: o que fazem (o nome já diz quem são); bot de tarefa: o papel e a seção do Grok
    central ? FUNCAO_DO_PAPEL[a.papel!] ?? papel : nivel === 'bot' ? papel : null,
    a.onde && a.onde !== 'grok_bot' ? NOME_DO_LUGAR[a.onde] ?? a.onde : null,
    a.conta,
    a.secao && nivel === 'bot' && !central ? `seção ${a.secao}` : null,
  ].filter(Boolean);
  return (
    <li className={`${nivel === 'bot' ? estilos.linhaBot : estilos.linhaAgente} ${largo ? estilos.largo : ''}`} data-status={a.status}>
      <button
        type="button"
        className={estilos.alvo}
        onClick={() => abrirConversaCom(a, frota)}
        aria-label={`Abrir conversa do Vega com ${a.nome} (${ferramenta})`}
        title={[ferramenta, a.descricao ?? (a.papel ? FUNCAO_DO_PAPEL[a.papel] : null)].filter(Boolean).join(' · ')}
      >
        <span className={estilos.icone} data-status={a.status}>
          <LogoDoAgente tipo={a.tipo} provedor={a.provedor} tamanho={nivel === 'bot' ? 19 : 16} />
        </span>
        <span className={estilos.texto}>
          <span className={estilos.nome}>
            {a.nome} <SeloDaCamada camada={a.camada} compacto={nivel !== 'bot'} />
          </span>
          <span className={estilos.detalhe}>{detalhe.join(' · ')}</span>
          {a.execucao?.resumo ? <span className={estilos.agora}>{a.execucao.resumo}</span> : null}
          {a.ultimaMensagem ? (
            <span className={estilos.ultima}>
              {a.ultimaMensagem.volta ? '↙ ' : '↗ '}
              {a.ultimaMensagem.texto}
            </span>
          ) : null}
        </span>
        <span className={estilos.estado}>
          <span className={estilos.ponto} data-status={a.status} aria-hidden="true" />
          {NOME_DO_STATUS[a.status]}
          <span className={estilos.visto}>{haQuanto(a.vistoEm)}</span>
        </span>
        <span className={estilos.falar} aria-hidden="true">
          <MessageSquareText size={14} /> Falar
        </span>
      </button>
      {link ? (
        <a className={estilos.ref} href={link} target="_blank" rel="noreferrer" aria-label={`Abrir ${a.nome} onde ele roda`} title="Abrir onde ele roda">
          <ArrowUpRight size={14} />
        </a>
      ) : null}
    </li>
  );
}

/**
 * Frota por camada (2026-10-30): Diretores, Gerentes, Especialistas, Fábricas e Workers, cada um com a narrativa da
 * camada (nomes da API) e os agentes dela; o Sol (Vega) fica de fora, ele é quem despacha.
 */
export function FrotaPorCamada({ frota }: { frota: Frota }) {
  const { manual } = useManualDeBordo();
  const camadas = CAMADAS.filter((c) => c !== 'sol');
  return (
    <div className={estilos.grupos}>
      {camadas.map((c, i) => {
        const agentes = frota.agentes.filter((a) => a.camada === c);
        if (!agentes.length) return null;
        const trabalhando = agentes.filter((a) => a.status === 'busy').length;
        const narrativa = manual?.camadas.find((x) => x.camada === c)?.narrativa;
        return (
          <section
            key={c}
            className={estilos.grupo}
            style={{ animationDelay: `${i * 70}ms`, borderTopColor: COR_DA_CAMADA[c] }}
            data-camada={c}
          >
            <header className={estilos.cabecalho}>
              <h3 className={estilos.titulo}>
                <IconeDaCamada camada={c} tamanho={16} /> {nomeDaCamada(c, manual)}
              </h3>
              <span className={estilos.contagem}>
                {agentes.length} {agentes.length === 1 ? 'agente' : 'agentes'}
                {trabalhando ? <strong> · {trabalhando} trabalhando</strong> : null}
              </span>
            </header>
            {narrativa ? <p className={estilos.narrativaDaCamada}>{narrativa}</p> : null}
            <ul className={estilos.lista}>
              {agentes.map((a) => (
                <Linha key={a.slug} a={a} frota={frota} nivel={c === 'diretor' ? 'bot' : 'agente'} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

export function FrotaPorProjeto({ frota }: { frota: Frota }) {
  const grupos = agruparPorProjeto(frota);
  return (
    <div className={estilos.grupos}>
      {grupos.map((g, i) => {
        const total = g.bots.reduce((n, b) => n + 1 + b.agentes.length, g.soltos.length);
        const trabalhando = [...g.bots.flatMap((b) => [b.bot, ...b.agentes]), ...g.soltos].filter((a) => a.status === 'busy').length;
        return (
          <section key={g.chave} className={`${estilos.grupo} ${g.chave === '__central' ? estilos.grupoCentral : ''}`} style={{ animationDelay: `${i * 70}ms` }}>
            <header className={estilos.cabecalho}>
              <h3 className={estilos.titulo}>{g.titulo}</h3>
              <span className={estilos.contagem}>
                {total} {total === 1 ? 'agente' : 'agentes'}
                {trabalhando ? <strong> · {trabalhando} trabalhando</strong> : null}
              </span>
            </header>
            <ul className={estilos.lista}>
              {g.bots.map(({ bot, agentes }) => (
                <React.Fragment key={bot.slug}>
                  <Linha a={bot} frota={frota} nivel="bot" largo={agentes.length > 0} />
                  {agentes.length > 0 ? (
                    <li className={`${estilos.filhos} ${estilos.largo}`}>
                      <ul className={estilos.lista}>
                        {agentes.map((a) => (
                          <Linha key={a.slug} a={a} frota={frota} nivel="agente" />
                        ))}
                      </ul>
                    </li>
                  ) : null}
                </React.Fragment>
              ))}
              {g.soltos.map((a) => (
                <Linha key={a.slug} a={a} frota={frota} nivel="agente" />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
