'use client';

// Clientes → Comercial (/clientes/comercial), a visualização principal da seção: a carta de navegação comercial com o
// HUD de jogo (carga no funil, porto, passagem pelos portais, tempo parado, contatos da semana, WhatsApp e alertas),
// o canal comercial (o rádio das últimas interações) e a lista do que está atrasado. Tudo é dado real do CRM, das
// atividades e do WhatsApp; sem a rota do WhatsApp no ar, o HUD diz isso e não inventa número.

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ErrorState, PageHeader, Skeleton, rotuloDaTela } from '@painel/ui';
import { AudioLines, MessageCircle, Radio, Siren } from 'lucide-react';
import { anunciar, anuncioDoMovimento, tocarSom } from '../../../lib/sons';
import { conversarPorVoz } from '../../../lib/foco-do-vega';
import { formatarValor, tempoRelativo } from '../api';
import { ETAPAS, NOME_DA_ATIVIDADE } from '../types';
import { VazioDaSecao } from '../pecas/VazioDaSecao';
import { CartaComercial } from './CartaComercial';
import { metricasDoComercial, montarCarta, type Formato, type MetricasDoComercial } from './carta';
import { interacoesRecentes, transmissaoDasInteracoes, type Interacao } from './radio-comercial';
import { useComercial, type WhatsAppDoComercial } from './useComercial';
import estilos from './comercial.module.css';

function useMidia(consulta: string): boolean {
  const [bate, setBate] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(consulta);
    const aplicar = () => setBate(mq.matches);
    aplicar();
    mq.addEventListener('change', aplicar);
    return () => mq.removeEventListener('change', aplicar);
  }, [consulta]);
  return bate;
}

/** Relógio da carta: o brilho e os atrasos andam sozinhos (um passo por minuto). */
function useMinuto(): number {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setAgora(Date.now()), 60_000);
    return () => window.clearInterval(t);
  }, []);
  return agora;
}

export function Comercial() {
  const retrato = useMidia('(max-width: 640px), (orientation: portrait) and (max-width: 1024px)');
  const formato: Formato = retrato ? 'retrato' : 'paisagem';
  const agora = useMinuto();
  const { deals, clientes, atividades, whatsapp, carregando, carregandoAtividades, erro, recarregar } = useComercial();

  const metricas = useMemo(() => (deals ? metricasDoComercial(deals, atividades, whatsapp.metricas, agora) : null), [deals, atividades, whatsapp.metricas, agora]);
  const carta = useMemo(
    () => (deals && clientes ? montarCarta({ deals, clientes, atividades, whatsapp: whatsapp.metricas, formato, agora }) : null),
    [deals, clientes, atividades, whatsapp.metricas, formato, agora],
  );
  const nomes = useMemo(() => {
    const m = new Map<string, string>();
    clientes?.forEach((c) => m.set(c.slug, c.name));
    deals?.forEach((d) => m.set(d.client.slug, d.client.name));
    return m;
  }, [clientes, deals]);
  const recentes = useMemo(() => interacoesRecentes(atividades, whatsapp.mensagens, nomes, 10), [atividades, whatsapp.mensagens, nomes]);
  const porEmpresa = useMemo(() => {
    const m = new Map<string, Interacao[]>();
    nomes.forEach((_, slug) => m.set(slug, interacoesRecentes(atividades, whatsapp.mensagens, nomes, 6, slug)));
    return m;
  }, [atividades, whatsapp.mensagens, nomes]);
  const canalGeral = useMemo(() => transmissaoDasInteracoes('comercial', recentes), [recentes]);

  // som do comercial de verdade: negócio mudando de etapa ao vivo (avanço, recuo, ganho, perda) e o sonar dos atrasos
  const antes = useRef<Map<string, { stage: string; outcome: string }> | null>(null);
  useEffect(() => {
    if (!deals) return;
    const agoraMap = new Map(deals.map((d) => [d.id, { stage: d.stage, outcome: d.outcome }]));
    if (antes.current) {
      for (const d of deals) {
        const a = antes.current.get(d.id);
        if (!a) {
          tocarSom('moeda');
          continue;
        }
        if (a.stage !== d.stage || a.outcome !== d.outcome) {
          const anuncio = anuncioDoMovimento(
            ETAPAS.map((e) => e.id),
            a.stage,
            d.stage,
            d.outcome,
          );
          if (anuncio) anunciar(anuncio);
          else tocarSom('hiperespaco');
        }
      }
    }
    antes.current = agoraMap;
  }, [deals]);
  const sonar = useRef(false);
  useEffect(() => {
    if (sonar.current || !metricas || carregandoAtividades) return;
    sonar.current = true;
    if (metricas.atrasados.length > 0) tocarSom('sonar');
  }, [metricas, carregandoAtividades]);

  const [pedidoDoCanal, setPedidoDoCanal] = useState(0);

  return (
    <div className={estilos.pagina}>
      <PageHeader
        eyebrow={rotuloDaTela('comercial', 'Comercial')}
        title="Carta de navegação comercial"
        description="Cada negócio é um cargueiro na rota do funil: o tamanho é o valor, o brilho é o último contato e o alerta pisca quando um passo venceu. Os portais são as etapas; a sede da Sintetica é o porto, com a carteira em órbita."
      />

      {erro ? (
        <ErrorState title="Não consegui carregar o comercial" message={erro} onRetry={recarregar} />
      ) : carregando || !carta || !metricas ? (
        <div className={estilos.esqueleto}>
          <Skeleton height={120} borderRadius="var(--radius-lg)" />
          <Skeleton height={520} borderRadius="var(--radius-lg)" />
        </div>
      ) : deals && deals.length === 0 && carta.planetas.length === 0 ? (
        <VazioDaSecao arte="empty-pipeline" titulo="A rota está vazia" texto="Crie o primeiro lead no CRM e ele aparece aqui como uma nave no portal de entrada." />
      ) : (
        <>
          <HudComercial m={metricas} whatsapp={whatsapp} carregandoAtividades={carregandoAtividades} />
          <div className={estilos.grade}>
            <CartaComercial carta={carta} etapas={metricas.etapas} interacoes={porEmpresa} canalGeral={canalGeral} pedidoDoCanal={pedidoDoCanal} />
            <div className={estilos.lateral}>
              <CanalComercial
                recentes={recentes}
                carregando={carregandoAtividades}
                whatsapp={whatsapp}
                aoOuvir={canalGeral ? () => setPedidoDoCanal((n) => n + 1) : undefined}
              />
              <Alertas m={metricas} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Medidor({ valor, maximo, alerta = false }: { valor: number; maximo: number; alerta?: boolean }) {
  const pct = maximo > 0 ? Math.max(4, Math.min(100, (valor / maximo) * 100)) : 0;
  return (
    <span className={`${estilos.medidor} ${alerta ? estilos.medidorAlerta : ''}`} aria-hidden="true">
      <i style={{ width: `${pct}%` }} />
    </span>
  );
}

function HudComercial({ m, whatsapp, carregandoAtividades }: { m: MetricasDoComercial; whatsapp: WhatsAppDoComercial; carregandoAtividades: boolean }) {
  const passagens = m.etapas.filter((e) => e.passagem !== null);
  const dias = m.etapas.filter((e) => e.id !== 'closed');
  const maiorDias = Math.max(1, ...dias.map((e) => e.diasMedios ?? 0));
  return (
    <section className={estilos.hud} aria-label="Painel de bordo do comercial">
      <div className={`${estilos.hudPeca} ${estilos.hudDestaque}`}>
        <p className={estilos.hudRotulo}>Carga no funil</p>
        <p className={estilos.hudNumero}>{formatarValor(m.valorAberto)}</p>
        <p className={estilos.hudSub}>
          {m.abertos} {m.abertos === 1 ? 'nave em rota' : 'naves em rota'}
          {m.semTicket ? ` · ${m.semTicket} sem ticket` : ''} · valor em 12 meses
        </p>
      </div>
      <div className={estilos.hudPeca}>
        <p className={estilos.hudRotulo}>Porto (ganhos)</p>
        <p className={estilos.hudNumero}>{formatarValor(m.valorGanho)}</p>
        <p className={estilos.hudSub}>
          {m.ganhos} {m.ganhos === 1 ? 'ganho' : 'ganhos'} · {m.perdidos} {m.perdidos === 1 ? 'perdido' : 'perdidos'}
          {m.vitoria !== null ? ` · vitória ${m.vitoria}%` : ''}
        </p>
      </div>
      <div className={estilos.hudPeca}>
        <p className={estilos.hudRotulo}>Passagem pelos portais</p>
        <ul className={estilos.hudBarras}>
          {passagens.map((e) => (
            <li key={e.id}>
              <span>{e.nome}</span>
              <Medidor valor={e.passagem ?? 0} maximo={100} />
              <b>{e.passagem}%</b>
            </li>
          ))}
        </ul>
      </div>
      <div className={estilos.hudPeca}>
        <p className={estilos.hudRotulo}>Tempo parado por etapa</p>
        <ul className={estilos.hudBarras}>
          {dias.map((e) => (
            <li key={e.id}>
              <span>{e.nome}</span>
              <Medidor valor={e.diasMedios ?? 0} maximo={maiorDias} alerta={(e.diasMedios ?? 0) > 14} />
              <b>{e.diasMedios === null ? '—' : `${String(e.diasMedios).replace('.', ',')} d`}</b>
            </li>
          ))}
        </ul>
      </div>
      <div className={estilos.hudPeca}>
        <p className={estilos.hudRotulo}>Contatos na semana</p>
        <p className={estilos.hudNumero}>{carregandoAtividades ? '…' : m.contatosDaSemana}</p>
        <p className={estilos.hudSub}>ligação, reunião, e-mail, nota e proposta · {carregandoAtividades ? '…' : m.movimentosDaSemana} movimentos com o Vega</p>
      </div>
      <div className={estilos.hudPeca}>
        <p className={estilos.hudRotulo}>
          <MessageCircle size={12} aria-hidden="true" /> WhatsApp na semana
        </p>
        {whatsapp.ligado === null ? (
          <p className={estilos.hudNumero}>…</p>
        ) : whatsapp.ligado && whatsapp.metricas ? (
          whatsapp.metricas.conversas > 0 ? (
            <>
              <p className={estilos.hudNumero}>{whatsapp.metricas.mensagensNaSemana}</p>
              <p className={estilos.hudSub}>
                {whatsapp.metricas.conversas} {whatsapp.metricas.conversas === 1 ? 'conversa' : 'conversas'}
                {whatsapp.metricas.esperandoResposta ? ` · ${whatsapp.metricas.esperandoResposta} esperando resposta` : ''}
                {whatsapp.metricas.nossaResposta !== null ? ` · respondemos em ${tempoDeResposta(whatsapp.metricas.nossaResposta)}` : ''}
              </p>
            </>
          ) : (
            <>
              <p className={estilos.hudNumeroApagado}>0 conversas</p>
              <p className={estilos.hudSub}>Importe a conversa exportada do WhatsApp na página de cada cliente ou projeto.</p>
            </>
          )
        ) : (
          <>
            <p className={estilos.hudNumeroApagado}>sem canal</p>
            <p className={estilos.hudSub}>O WhatsApp não respondeu agora; a carta segue com o CRM.</p>
          </>
        )}
      </div>
      <div className={`${estilos.hudPeca} ${m.atrasados.length ? estilos.hudAlerta : ''}`}>
        <p className={estilos.hudRotulo}>
          <Siren size={12} aria-hidden="true" /> Follow-ups atrasados
        </p>
        <p className={estilos.hudNumero}>{carregandoAtividades ? '…' : m.atrasados.length}</p>
        <p className={estilos.hudSub}>{m.atrasados.length ? 'as naves com o alerta piscando' : 'nenhum passo vencido'}</p>
      </div>
    </section>
  );
}

/** "42 min", "3 h", "2 d": a mediana do tempo de resposta. */
function tempoDeResposta(min: number): string {
  if (min < 60) return `${Math.max(1, Math.round(min))} min`;
  if (min < 48 * 60) return `${Math.round(min / 60)} h`;
  return `${Math.round(min / 1440)} d`;
}

const ICONE_DO_TIPO = (t: Interacao['tipo']) => (t === 'whatsapp' ? 'WhatsApp' : NOME_DA_ATIVIDADE[t]);

function CanalComercial({
  recentes,
  carregando,
  whatsapp,
  aoOuvir,
}: {
  recentes: Interacao[];
  carregando: boolean;
  whatsapp: WhatsAppDoComercial;
  aoOuvir?: () => void;
}) {
  return (
    <section className={estilos.painelLateral} aria-label="Canal comercial: as últimas interações">
      <header className={estilos.painelTopo}>
        <h2>
          <Radio size={14} aria-hidden="true" /> Canal comercial
        </h2>
        <button type="button" className={estilos.botaoLink} onClick={aoOuvir} disabled={!aoOuvir}>
          Ouvir no rádio
        </button>
      </header>
      {carregando && !recentes.length ? (
        <Skeleton height={180} borderRadius="var(--radius-md)" />
      ) : recentes.length === 0 ? (
        <p className={estilos.vazio}>Nenhuma interação registrada ainda.</p>
      ) : (
        <ol className={estilos.falas}>
          {recentes.map((i) => (
            <li key={i.id} data-tipo={i.tipo}>
              <span className={estilos.falaQuem}>
                <b>{i.quem}</b> · <Link href={`/clientes/${encodeURIComponent(i.slug)}`}>{i.nome}</Link>
              </span>
              <span className={estilos.falaTexto}>{i.texto}</span>
              <span className={estilos.falaMeta}>
                {ICONE_DO_TIPO(i.tipo)} · {tempoRelativo(i.em)}
              </span>
            </li>
          ))}
        </ol>
      )}
      <p className={estilos.rodapeCanal}>
        {whatsapp.ligado ? 'Atividades do CRM e a última mensagem de WhatsApp de cada cliente.' : 'Atividades do CRM. O WhatsApp entra aqui quando responder.'}
      </p>
    </section>
  );
}

function Alertas({ m }: { m: MetricasDoComercial }) {
  if (!m.atrasados.length) return null;
  return (
    <section className={`${estilos.painelLateral} ${estilos.painelAlerta}`} aria-label="Passos atrasados">
      <header className={estilos.painelTopo}>
        <h2>
          <Siren size={14} aria-hidden="true" /> Atrasados
        </h2>
      </header>
      <ol className={estilos.falas}>
        {m.atrasados.slice(0, 8).map((a, k) => (
          <li key={`${a.slug}-${k}`}>
            <span className={estilos.falaQuem}>
              <Link href={`/clientes/${encodeURIComponent(a.slug)}`}>{a.nome}</Link> · venceu {tempoRelativo(a.venceu)}
            </span>
            <span className={estilos.falaTexto}>{a.titulo}</span>
            <button
              type="button"
              className={estilos.botaoVozPequeno}
              onClick={() =>
                conversarPorVoz({
                  foco: { tipo: 'Cliente', titulo: a.nome, dados: { cliente: a.slug, atrasado: a.titulo } },
                  abertura: `Por voz: o passo "${a.titulo}" com ${a.nome} venceu. Me diga em duas frases o que sabemos e o que proponho fazer agora.`,
                })
              }
            >
              <AudioLines size={12} aria-hidden="true" /> Falar com o Vega
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
