'use client';

// CRM: esteira Entrada → Em contato → Follow-up → Em proposta → Fechado. Arrastar e soltar (eventos de ponteiro: mouse,
// toque pela alça) move o negócio na hora, sem confirmação, e grava pela função move_crm_deal; Alt+← / Alt+→ fazem o
// mesmo pelo teclado. Clique abre a gaveta do negócio. "Novo lead" cria o cliente prospect e o negócio de uma vez.
// O cartão mostra o ticket combinado ou, sem ele, o de referência (estimativa), quem decide, a cidade e o atraso do
// próximo passo; a coluna soma o combinado e, ao lado, o potencial estimado. Filtros por cidade e por ferramenta.

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Dialog, ErrorState, PageHeader, Seletor, Skeleton, StatTile, useToast, rotuloDaTela } from '@painel/ui';
import { CalendarClock, GripVertical, Hourglass, ListChecks, MapPin, Plus, Search, Telescope, UserRound } from 'lucide-react';
import { NegocioSheet } from './NegocioSheet';
import { RadarDoCrm } from './RadarDoCrm';
import { SeloPrioridade, SeloTemperatura, CLASSE_DA_TEMPERATURA } from './Selos';
import { IconeDaEtapa, IconeDaTemperatura } from './pecas/Icones';
import { MarcaDoCliente } from './pecas/MarcaDoCliente';
import { VazioDaSecao } from './pecas/VazioDaSecao';
import {
  criarCliente,
  criarNegocio,
  dataCurta,
  diasDeAtraso,
  diasParado,
  formatarFaixa,
  formatarPotencial,
  formatarTicket,
  formatarValor,
  lerTicket,
  moverNegocio,
  opcoesDeFiltro,
  passaNoFiltro,
  potencialDoNegocio,
  rodarRotina,
  valorDoNegocio,
} from './api';
import { useCrm } from './hooks';
import { ETAPAS, type Etapa, type NegocioDoCrm, TEMPERATURAS, type Temperatura } from './types';
import { DistribuicaoTemperatura, FunilEsteira, VegaLendoDrive } from './graficos';
import { mensagemDeErro } from '../../lib/http';
import { anunciar, anuncioDoMovimento, pedirSom } from '../../lib/sons';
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

/** Negócios por etapa, na ordem da coluna, já filtrados por temperatura, busca, cidade e ferramenta ('' = todas).
 * `soma` = ticket combinado em 12 meses; `potencial` = ticket de referência (estimativa) somado, mínimo e máximo. */
export function colunasDoCrm(
  deals: NegocioDoCrm[],
  temperatura: Temperatura | 'todas',
  busca: string,
  cidade = '',
  ferramenta = '',
) {
  const q = busca.trim().toLocaleLowerCase('pt-BR');
  const visiveis = deals.filter(
    (d) =>
      (temperatura === 'todas' || d.temperature === temperatura) &&
      passaNoFiltro(d.client, cidade, ferramenta) &&
      (!q ||
        [d.client.name, d.title, d.client.segment ?? '', d.next_step ?? '', d.decision_maker ?? '', d.client.city ?? '']
          .join(' ')
          .toLocaleLowerCase('pt-BR')
          .includes(q)),
  );
  return ETAPAS.map((e) => {
    const itens = visiveis.filter((d) => d.stage === e.id).sort((a, b) => a.position - b.position);
    const vivos = itens.filter((d) => d.outcome !== 'lost');
    return {
      ...e,
      itens,
      soma: vivos.reduce((s, d) => s + valorDoNegocio(d), 0),
      potencial: vivos.reduce(
        (s, d) => {
          const p = potencialDoNegocio(d);
          return { min: s.min + p.min, max: s.max + p.max };
        },
        { min: 0, max: 0 },
      ),
    };
  });
}

interface Ponteiro {
  onPointerDown: (e: React.PointerEvent<HTMLElement>, d: NegocioDoCrm) => void;
  onPointerMove: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerUp: (e: React.PointerEvent<HTMLElement>) => void;
  onPointerCancel: () => void;
}

function CartaoDoNegocio({
  d,
  arrastando = false,
  levantado = false,
  aoAbrir,
  ponteiro,
  aoMoverPeloTeclado,
}: {
  d: NegocioDoCrm;
  arrastando?: boolean;
  levantado?: boolean;
  aoAbrir?: () => void;
  ponteiro?: Ponteiro;
  aoMoverPeloTeclado?: (direcao: -1 | 1) => void;
}) {
  const atraso = diasDeAtraso(d);
  const parado = d.outcome === 'open' ? diasParado(d) : 0;
  const referencia = formatarFaixa(d.ticket_ref_min_cents, d.ticket_ref_max_cents, d.ticket_kind);
  return (
    <button
      type="button"
      data-negocio={d.id}
      tabIndex={levantado ? -1 : undefined}
      aria-hidden={levantado || undefined}
      className={`${styles.negocio} ${arrastando ? styles.negocioArrastando : ''} ${levantado ? styles.negocioLevantado : ''} ${d.outcome === 'lost' ? styles.negocioPerdido : ''}`}
      onClick={aoAbrir}
      onPointerDown={ponteiro ? (e) => ponteiro.onPointerDown(e, d) : undefined}
      onPointerMove={ponteiro?.onPointerMove}
      onPointerUp={ponteiro?.onPointerUp}
      onPointerCancel={ponteiro?.onPointerCancel}
      onKeyDown={(e) => {
        if (aoMoverPeloTeclado && e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
          e.preventDefault();
          aoMoverPeloTeclado(e.key === 'ArrowLeft' ? -1 : 1);
        }
      }}
      aria-label={levantado ? undefined : `${d.client.name}: ${d.title}. Arraste pela alça, ou Alt e seta, para mudar de etapa.`}
    >
      <span className={`${styles.negocioFaixa} ${CLASSE_DA_TEMPERATURA[d.temperature]}`} aria-hidden="true" />
      <span className={styles.negocioLinha}>
        <span className={styles.alca} data-alca aria-hidden="true">
          <GripVertical size={14} />
        </span>
        <MarcaDoCliente slug={d.client.slug} nome={d.client.name} tamanho={28} />
        <span className={styles.negocioEmpresa}>{d.client.name}</span>
        {d.ticket_cents !== null || !referencia ? (
          <span className={styles.negocioTicket}>{formatarTicket(d.ticket_cents, d.ticket_kind)}</span>
        ) : null}
      </span>
      <span className={styles.negocioTitulo}>{d.title}</span>
      {referencia ? (
        <span className={styles.negocioRef} title="Ticket de referência: estimativa, não é o valor combinado">
          <span className={styles.negocioRefMarca}>estimativa</span> {referencia}
        </span>
      ) : null}
      <span className={styles.negocioLinha}>
        <span className={styles.negocioDecisor}>
          <UserRound size={12} aria-hidden="true" /> {d.decision_maker ?? 'quem decide: a confirmar'}
        </span>
        {d.client.city ? (
          <span className={styles.negocioOnde} style={{ marginLeft: 'auto' }}>
            <MapPin size={10} aria-hidden="true" /> {d.client.city}
          </span>
        ) : null}
      </span>
      <span className={styles.negocioLinha}>
        <SeloTemperatura t={d.temperature} />
        <SeloPrioridade p={d.priority} />
        {d.outcome === 'won' ? <span className={`${styles.chip} ${styles.chipOk}`}>ganho</span> : null}
        {d.outcome === 'lost' ? <span className={styles.chip}>perdido</span> : null}
        {parado >= 7 ? (
          <span className={`${styles.chip} ${parado >= 14 ? styles.chipDanger : styles.chipWarm}`} title="Dias sem atividade no cliente">
            <Hourglass size={11} aria-hidden="true" /> parado há {parado} d
          </span>
        ) : null}
        {d.open_tasks > 0 ? (
          <span className={styles.chip}>
            <ListChecks size={11} aria-hidden="true" /> {d.open_tasks}
          </span>
        ) : null}
      </span>
      {d.next_step || d.next_task ? (
        <span className={`${styles.proximoPasso} ${atraso ? styles.proximoPassoAtrasado : ''}`}>
          <CalendarClock size={12} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            {d.next_step ?? d.next_task?.title}
            {d.next_step_at ? ` · ${dataCurta(d.next_step_at)}` : d.next_task?.due_at ? ` · ${dataCurta(d.next_task.due_at)}` : ''}
          </span>
          {atraso ? <span className={styles.atraso}>{atraso} d atrasado</span> : null}
        </span>
      ) : null}
    </button>
  );
}

/** Onde o ponteiro está soltando: etapa da coluna sob ele e posição (antes ou depois do cartão sob ele). */
function destinoNoPonto(x: number, y: number, deals: NegocioDoCrm[], arrastado: string): { stage: Etapa; index: number } | null {
  const el = document.elementFromPoint(x, y);
  const coluna = el?.closest<HTMLElement>('[data-etapa]');
  if (!coluna) return null;
  const stage = coluna.dataset.etapa as Etapa;
  const itens = deals.filter((d) => d.stage === stage && d.id !== arrastado).sort((a, b) => a.position - b.position);
  const cartao = el?.closest<HTMLElement>('[data-negocio]');
  const sob = cartao?.dataset.negocio;
  if (!cartao || !sob || sob === arrastado) return { stage, index: itens.length };
  const r = cartao.getBoundingClientRect();
  const i = itens.findIndex((d) => d.id === sob);
  return { stage, index: i < 0 ? itens.length : y > r.top + r.height / 2 ? i + 1 : i };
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
      anunciar('novo');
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
            <Seletor
              className={styles.selecao}
              valor={f.etapa}
              opcoes={ETAPAS.map((x) => ({ valor: x.id, rotulo: x.nome }))}
              aoMudar={(v) => setF({ ...f, etapa: v as Etapa })}
            />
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
  const [cidade, setCidade] = useState('');
  const [ferramenta, setFerramenta] = useState('');
  const [arrastado, setArrastado] = useState<string | null>(null);
  const [alvo, setAlvo] = useState<Etapa | null>(null);
  const [fantasma, setFantasma] = useState<{ x: number; y: number; dx: number; dy: number; w: number } | null>(null);
  const gesto = useRef<{ d: NegocioDoCrm; x: number; y: number; dx: number; dy: number; w: number; ativo: boolean } | null>(null);
  const suprimirCliqueAte = useRef(0);
  const [abertoId, setAbertoId] = useState<string | null>(null);
  const [novoLead, setNovoLead] = useState(false);
  const [pesquisando, setPesquisando] = useState(false);

  // /clientes/crm?negocio=<id> abre a gaveta (link da página do cliente).
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('negocio');
    if (id) setAbertoId(id);
  }, []);

  const deals = useMemo(() => data ?? [], [data]);
  const colunas = useMemo(() => colunasDoCrm(deals, temperatura, busca, cidade, ferramenta), [deals, temperatura, busca, cidade, ferramenta]);
  const opcoes = useMemo(() => opcoesDeFiltro(deals.map((d) => d.client)), [deals]);
  const abertos = deals.filter((d) => d.outcome === 'open');
  const potencialAberto = abertos.reduce(
    (s, d) => {
      const p = potencialDoNegocio(d);
      return { min: s.min + p.min, max: s.max + p.max };
    },
    { min: 0, max: 0 },
  );
  const ganhos = deals.filter((d) => d.outcome === 'won');
  const aberto = deals.find((d) => d.id === abertoId) ?? null;

  async function mover(id: string, stage: Etapa, index: number) {
    const antes = deals.find((d) => d.id === id);
    if (!antes) return;
    setData((atual) => (atual ? moverLocal(atual, id, stage, index) : atual));
    try {
      const r = await moverNegocio(id, stage, index);
      const lance = anuncioDoMovimento(ETAPAS.map((e) => e.id), antes.stage, stage, (r as { outcome?: string } | undefined)?.outcome ?? 'won');
      if (!lance || !anunciar(lance)) pedirSom('encaixe');
      if (stage === 'closed' && antes.stage !== 'closed') {
        toast.toast({ variant: 'ok', title: `${antes.client.name}: fechado`, description: 'Ganho: o cliente passou para a Carteira.' });
      }
      refresh();
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'Não movi o negócio', description: mensagemDeErro(err) });
      refresh();
    }
  }

  // Arraste por ponteiro (mouse em qualquer ponto do cartão; toque pela alça, para não brigar com a rolagem).
  const ponteiro: Ponteiro = {
    onPointerDown: (e, d) => {
      if (e.button !== 0) return;
      if (e.pointerType !== 'mouse' && !(e.target as HTMLElement).closest('[data-alca]')) return;
      const r = e.currentTarget.getBoundingClientRect();
      gesto.current = { d, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, ativo: false };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e) => {
      const g = gesto.current;
      if (!g) return;
      if (!g.ativo && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 6) return;
      if (!g.ativo) {
        g.ativo = true;
        setArrastado(g.d.id);
        pedirSom('agarrar');
      }
      setFantasma({ x: e.clientX, y: e.clientY, dx: g.dx, dy: g.dy, w: g.w });
      const destino = destinoNoPonto(e.clientX, e.clientY, deals, g.d.id);
      setAlvo(destino?.stage ?? null);
    },
    onPointerUp: (e) => {
      const g = gesto.current;
      gesto.current = null;
      if (!g?.ativo) return;
      suprimirCliqueAte.current = Date.now() + 250;
      const destino = destinoNoPonto(e.clientX, e.clientY, deals, g.d.id);
      setArrastado(null);
      setAlvo(null);
      setFantasma(null);
      if (destino) void mover(g.d.id, destino.stage, destino.index);
    },
    onPointerCancel: () => {
      gesto.current = null;
      setArrastado(null);
      setAlvo(null);
      setFantasma(null);
    },
  };

  function abrir(id: string) {
    if (Date.now() < suprimirCliqueAte.current) return; // clique que fecha um arraste não abre a gaveta
    setAbertoId(id);
  }

  const levantado = arrastado ? deals.find((d) => d.id === arrastado) ?? null : null;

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
        eyebrow={rotuloDaTela('crm')}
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

      {deals.length > 0 ? <RadarDoCrm deals={deals} aoAbrir={abrir} /> : null}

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
          subtitle={
            potencialAberto.max > 0
              ? `combinado; potencial estimado ${formatarPotencial(potencialAberto)} (12 meses)`
              : 'mensais contados por 12 meses'
          }
        />
        <StatTile
          title="Em proposta"
          value={String(abertos.filter((d) => d.stage === 'proposal').length)}
          subtitle={formatarValor(abertos.filter((d) => d.stage === 'proposal').reduce((s, d) => s + valorDoNegocio(d), 0))}
        />
        <StatTile title="Fechados (ganhos)" value={String(ganhos.length)} subtitle={formatarValor(ganhos.reduce((s, d) => s + valorDoNegocio(d), 0))} />
      </div>

      <div className={styles.filtros}>
        <label className="s-busca">
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar empresa, negócio ou próximo passo"
            aria-label="Buscar no CRM"
          />
        </label>
        <Seletor
          variante="filtro"
          className={styles.seletorFiltro}
          rotulo="Filtrar por cidade"
          valor={cidade}
          opcoes={[
            { valor: '', rotulo: 'Todas as cidades' },
            ...opcoes.cidades.map((c) => ({ valor: c.nome, rotulo: c.nome, detalhe: `${c.n} ${c.n === 1 ? 'negócio' : 'negócios'}` })),
          ]}
          aoMudar={setCidade}
        />
        <Seletor
          variante="filtro"
          className={styles.seletorFiltro}
          rotulo="Filtrar por ferramenta que a empresa usa"
          valor={ferramenta}
          opcoes={[
            { valor: '', rotulo: 'Todas as ferramentas' },
            ...opcoes.ferramentas.map((f) => ({ valor: f.nome, rotulo: f.nome, detalhe: `${f.n} ${f.n === 1 ? 'empresa' : 'empresas'}` })),
          ]}
          aoMudar={setFerramenta}
        />
        <div className="s-segmento" role="group" aria-label="Filtrar por temperatura">
          {([{ id: 'todas', nome: 'Todas' }, ...TEMPERATURAS] as { id: Temperatura | 'todas'; nome: string }[]).map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={temperatura === t.id}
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
              data-etapa={col.id}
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
                  <div className={styles.colunaSoma}>{col.soma > 0 ? `${formatarValor(col.soma)} combinado` : 'sem ticket combinado'}</div>
                  {col.potencial.max > 0 ? (
                    <div className={styles.colunaPotencial} title="Soma do ticket de referência (estimativa), 12 meses">
                      <span className={styles.negocioRefMarca}>potencial</span> {formatarPotencial(col.potencial)}
                    </div>
                  ) : null}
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
                      aoAbrir={() => abrir(d.id)}
                      ponteiro={ponteiro}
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

      {levantado && fantasma ? (
        <div className={styles.fantasma} style={{ left: fantasma.x - fantasma.dx, top: fantasma.y - fantasma.dy, width: fantasma.w }} aria-hidden="true">
          <CartaoDoNegocio d={levantado} levantado />
        </div>
      ) : null}

      <NegocioSheet negocio={aberto} aoFechar={() => setAbertoId(null)} aoMudar={refresh} />
      <NovoLead aberto={novoLead} aoFechar={() => setNovoLead(false)} aoCriar={refresh} />
    </div>
  );
}
