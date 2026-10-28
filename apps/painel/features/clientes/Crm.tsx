'use client';

// CRM: esteira Entrada → Em contato → Follow-up → Em proposta → Fechado. Arrastar e soltar move o negócio na hora
// (sem confirmação) e grava pela função move_crm_deal; Alt+← / Alt+→ fazem o mesmo pelo teclado. Clique abre a gaveta
// do negócio. "Novo lead" cria o cliente prospect e o negócio de uma vez.

import React, { useEffect, useMemo, useState } from 'react';
import { Button, Dialog, ErrorState, PageHeader, Skeleton, StatTile, useToast } from '@painel/ui';
import { CalendarClock, ListChecks, Plus, Search, Telescope } from 'lucide-react';
import { NegocioSheet } from './NegocioSheet';
import { SeloPrioridade, SeloTemperatura, CLASSE_DA_TEMPERATURA } from './Selos';
import { IconeDaEtapa, IconeDaTemperatura } from './pecas/Icones';
import { MarcaDoCliente } from './pecas/MarcaDoCliente';
import { VazioDaSecao } from './pecas/VazioDaSecao';
import {
  criarCliente,
  criarNegocio,
  dataCurta,
  formatarTicket,
  formatarValor,
  lerTicket,
  moverNegocio,
  rodarRotina,
  valorDoNegocio,
} from './api';
import { useCrm } from './hooks';
import { ETAPAS, type Etapa, type NegocioDoCrm, TEMPERATURAS, type Temperatura } from './types';
import { DistribuicaoTemperatura, FunilEsteira, VegaLendoDrive } from './graficos';
import { mensagemDeErro } from '../../lib/http';
import styles from './clientes.module.css';

/** Move o negócio no estado local (antes da resposta do servidor): sai da coluna de origem e entra na posição `index`. */
export function moverLocal(deals: NegocioDoCrm[], id: string, stage: Etapa, index: number): NegocioDoCrm[] {
  const alvo = deals.find((d) => d.id === id);
  if (!alvo) return deals;
  const coluna = deals.filter((d) => d.stage === stage && d.id !== id).sort((a, b) => a.position - b.position);
  const i = Math.max(0, Math.min(index, coluna.length));
  const reordenada = [...coluna.slice(0, i), { ...alvo, stage, outcome: stage === 'closed' ? (alvo.outcome === 'open' ? 'won' : alvo.outcome) : 'open' }, ...coluna.slice(i)];
  const posicao = new Map(reordenada.map((d, k) => [d.id, k]));
  return deals.map((d) => {
    if (d.id === id) return { ...reordenada[i], position: i };
    return posicao.has(d.id) ? { ...d, position: posicao.get(d.id)! } : d;
  }) as NegocioDoCrm[];
}

/** Negócios por etapa, na ordem da coluna, já filtrados por temperatura e busca. */
export function colunasDoCrm(deals: NegocioDoCrm[], temperatura: Temperatura | 'todas', busca: string) {
  const q = busca.trim().toLocaleLowerCase('pt-BR');
  const visiveis = deals.filter(
    (d) =>
      (temperatura === 'todas' || d.temperature === temperatura) &&
      (!q || [d.client.name, d.title, d.client.segment ?? '', d.next_step ?? ''].join(' ').toLocaleLowerCase('pt-BR').includes(q)),
  );
  return ETAPAS.map((e) => {
    const itens = visiveis.filter((d) => d.stage === e.id).sort((a, b) => a.position - b.position);
    return { ...e, itens, soma: itens.filter((d) => d.outcome !== 'lost').reduce((s, d) => s + valorDoNegocio(d), 0) };
  });
}

function CartaoDoNegocio({
  d,
  arrastando,
  aoAbrir,
  aoArrastar,
  aoSoltarSobre,
  aoMoverPeloTeclado,
}: {
  d: NegocioDoCrm;
  arrastando: boolean;
  aoAbrir: () => void;
  aoArrastar: (id: string | null) => void;
  aoSoltarSobre: (e: React.DragEvent) => void;
  aoMoverPeloTeclado: (direcao: -1 | 1) => void;
}) {
  const atrasado = !!d.next_step_at && d.outcome === 'open' && new Date(d.next_step_at).getTime() < Date.now();
  return (
    <button
      type="button"
      draggable
      className={`${styles.negocio} ${arrastando ? styles.negocioArrastando : ''} ${d.outcome === 'lost' ? styles.negocioPerdido : ''}`}
      onClick={aoAbrir}
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', d.id);
        e.dataTransfer.effectAllowed = 'move';
        aoArrastar(d.id);
      }}
      onDragEnd={() => aoArrastar(null)}
      onDragOver={(e) => e.preventDefault()}
      onDrop={aoSoltarSobre}
      onKeyDown={(e) => {
        if (e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
          e.preventDefault();
          aoMoverPeloTeclado(e.key === 'ArrowLeft' ? -1 : 1);
        }
      }}
      aria-label={`${d.client.name}: ${d.title}. Alt e seta para mudar de etapa.`}
    >
      <span className={`${styles.negocioFaixa} ${CLASSE_DA_TEMPERATURA[d.temperature]}`} aria-hidden="true" />
      <span className={styles.negocioLinha}>
        <MarcaDoCliente slug={d.client.slug} nome={d.client.name} tamanho={28} />
        <span className={styles.negocioEmpresa}>{d.client.name}</span>
        <span className={styles.negocioTicket}>{formatarTicket(d.ticket_cents, d.ticket_kind)}</span>
      </span>
      <span className={styles.negocioTitulo}>{d.title}</span>
      <span className={styles.negocioLinha}>
        <SeloTemperatura t={d.temperature} />
        <SeloPrioridade p={d.priority} />
        {d.outcome === 'won' ? <span className={`${styles.chip} ${styles.chipOk}`}>ganho</span> : null}
        {d.outcome === 'lost' ? <span className={styles.chip}>perdido</span> : null}
        {d.open_tasks > 0 ? (
          <span className={styles.chip}>
            <ListChecks size={11} aria-hidden="true" /> {d.open_tasks}
          </span>
        ) : null}
      </span>
      {d.next_step || d.next_task ? (
        <span className={`${styles.proximoPasso} ${atrasado ? styles.proximoPassoAtrasado : ''}`}>
          <CalendarClock size={12} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            {d.next_step ?? d.next_task?.title}
            {d.next_step_at ? ` · ${dataCurta(d.next_step_at)}` : d.next_task?.due_at ? ` · ${dataCurta(d.next_task.due_at)}` : ''}
          </span>
        </span>
      ) : null}
    </button>
  );
}

const LEAD_VAZIO = { empresa: '', segmento: '', site: '', titulo: '', temperatura: 'cold' as Temperatura, ticket: '', etapa: 'inbound' as Etapa, passo: '' };

function NovoLead({ aberto, aoFechar, aoCriar }: { aberto: boolean; aoFechar: () => void; aoCriar: () => void }) {
  const toast = useToast();
  const [f, setF] = useState(LEAD_VAZIO);
  const [salvando, setSalvando] = useState(false);

  async function criar(e: React.FormEvent) {
    e.preventDefault();
    if (!f.empresa.trim()) return;
    setSalvando(true);
    try {
      const c = await criarCliente({
        name: f.empresa.trim(),
        status: 'prospect',
        segment: f.segmento.trim() || undefined,
        website: f.site.trim() || undefined,
      });
      await criarNegocio({
        client: c.slug,
        title: f.titulo.trim() || `Proposta para ${f.empresa.trim()}`,
        stage: f.etapa,
        temperature: f.temperatura,
        ticket_cents: lerTicket(f.ticket),
        next_step: f.passo.trim() || undefined,
      });
      toast.toast({ variant: 'ok', title: 'Lead criado', description: `${f.empresa.trim()} entrou na esteira.` });
      setF(LEAD_VAZIO);
      aoCriar();
      aoFechar();
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'Não criei o lead', description: mensagemDeErro(err) });
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Dialog open={aberto} onOpenChange={(a) => (a ? undefined : aoFechar())} title="Novo lead" description="Cria a empresa como prospect e o negócio na esteira.">
      <form className={styles.formulario} onSubmit={criar}>
        <div className={styles.campos}>
          <label className={styles.campo}>
            <span className={styles.rotulo}>Empresa</span>
            <input className={styles.entrada} value={f.empresa} onChange={(e) => setF({ ...f, empresa: e.target.value })} autoFocus maxLength={120} />
          </label>
          <label className={styles.campo}>
            <span className={styles.rotulo}>Segmento</span>
            <input className={styles.entrada} value={f.segmento} onChange={(e) => setF({ ...f, segmento: e.target.value })} placeholder="hotelaria, moda…" />
          </label>
          <label className={`${styles.campo} ${styles.campoInteiro}`}>
            <span className={styles.rotulo}>Negócio</span>
            <input className={styles.entrada} value={f.titulo} onChange={(e) => setF({ ...f, titulo: e.target.value })} placeholder="Ex.: CRM e agente conversacional" />
          </label>
          <label className={styles.campo}>
            <span className={styles.rotulo}>Etapa</span>
            <select className={styles.selecao} value={f.etapa} onChange={(e) => setF({ ...f, etapa: e.target.value as Etapa })}>
              {ETAPAS.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.nome}
                </option>
              ))}
            </select>
          </label>
          <label className={styles.campo}>
            <span className={styles.rotulo}>Ticket (R$)</span>
            <input className={styles.entrada} inputMode="decimal" value={f.ticket} onChange={(e) => setF({ ...f, ticket: e.target.value })} placeholder="15.000" />
          </label>
          <div className={`${styles.campo} ${styles.campoInteiro}`}>
            <span className={styles.rotulo} id="rotulo-temperatura-lead">
              Temperatura
            </span>
            <div className={styles.segmentado} role="radiogroup" aria-labelledby="rotulo-temperatura-lead">
              {TEMPERATURAS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={f.temperatura === t.id}
                  className={`${styles.segmento} ${f.temperatura === t.id ? `${styles.segmentoAtivo} ${CLASSE_DA_TEMPERATURA[t.id]}` : ''}`}
                  onClick={() => setF({ ...f, temperatura: t.id })}
                >
                  <IconeDaTemperatura t={t.id} tamanho={14} /> {t.nome}
                </button>
              ))}
            </div>
          </div>
          <label className={`${styles.campo} ${styles.campoInteiro}`}>
            <span className={styles.rotulo}>Site (opcional)</span>
            <input className={styles.entrada} type="url" value={f.site} onChange={(e) => setF({ ...f, site: e.target.value })} placeholder="https://" />
          </label>
          <label className={`${styles.campo} ${styles.campoInteiro}`}>
            <span className={styles.rotulo}>Próximo passo</span>
            <input className={styles.entrada} value={f.passo} onChange={(e) => setF({ ...f, passo: e.target.value })} placeholder="Ex.: marcar a primeira conversa" />
          </label>
        </div>
        <div className={styles.linhaDeAcoes}>
          <Button type="button" variant="ghost" size="sm" onClick={aoFechar}>
            Cancelar
          </Button>
          <Button type="submit" size="sm" icon={<Plus size={14} />} loading={salvando} disabled={!f.empresa.trim()}>
            Criar lead
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export function Crm() {
  const { data, loading, error, reload, refresh, setData } = useCrm();
  const toast = useToast();
  const [temperatura, setTemperatura] = useState<Temperatura | 'todas'>('todas');
  const [busca, setBusca] = useState('');
  const [arrastado, setArrastado] = useState<string | null>(null);
  const [alvo, setAlvo] = useState<Etapa | null>(null);
  const [abertoId, setAbertoId] = useState<string | null>(null);
  const [novoLead, setNovoLead] = useState(false);
  const [pesquisando, setPesquisando] = useState(false);

  // /clientes/crm?negocio=<id> abre a gaveta (link da página do cliente).
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('negocio');
    if (id) setAbertoId(id);
  }, []);

  const deals = useMemo(() => data ?? [], [data]);
  const colunas = useMemo(() => colunasDoCrm(deals, temperatura, busca), [deals, temperatura, busca]);
  const abertos = deals.filter((d) => d.outcome === 'open');
  const ganhos = deals.filter((d) => d.outcome === 'won');
  const aberto = deals.find((d) => d.id === abertoId) ?? null;

  async function mover(id: string, stage: Etapa, index: number) {
    const antes = deals.find((d) => d.id === id);
    if (!antes) return;
    setData((atual) => (atual ? moverLocal(atual, id, stage, index) : atual));
    try {
      await moverNegocio(id, stage, index);
      if (stage === 'closed' && antes.stage !== 'closed') {
        toast.toast({ variant: 'ok', title: `${antes.client.name}: fechado`, description: 'Ganho: o cliente passou para a Carteira.' });
      }
      refresh();
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'Não movi o negócio', description: mensagemDeErro(err) });
      refresh();
    }
  }

  function soltar(e: React.DragEvent, stage: Etapa, index: number) {
    e.preventDefault();
    e.stopPropagation();
    const id = e.dataTransfer.getData('text/plain') || arrastado;
    setAlvo(null);
    setArrastado(null);
    if (id) void mover(id, stage, index);
  }

  async function pesquisarTodos() {
    setPesquisando(true);
    try {
      await rodarRotina('crm-semanal');
      toast.toast({ variant: 'ok', title: 'O Vega está revisando o CRM', description: 'A conversa abriu no Chat; cada negócio se atualiza aqui ao vivo.' });
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'A rotina não começou', description: mensagemDeErro(err) });
    } finally {
      setPesquisando(false);
    }
  }

  return (
    <div className={styles.pagina}>
      <PageHeader
        title="CRM"
        description="A esteira comercial da Sintetica. Arraste os cartões entre as etapas; o Vega pesquisa cada empresa e revisa a esteira toda segunda às 08:00."
        primaryAction={
          <Button icon={<Plus size={15} />} onClick={() => setNovoLead(true)}>
            Novo lead
          </Button>
        }
        secondaryActions={
          <Button
            variant="secondary"
            icon={pesquisando ? <VegaLendoDrive tamanho={16} /> : <Telescope size={15} />}
            loading={pesquisando}
            onClick={() => void pesquisarTodos()}
          >
            Revisar com o Vega
          </Button>
        }
      />

      <FunilEsteira
        deals={deals}
        etapaSelecionada={alvo}
        onSelecionarEtapa={(e) => setAlvo((atual) => (atual === e ? null : e))}
      />

      <DistribuicaoTemperatura
        deals={deals}
        temperaturaAtiva={temperatura}
        onSelecionarTemperatura={setTemperatura}
      />

      <div className={styles.estatisticas}>
        <StatTile title="Negócios em aberto" value={String(abertos.length)} subtitle={`${abertos.filter((d) => d.temperature === 'hot').length} quentes`} />
        <StatTile
          title="Esteira em aberto"
          value={formatarValor(abertos.reduce((s, d) => s + valorDoNegocio(d), 0))}
          subtitle="mensais contados por 12 meses"
        />
        <StatTile
          title="Em proposta"
          value={String(abertos.filter((d) => d.stage === 'proposal').length)}
          subtitle={formatarValor(abertos.filter((d) => d.stage === 'proposal').reduce((s, d) => s + valorDoNegocio(d), 0))}
        />
        <StatTile title="Fechados (ganhos)" value={String(ganhos.length)} subtitle={formatarValor(ganhos.reduce((s, d) => s + valorDoNegocio(d), 0))} />
      </div>

      <div className={styles.filtros}>
        <label className={styles.buscaCaixa}>
          <Search size={15} aria-hidden="true" />
          <input
            className={styles.busca}
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar empresa, negócio ou próximo passo"
            aria-label="Buscar no CRM"
          />
        </label>
        <div className={styles.filtros} role="group" aria-label="Filtrar por temperatura">
          {([{ id: 'todas', nome: 'Todas' }, ...TEMPERATURAS] as { id: Temperatura | 'todas'; nome: string }[]).map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={temperatura === t.id}
              className={`${styles.filtro} ${temperatura === t.id ? styles.filtroAtivo : ''}`}
              onClick={() => setTemperatura(t.id)}
            >
              {t.id === 'todas' ? null : <IconeDaTemperatura t={t.id} tamanho={13} />}
              {t.nome}
            </button>
          ))}
        </div>
      </div>

      {loading && !data ? (
        <div className={styles.quadro} aria-busy="true">
          {ETAPAS.map((e) => (
            <Skeleton key={e.id} height={420} borderRadius="var(--radius-lg)" />
          ))}
        </div>
      ) : error && !data ? (
        <ErrorState title="Não consegui abrir o CRM" message={error} onRetry={reload} />
      ) : deals.length === 0 ? (
        <VazioDaSecao
          arte="empty-pipeline"
          titulo="A esteira está vazia"
          texto="Crie o primeiro lead ou peça ao Vega para pesquisar uma empresa; cada negócio entra pela coluna Entrada."
          acao={
            <Button size="sm" icon={<Plus size={14} />} onClick={() => setNovoLead(true)}>
              Novo lead
            </Button>
          }
        />
      ) : (
        <div className={styles.quadro} role="list" aria-label="Esteira do CRM">
          {colunas.map((col, ci) => (
            <section
              key={col.id}
              role="listitem"
              aria-label={`${col.nome}: ${col.itens.length} negócios`}
              className={`${styles.coluna} ${alvo === col.id ? styles.colunaAlvo : ''}`}
              style={{ ['--cor-etapa' as string]: col.cor }}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                if (alvo !== col.id) setAlvo(col.id);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setAlvo((a) => (a === col.id ? null : a));
              }}
              onDrop={(e) => soltar(e, col.id, col.itens.filter((d) => d.id !== arrastado).length)}
            >
              <header className={styles.colunaTopo}>
                <span className={styles.colunaIcone}>
                  <IconeDaEtapa etapa={col.id} tamanho={20} />
                </span>
                <div className={styles.colunaTexto}>
                  <div className={styles.colunaNome}>
                    <span>
                      <span className={styles.colunaNumero}>{String(ci + 1).padStart(2, '0')}</span> {col.nome}
                    </span>
                    <span className={styles.chip}>{col.itens.length}</span>
                  </div>
                  <div className={styles.colunaSoma}>{col.soma > 0 ? formatarValor(col.soma) : 'sem ticket'}</div>
                </div>
              </header>
              <div className={styles.colunaCorpo}>
                {col.itens.length === 0 ? (
                  <VazioDaSecao arte="empty-pipeline" compacto titulo={arrastado ? 'Solte aqui' : 'Nenhum negócio nesta etapa'} />
                ) : (
                  col.itens.map((d) => (
                    <CartaoDoNegocio
                      key={d.id}
                      d={d}
                      arrastando={arrastado === d.id}
                      aoAbrir={() => setAbertoId(d.id)}
                      aoArrastar={setArrastado}
                      aoSoltarSobre={(e) => soltar(e, col.id, col.itens.filter((x) => x.id !== arrastado).findIndex((x) => x.id === d.id))}
                      aoMoverPeloTeclado={(dir) => {
                        const i = ETAPAS.findIndex((x) => x.id === d.stage) + dir;
                        if (i >= 0 && i < ETAPAS.length) void mover(d.id, ETAPAS[i].id, 0);
                      }}
                    />
                  ))
                )}
              </div>
            </section>
          ))}
        </div>
      )}

      <NegocioSheet negocio={aberto} aoFechar={() => setAbertoId(null)} aoMudar={refresh} />
      <NovoLead aberto={novoLead} aoFechar={() => setNovoLead(false)} aoCriar={refresh} />
    </div>
  );
}
