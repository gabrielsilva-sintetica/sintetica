'use client';

// Carteira: clientes atuais (ativos, pausados, ex-clientes) com o andamento das tarefas que o Vega executa para cada
// um (painel.tasks dos projetos ligados), o último toque do Vega e os atalhos do Drive e dos repositórios.
// Prospects vivem no CRM; fechar um negócio como ganho traz o cliente para cá. Filtros por estado, cidade e ferramenta.

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Button, ErrorState, PageHeader, Seletor, Skeleton, StatTile, useToast, rotuloDaTela } from '@painel/ui';
import { FolderOpen, GitBranch, MapPin, Search, Sparkles } from 'lucide-react';
import { linkDoDrive, linkDoRepo, opcoesDeFiltro, passaNoFiltro, rodarRotina, tempoRelativo } from './api';
import { useCarteira } from './hooks';
import { RotinasDoVega } from './RotinasDoVega';
import { MarcaDoCliente } from './pecas/MarcaDoCliente';
import { VazioDaSecao } from './pecas/VazioDaSecao';
import { type Cliente, NOME_DO_STATUS, type StatusDoCliente } from './types';
import { AnelProgresso, VegaLendoDrive } from './graficos';
import { mensagemDeErro } from '../../lib/http';
import styles from './clientes.module.css';

type Filtro = 'atuais' | StatusDoCliente;

const FILTROS: { id: Filtro; nome: string }[] = [
  { id: 'atuais', nome: 'Atuais' },
  { id: 'active', nome: 'Ativos' },
  { id: 'paused', nome: 'Pausados' },
  { id: 'former', nome: 'Ex-clientes' },
];

const PONTO: Record<StatusDoCliente, string> = {
  active: '',
  paused: styles.pontoPausa,
  prospect: styles.pontoProspect,
  former: styles.pontoEx,
};

/** Clientes da Carteira (sem prospects) que passam no filtro, na busca, na cidade e na ferramenta ('' = todas), ativos
 * primeiro, depois pelo nome. */
export function filtrarCarteira(clientes: Cliente[], filtro: Filtro, busca: string, cidade = '', ferramenta = ''): Cliente[] {
  const q = busca.trim().toLocaleLowerCase('pt-BR');
  const peso: Record<StatusDoCliente, number> = { active: 0, paused: 1, former: 2, prospect: 3 };
  return clientes
    .filter((c) => c.status !== 'prospect')
    .filter((c) => (filtro === 'atuais' ? c.status === 'active' || c.status === 'paused' : c.status === filtro))
    .filter((c) => passaNoFiltro(c, cidade, ferramenta))
    .filter(
      (c) =>
        !q ||
        [c.name, c.segment ?? '', c.summary ?? '', c.legal_name ?? '', c.city ?? '', ...c.tags, ...c.tools]
          .join(' ')
          .toLocaleLowerCase('pt-BR')
          .includes(q),
    )
    .sort((a, b) => peso[a.status] - peso[b.status] || a.name.localeCompare(b.name, 'pt-BR'));
}

function CartaoDoCliente({ c }: { c: Cliente }) {
  const drive = linkDoDrive(c.drive_folder_id);
  const pct = c.tasks.total > 0 ? Math.round((c.tasks.done / c.tasks.total) * 100) : 0;
  return (
    <article className={styles.cartao}>
      <div className={styles.cartaoTopo}>
        <MarcaDoCliente slug={c.slug} nome={c.name} tamanho={48} />
        <div style={{ minWidth: 0, flex: 1 }}>
          <h3 className={styles.nome}>
            <Link href={`/clientes/${encodeURIComponent(c.slug)}`} className={styles.cartaoLink}>
              {c.name}
            </Link>
          </h3>
          <p className={styles.setor}>{c.segment ?? 'segmento a definir'}</p>
          {c.city ? (
            <span className={styles.cartaoOnde}>
              <MapPin size={10} aria-hidden="true" /> {c.region ? `${c.city} · ${c.region}` : c.city}
            </span>
          ) : null}
        </div>
        <span className={`${styles.ponto} ${PONTO[c.status]}`} role="img" aria-label={NOME_DO_STATUS[c.status]} title={NOME_DO_STATUS[c.status]} />
      </div>

      <p className={styles.resumo}>{c.summary ?? 'O Vega ainda não escreveu o resumo deste cliente.'}</p>

      <div className={styles.chips}>
        {c.tasks.running > 0 ? <span className={`${styles.chip} ${styles.chipAccent}`}>{c.tasks.running} em execução</span> : null}
        {c.tasks.review > 0 ? <span className={`${styles.chip} ${styles.chipWarm}`}>{c.tasks.review} em revisão</span> : null}
        {c.tasks.blocked > 0 ? <span className={`${styles.chip} ${styles.chipDanger}`}>{c.tasks.blocked} bloqueadas</span> : null}
        {c.open_tasks > 0 ? <span className={styles.chip}>{c.open_tasks} a fazer</span> : null}
        {c.tools.slice(0, 3).map((t) => (
          <span key={t} className={`${styles.chip} ${styles.chipAccent}`}>
            {t}
          </span>
        ))}
        {c.projects.length > 0 ? (
          <span className={styles.chip}>
            {c.projects.length} {c.projects.length === 1 ? 'projeto' : 'projetos'}
          </span>
        ) : null}
      </div>

      <div className={styles.progresso}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <AnelProgresso concluidas={c.tasks.done} total={c.tasks.total} tamanho={44} rotulo="tarefas do Vega" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              className="s-trilho"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              aria-label={`Tarefas concluídas de ${c.name}`}
            >
              <div className="s-trilho__luz" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className={styles.rodape}>
        <span className={styles.toqueDoVega}>
          <Sparkles size={12} aria-hidden="true" />
          {c.last_activity ? `${c.last_activity.title} · ${tempoRelativo(c.last_activity.created_at)}` : `Vega: ${tempoRelativo(c.vega_synced_at)}`}
        </span>
        <span className={styles.links}>
          {drive ? (
            <a className={styles.linkIcone} href={drive} target="_blank" rel="noreferrer noopener" aria-label={`Pasta do Drive de ${c.name}`}>
              <FolderOpen size={15} />
            </a>
          ) : null}
          {c.repos.slice(0, 1).map((r) => (
            <a key={r} className={styles.linkIcone} href={linkDoRepo(r)} target="_blank" rel="noreferrer noopener" aria-label={`Repositório ${r}`}>
              <GitBranch size={15} />
            </a>
          ))}
        </span>
      </div>
    </article>
  );
}

export function Carteira() {
  const { data, loading, error, reload, refresh } = useCarteira();
  const toast = useToast();
  const [filtro, setFiltro] = useState<Filtro>('atuais');
  const [busca, setBusca] = useState('');
  const [cidade, setCidade] = useState('');
  const [ferramenta, setFerramenta] = useState('');
  const [rodando, setRodando] = useState(false);

  const todos = useMemo(() => data ?? [], [data]);
  const visiveis = useMemo(() => filtrarCarteira(todos, filtro, busca, cidade, ferramenta), [todos, filtro, busca, cidade, ferramenta]);
  const carteira = todos.filter((c) => c.status === 'active' || c.status === 'paused');
  const opcoes = useMemo(() => opcoesDeFiltro(carteira), [carteira]);
  const total = carteira.reduce((s, c) => s + c.tasks.total, 0);
  const feitas = carteira.reduce((s, c) => s + c.tasks.done, 0);
  const emExecucao = carteira.reduce((s, c) => s + c.tasks.running, 0);
  const abertas = carteira.reduce((s, c) => s + c.open_tasks, 0);
  const ultimaLeitura = carteira
    .map((c) => c.vega_synced_at)
    .filter((v): v is string => !!v)
    .sort()
    .at(-1);

  async function atualizarTodos() {
    setRodando(true);
    try {
      await rodarRotina('clientes-diario');
      toast.toast({
        variant: 'ok',
        title: 'O Vega está lendo a Carteira',
        description: 'A rotina diária abriu uma conversa no Chat; cada cliente se atualiza aqui ao vivo.',
      });
      refresh();
    } catch (err) {
      toast.toast({ variant: 'danger', title: 'A rotina não começou', description: mensagemDeErro(err) });
    } finally {
      setRodando(false);
    }
  }

  return (
    <div className={styles.pagina}>
      <PageHeader
        eyebrow={rotuloDaTela('clientes')}
        title="Carteira"
        description="Os clientes da Sintetica e o que o Vega está executando para cada um. Ele lê o Drive e os repositórios todo dia às 07:30 e grava o andamento aqui."
        primaryAction={
          <Button
            icon={rodando ? <VegaLendoDrive tamanho={16} /> : <Sparkles size={15} />}
            loading={rodando}
            onClick={() => void atualizarTodos()}
          >
            Atualizar com o Vega
          </Button>
        }
        secondaryActions={
          <Link href="/clientes/crm" className="s-btn s-btn--secondary s-btn--md">
            Abrir o CRM
          </Link>
        }
      />

      <div className={styles.estatisticas}>
        <StatTile title="Clientes na Carteira" value={String(carteira.length)} subtitle={`${carteira.filter((c) => c.status === 'active').length} ativos`} />
        <StatTile title="Tarefas concluídas" value={total ? `${Math.round((feitas / total) * 100)}%` : '0%'} subtitle={`${feitas} de ${total}`} />
        <StatTile title="Em execução agora" value={String(emExecucao)} subtitle={`${abertas} tarefas comerciais abertas`} />
        <StatTile title="Última leitura do Vega" value={ultimaLeitura ? tempoRelativo(ultimaLeitura) : 'nunca'} subtitle="Drive e repositórios" />
      </div>

      <div className={styles.filtros}>
        <label className="s-busca">
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar cliente, segmento, razão social ou tag"
            aria-label="Buscar na Carteira"
          />
        </label>
        <Seletor
          variante="filtro"
          className={styles.seletorFiltro}
          rotulo="Filtrar por cidade"
          valor={cidade}
          opcoes={[
            { valor: '', rotulo: 'Todas as cidades' },
            ...opcoes.cidades.map((c) => ({ valor: c.nome, rotulo: c.nome, detalhe: `${c.n} ${c.n === 1 ? 'cliente' : 'clientes'}` })),
          ]}
          aoMudar={setCidade}
        />
        <Seletor
          variante="filtro"
          className={styles.seletorFiltro}
          rotulo="Filtrar por ferramenta que o cliente usa"
          valor={ferramenta}
          opcoes={[
            { valor: '', rotulo: 'Todas as ferramentas' },
            ...opcoes.ferramentas.map((f) => ({ valor: f.nome, rotulo: f.nome, detalhe: `${f.n} ${f.n === 1 ? 'cliente' : 'clientes'}` })),
          ]}
          aoMudar={setFerramenta}
        />
        <div className="s-segmento" role="group" aria-label="Filtrar por estado">
          {FILTROS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filtro === f.id}
              onClick={() => setFiltro(f.id)}
            >
              {f.nome}
            </button>
          ))}
        </div>
      </div>

      {loading && !data ? (
        <div className={styles.grade} aria-busy="true">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} height={280} borderRadius="var(--radius-lg)" />
          ))}
        </div>
      ) : error && !data ? (
        <ErrorState title="Não consegui abrir a Carteira" message={error} onRetry={reload} />
      ) : visiveis.length === 0 ? (
        todos.length === 0 ? (
          <VazioDaSecao
            arte="empty-clients"
            titulo="Nenhum cliente na Carteira"
            texto='Feche um negócio no CRM ou peça ao Vega: "cadastre o cliente…". Cada ganho entra aqui sozinho.'
            acao={
              <Link href="/clientes/crm" className={styles.filtro}>
                Abrir o CRM
              </Link>
            }
          />
        ) : (
          <VazioDaSecao
            arte="empty-clients"
            titulo="Nenhum cliente com esse filtro"
            texto={busca ? `Nada encontrado para "${busca}".` : 'Troque o filtro de estado para ver os outros clientes.'}
            acao={
              <button
                type="button"
                className={styles.filtro}
                onClick={() => {
                  setBusca('');
                  setFiltro('atuais');
                  setCidade('');
                  setFerramenta('');
                }}
              >
                Limpar a busca e os filtros
              </button>
            }
          />
        )
      ) : (
        <div className={styles.grade}>
          {visiveis.map((c) => (
            <CartaoDoCliente key={c.slug} c={c} />
          ))}
        </div>
      )}

      <RotinasDoVega />
    </div>
  );
}
