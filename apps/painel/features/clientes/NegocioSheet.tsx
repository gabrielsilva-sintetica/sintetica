'use client';

// Gaveta do negócio no CRM: formulário completo (título, etapa, resultado, temperatura, prioridade, ticket combinado,
// ticket de referência (estimativa), quem decide, próximo passo com prazo e atraso, dores, oferta, origem, dono),
// atividades do cliente e "Pesquisar com o Vega". Salva direto, sem confirmação.

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button, Seletor, Sheet, useToast } from '@painel/ui';
import { ArrowUpRight, FileSignature, FolderOpen, MapPin, MessageSquareText, Presentation, Save, Scale, Telescope, UserSearch } from 'lucide-react';
import { Atividades } from './Atividades';
import { Markdown } from './Markdown';
import { CLASSE_DA_TEMPERATURA } from './Selos';
import { IconeDaTemperatura } from './pecas/Icones';
import { MarcaDoCliente } from './pecas/MarcaDoCliente';
import {
  dataCurta,
  diasDeAtraso,
  formatarFaixa,
  formatarTicket,
  lerTicket,
  linkDoDrive,
  salvarNegocio,
  tempoRelativo,
  vegaPesquisarNegocio,
  ACOES_DO_VEGA,
} from './api';
import { useCliente } from './hooks';
import { BotaoDoEdwin } from '../edwin/EdwinFlutuante';
import { useFocoDoVega } from '../../lib/foco-do-vega';
import { anunciar, anuncioDoMovimento, pedirSom } from '../../lib/sons';
import { type AcaoDoVega, ETAPAS, type Etapa, type NegocioDoCrm, type Resultado, TEMPERATURAS, type Temperatura, type TipoDeTicket } from './types';
import { mensagemDeErro } from '../../lib/http';
import styles from './clientes.module.css';

const ICONE_DA_ACAO: Record<AcaoDoVega, React.ReactNode> = {
  pesquisa: <Telescope size={16} aria-hidden="true" />,
  follow_up: <MessageSquareText size={16} aria-hidden="true" />,
  reuniao: <Presentation size={16} aria-hidden="true" />,
  proposta: <FileSignature size={16} aria-hidden="true" />,
  referencia: <Scale size={16} aria-hidden="true" />,
  decisor: <UserSearch size={16} aria-hidden="true" />,
};

interface Rascunho {
  title: string;
  stage: Etapa;
  outcome: Resultado;
  temperature: Temperatura;
  priority: number;
  ticket: string;
  ticket_kind: TipoDeTicket;
  ref_min: string;
  ref_max: string;
  decision_maker: string;
  next_step: string;
  next_step_at: string;
  pains_md: string;
  offer_md: string;
  source: string;
  owner: string;
}

function centavosEmTexto(c: number | null): string {
  return c === null ? '' : String(Math.round(c / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function rascunhoDe(n: NegocioDoCrm): Rascunho {
  return {
    title: n.title,
    stage: n.stage,
    outcome: n.outcome,
    temperature: n.temperature,
    priority: n.priority,
    ticket: centavosEmTexto(n.ticket_cents),
    ticket_kind: n.ticket_kind,
    ref_min: centavosEmTexto(n.ticket_ref_min_cents),
    ref_max: centavosEmTexto(n.ticket_ref_max_cents),
    decision_maker: n.decision_maker ?? '',
    next_step: n.next_step ?? '',
    next_step_at: n.next_step_at ? n.next_step_at.slice(0, 10) : '',
    pains_md: n.pains_md ?? '',
    offer_md: n.offer_md ?? '',
    source: n.source ?? '',
    owner: n.owner ?? '',
  };
}

/** Só o que mudou, no formato da função upsert_crm_deal. */
export function camposAlterados(n: NegocioDoCrm, r: Rascunho): Record<string, unknown> {
  const base = rascunhoDe(n);
  const out: Record<string, unknown> = {};
  const texto = (k: 'title' | 'next_step' | 'pains_md' | 'offer_md' | 'source' | 'owner' | 'decision_maker') => {
    if (r[k].trim() !== base[k].trim()) out[k] = r[k].trim() || (k === 'title' ? undefined : null);
  };
  texto('title');
  texto('next_step');
  texto('pains_md');
  texto('offer_md');
  texto('source');
  texto('owner');
  texto('decision_maker');
  if (out.title === undefined) delete out.title;
  if (r.stage !== base.stage) out.stage = r.stage;
  if (r.outcome !== base.outcome) out.outcome = r.outcome;
  if (r.temperature !== base.temperature) out.temperature = r.temperature;
  if (r.priority !== base.priority) out.priority = r.priority;
  if (r.ticket_kind !== base.ticket_kind) out.ticket_kind = r.ticket_kind;
  if (r.ticket.trim() !== base.ticket.trim()) out.ticket_cents = lerTicket(r.ticket);
  if (r.ref_min.trim() !== base.ref_min.trim()) out.ticket_ref_min_cents = lerTicket(r.ref_min);
  if (r.ref_max.trim() !== base.ref_max.trim()) out.ticket_ref_max_cents = lerTicket(r.ref_max);
  if (r.next_step_at !== base.next_step_at) {
    out.next_step_at = r.next_step_at ? new Date(`${r.next_step_at}T12:00:00-03:00`).toISOString() : null;
  }
  return out;
}

export function NegocioSheet({
  negocio,
  aoFechar,
  aoMudar,
}: {
  negocio: NegocioDoCrm | null;
  aoFechar: () => void;
  aoMudar: () => void;
}) {
  return (
    <Sheet
      open={!!negocio}
      onOpenChange={(aberto) => (aberto ? undefined : aoFechar())}
      title={negocio ? negocio.client.name : 'Negócio'}
      description={negocio ? negocio.title : undefined}
    >
      {negocio ? <Conteudo key={negocio.id} negocio={negocio} aoMudar={aoMudar} /> : null}
    </Sheet>
  );
}

function Conteudo({ negocio, aoMudar }: { negocio: NegocioDoCrm; aoMudar: () => void }) {
  useFocoDoVega({
    tipo: 'Negócio',
    titulo: `${negocio.client.name}: ${negocio.title}`,
    dados: {
      negocio_id: negocio.id,
      cliente: negocio.client.slug,
      etapa: negocio.stage,
      temperatura: negocio.temperature,
      prioridade: negocio.priority,
      proximo_passo: negocio.next_step,
    },
  });
  const toast = useToast();
  const cliente = useCliente(negocio.client.slug);
  const [r, setR] = useState<Rascunho>(() => rascunhoDe(negocio));
  const [salvando, setSalvando] = useState(false);
  const [acaoRodando, setAcaoRodando] = useState<AcaoDoVega | null>(null);
  const mudou = Object.keys(camposAlterados(negocio, r)).length > 0;
  const drive = linkDoDrive(negocio.client.drive_folder_id);
  const atraso = diasDeAtraso(negocio);
  const referencia = formatarFaixa(lerTicket(r.ref_min), lerTicket(r.ref_max), r.ticket_kind);

  // O negócio pode mudar por fora (arrastar no quadro, o Vega gravando): o rascunho acompanha enquanto não há edição.
  useEffect(() => {
    if (!mudou) setR(rascunhoDe(negocio));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [negocio.updated_at]);

  function campo<K extends keyof Rascunho>(k: K, v: Rascunho[K]) {
    setR((x) => ({ ...x, [k]: v }));
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    const campos = camposAlterados(negocio, r);
    if (Object.keys(campos).length === 0) return;
    setSalvando(true);
    try {
      await salvarNegocio(negocio.id, campos);
      if (campos.stage || campos.outcome) {
        const para = campos.outcome === 'won' || campos.outcome === 'lost' ? 'closed' : r.stage;
        const lance = anuncioDoMovimento(ETAPAS.map((e) => e.id), negocio.stage, para, r.outcome);
        if (lance) anunciar(lance);
      }
      toast.toast({ variant: 'ok', title: 'Negócio salvo', description: `${negocio.client.name}: ${r.title}` });
      aoMudar();
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'Não salvei o negócio', description: mensagemDeErro(err) });
    } finally {
      setSalvando(false);
    }
  }

  async function acionar(acao: AcaoDoVega) {
    setAcaoRodando(acao);
    try {
      const r = await vegaPesquisarNegocio(negocio.id, acao);
      const a = ACOES_DO_VEGA.find((x) => x.id === acao);
      toast.toast({
        variant: 'ok',
        title: r.title ?? `Vega: ${a?.nome ?? acao} ${negocio.client.name}`,
        description: `A conversa abriu no Chat. Volta para cá: ${a?.resultado ?? 'o resultado'}. Ele só rascunha, não envia nada.`,
      });
      pedirSom('acaoVega');
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'O Vega não começou', description: mensagemDeErro(err) });
    } finally {
      setAcaoRodando(null);
    }
  }

  return (
    <div className={styles.gaveta}>
      <div className={styles.linhaDeAcoes} style={{ justifyContent: 'flex-start', alignItems: 'center' }}>
        <MarcaDoCliente slug={negocio.client.slug} nome={negocio.client.name} tamanho={40} />
<<<<<<< HEAD
        <Button size="sm" icon={<Telescope size={14} />} loading={pesquisando} onClick={() => void pesquisar()}>
          Pesquisar com o Vega
        </Button>
        <BotaoDoEdwin origem="crm" cliente={negocio.client.slug} negocio={negocio.id} rotulo="Edwin" />
=======
>>>>>>> origin/main
        <Link href={`/clientes/${encodeURIComponent(negocio.client.slug)}`} className={styles.filtro}>
          <ArrowUpRight size={13} aria-hidden="true" /> Página do cliente
        </Link>
        {drive ? (
          <a href={drive} target="_blank" rel="noreferrer noopener" className={styles.filtro}>
            <FolderOpen size={13} aria-hidden="true" /> Drive
          </a>
        ) : null}
        <span className={styles.painelNota} style={{ marginLeft: 'auto' }}>
          Vega leu {tempoRelativo(negocio.client.vega_synced_at)}
        </span>
      </div>

      <section className={styles.acoesDoVega} aria-labelledby="acoes-do-vega">
        <h3 id="acoes-do-vega" className={styles.rotulo}>
          Ações do Vega · ele rascunha, você envia
        </h3>
        <div className={styles.acoesGrade}>
          {ACOES_DO_VEGA.map((a, i) => (
            <button
              key={a.id}
              type="button"
              className={styles.acaoDoVega}
              style={{ ['--i' as string]: i }}
              disabled={acaoRodando !== null}
              aria-busy={acaoRodando === a.id}
              onClick={() => void acionar(a.id)}
            >
              <span className={styles.acaoIcone}>{ICONE_DA_ACAO[a.id]}</span>
              <span className={styles.acaoNome}>{acaoRodando === a.id ? 'Abrindo…' : a.nome}</span>
              <span className={styles.acaoResultado}>{a.resultado}</span>
            </button>
          ))}
        </div>
      </section>

      <div className={styles.refNaGaveta} aria-label="Resumo comercial">
        <span className={styles.negocioTicket} style={{ marginLeft: 0 }}>
          {formatarTicket(negocio.ticket_cents, negocio.ticket_kind)}
        </span>
        {referencia ? (
          <span className={styles.negocioRef}>
            <span className={styles.negocioRefMarca}>estimativa</span> {referencia}
          </span>
        ) : null}
        {negocio.client.city ? (
          <span className={styles.negocioOnde}>
            <MapPin size={10} aria-hidden="true" /> {negocio.client.region ? `${negocio.client.city} · ${negocio.client.region}` : negocio.client.city}
          </span>
        ) : null}
        {negocio.next_step_at ? (
          <span className={atraso ? styles.atraso : styles.chip} style={atraso ? { marginLeft: 0 } : undefined}>
            {atraso ? `${atraso} ${atraso === 1 ? 'dia' : 'dias'} de atraso` : `próximo passo ${dataCurta(negocio.next_step_at)}`}
          </span>
        ) : null}
      </div>

      <form className={styles.formulario} onSubmit={salvar} aria-label="Dados do negócio">
        <div className={styles.campos}>
          <label className={`${styles.campo} ${styles.campoInteiro}`}>
            <span className={styles.rotulo}>Negócio</span>
            <input className={styles.entrada} value={r.title} onChange={(e) => campo('title', e.target.value)} maxLength={200} />
          </label>
          <label className={styles.campo}>
            <span className={styles.rotulo}>Etapa</span>
            <Seletor
              className={styles.selecao}
              valor={r.stage}
              opcoes={ETAPAS.map((x) => ({ valor: x.id, rotulo: x.nome }))}
              aoMudar={(v) => campo('stage', v as Etapa)}
            />
          </label>
          <label className={styles.campo}>
            <span className={styles.rotulo}>Resultado</span>
            <Seletor
              className={styles.selecao}
              valor={r.outcome}
              opcoes={[
                { valor: 'open', rotulo: 'Em aberto' },
                { valor: 'won', rotulo: 'Ganho' },
                { valor: 'lost', rotulo: 'Perdido' },
              ]}
              aoMudar={(v) => campo('outcome', v as Resultado)}
            />
          </label>
          <div className={`${styles.campo} ${styles.campoInteiro}`}>
            <span className={styles.rotulo} id="rotulo-temperatura">
              Temperatura
            </span>
            <div className={styles.segmentado} role="radiogroup" aria-labelledby="rotulo-temperatura">
              {TEMPERATURAS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={r.temperature === t.id}
                  className={`${styles.segmento} ${r.temperature === t.id ? `${styles.segmentoAtivo} ${CLASSE_DA_TEMPERATURA[t.id]}` : ''}`}
                  onClick={() => campo('temperature', t.id)}
                >
                  <IconeDaTemperatura t={t.id} tamanho={14} /> {t.nome}
                </button>
              ))}
            </div>
          </div>
          <label className={styles.campo}>
            <span className={styles.rotulo}>Ticket (R$)</span>
            <input
              className={styles.entrada}
              inputMode="decimal"
              value={r.ticket}
              onChange={(e) => campo('ticket', e.target.value)}
              placeholder="15.000"
            />
          </label>
          <label className={styles.campo}>
            <span className={styles.rotulo}>Cobrança</span>
            <Seletor
              className={styles.selecao}
              valor={r.ticket_kind}
              opcoes={[
                { valor: 'one_off', rotulo: 'Projeto (único)' },
                { valor: 'monthly', rotulo: 'Mensal' },
                { valor: 'yearly', rotulo: 'Anual' },
              ]}
              aoMudar={(v) => campo('ticket_kind', v as TipoDeTicket)}
            />
          </label>
          <label className={styles.campo}>
            <span className={styles.rotulo}>Referência mínima (R$, estimativa)</span>
            <input className={styles.entrada} inputMode="decimal" value={r.ref_min} onChange={(e) => campo('ref_min', e.target.value)} placeholder="2.000" />
          </label>
          <label className={styles.campo}>
            <span className={styles.rotulo}>Referência máxima (R$, estimativa)</span>
            <input className={styles.entrada} inputMode="decimal" value={r.ref_max} onChange={(e) => campo('ref_max', e.target.value)} placeholder="4.500" />
          </label>
          <label className={`${styles.campo} ${styles.campoInteiro}`}>
            <span className={styles.rotulo}>Quem decide</span>
            <input
              className={styles.entrada}
              value={r.decision_maker}
              onChange={(e) => campo('decision_maker', e.target.value)}
              placeholder="Nome e cargo (ex.: Luciana Aquino, diretora)"
            />
          </label>
          <label className={styles.campo}>
            <span className={styles.rotulo}>Prioridade (1 = mais alta)</span>
            <Seletor
              className={styles.selecao}
              valor={String(r.priority)}
              opcoes={[1, 2, 3, 4, 5].map((p) => ({ valor: String(p), rotulo: `P${p}` }))}
              aoMudar={(v) => campo('priority', Number(v))}
            />
          </label>
          <label className={styles.campo}>
            <span className={styles.rotulo}>Data do próximo passo</span>
            <input className={styles.entrada} type="date" value={r.next_step_at} onChange={(e) => campo('next_step_at', e.target.value)} />
          </label>
          <label className={`${styles.campo} ${styles.campoInteiro}`}>
            <span className={styles.rotulo}>Próximo passo</span>
            <input
              className={styles.entrada}
              value={r.next_step}
              onChange={(e) => campo('next_step', e.target.value)}
              placeholder="Ex.: ligar para a Luciana com a proposta de painel"
            />
          </label>
          <label className={`${styles.campo} ${styles.campoInteiro}`}>
            <span className={styles.rotulo}>Dores</span>
            <textarea className={styles.areaTexto} value={r.pains_md} onChange={(e) => campo('pains_md', e.target.value)} />
          </label>
          <label className={`${styles.campo} ${styles.campoInteiro}`}>
            <span className={styles.rotulo}>Oferta</span>
            <textarea className={styles.areaTexto} value={r.offer_md} onChange={(e) => campo('offer_md', e.target.value)} />
          </label>
          <label className={styles.campo}>
            <span className={styles.rotulo}>Origem</span>
            <input className={styles.entrada} value={r.source} onChange={(e) => campo('source', e.target.value)} placeholder="indicação, evento…" />
          </label>
          <label className={styles.campo}>
            <span className={styles.rotulo}>Dono</span>
            <input className={styles.entrada} value={r.owner} onChange={(e) => campo('owner', e.target.value)} placeholder="Gabriel, Bruno" />
          </label>
        </div>
        <div className={styles.linhaDeAcoes}>
          <span className={styles.painelNota} style={{ marginRight: 'auto' }}>
            {formatarTicket(lerTicket(r.ticket), r.ticket_kind)} combinado
            {referencia ? ` · referência ${referencia}` : ''}
          </span>
          <Button type="submit" size="sm" icon={<Save size={14} />} loading={salvando} disabled={!mudou}>
            Salvar
          </Button>
        </div>
      </form>

      {cliente.data?.research_md ? (
        <section className={styles.painel} aria-label="Pesquisa do Vega">
          <h3 className={styles.painelTitulo} style={{ marginBottom: 8 }}>
            Pesquisa do Vega
          </h3>
          <Markdown texto={cliente.data.research_md} />
        </section>
      ) : null}

      <section aria-label="Atividades do negócio">
        <h3 className={styles.painelTitulo} style={{ marginBottom: 8 }}>
          Atividades
        </h3>
        {cliente.data ? (
          <Atividades
            slug={negocio.client.slug}
            atividades={cliente.data.activities}
            negocioId={negocio.id}
            aoMudar={() => {
              cliente.refresh();
              aoMudar();
            }}
            limite={25}
          />
        ) : cliente.error ? (
          <div className={styles.vazio}>Não consegui ler as atividades: {cliente.error}</div>
        ) : (
          <div className={styles.vazio}>Carregando as atividades…</div>
        )}
      </section>
    </div>
  );
}
